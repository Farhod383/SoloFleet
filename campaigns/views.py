import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.core.mail import EmailMessage
from django.conf import settings

from .models import Campaign, Submission, DriverToken


def _parse_recipients(s: str) -> list[str]:
    return [e.strip() for e in (s or "").split(",") if e.strip()]


def _get_from_email():
    return (
        getattr(settings, "DEFAULT_FROM_EMAIL", None)
        or getattr(settings, "EMAIL_HOST_USER", None)
        or "no-reply@solofleet.local"
    )


def campaigns_list(request):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    qs = Campaign.objects.filter(is_active=True).order_by("-created_at")
    data = []
    for c in qs:
        data.append(
            {
                "id": c.id,
                "name": c.name,
                "slug": c.slug,
                "recipient_email": c.recipient_email,
                "intelliapp_url": getattr(c, "intelliapp_url", "") or "",
                "links_text": getattr(c, "links_text", "") or "",
                "created_at": c.created_at.isoformat(),
            }
        )
    return JsonResponse({"campaigns": data}, status=200)


@csrf_exempt
def create_campaign(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        body = json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        return JsonResponse({"error": "JSON xato"}, status=400)

    name = (body.get("name") or "").strip()
    recipient_email = (body.get("recipient_email") or "").strip()

    # frontenddan keladi:
    intelliapp_url = (body.get("intelliapp_url") or "").strip()
    links_text = (body.get("links_text") or "").strip()

    if not name or not recipient_email:
        return JsonResponse({"error": "name va recipient_email shart"}, status=400)

    c = Campaign.objects.create(
        name=name,
        recipient_email=recipient_email,
        is_active=True,
        # modelda bor bo‘lsa saqlanadi:
        intelliapp_url=intelliapp_url,
        links_text=links_text,
    )

    return JsonResponse(
        {"ok": True, "campaign": {"id": c.id, "name": c.name, "slug": c.slug}},
        status=201,
    )


def campaign_submissions(request, slug: str):
    """
    Admin UI uchun:
    /api/campaigns/<slug>/submissions/
    """
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    campaign = Campaign.objects.filter(slug=slug, is_active=True).first()
    if not campaign:
        return JsonResponse({"error": "Campaign topilmadi"}, status=404)

    qs = (
        Submission.objects.filter(campaign=campaign)
        .select_related("driver_token")
        .order_by("-created_at")
    )

    items = []
    for s in qs:
        items.append(
            {
                "id": s.id,
                "full_name": s.full_name,
                "phone": s.phone,
                "message": s.message,
                "created_at": s.created_at.isoformat(),
                "email_sent": s.email_sent,
                "email_error": s.email_error,
                "token": s.driver_token.token if s.driver_token else None,
                "driver_note": s.driver_token.driver_note if s.driver_token else None,
            }
        )

    return JsonResponse(
        {
            "ok": True,
            "campaign": {
                "name": campaign.name,
                "slug": campaign.slug,
                "recipient_email": campaign.recipient_email,
                "intelliapp_url": getattr(campaign, "intelliapp_url", "") or "",
            },
            "submissions": items,
        },
        status=200,
    )


# ==========================
# Token API (hozircha qoldirdim)
# ==========================

@csrf_exempt
def create_token(request):
    """Admin yoki keyin frontend-admin panel uchun: campaign_slug -> token"""
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        body = json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        return JsonResponse({"error": "JSON xato"}, status=400)

    slug = (body.get("campaign_slug") or "").strip()
    driver_note = (body.get("driver_note") or "").strip()

    campaign = Campaign.objects.filter(slug=slug, is_active=True).first()
    if not campaign:
        return JsonResponse({"error": "Campaign topilmadi"}, status=404)

    t = DriverToken.objects.create(campaign=campaign, driver_note=driver_note)
    return JsonResponse({"ok": True, "token": t.token}, status=201)


def token_info(request, token: str):
    """Driver link ochilganda formni ko‘rsatish uchun"""
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    t = (
        DriverToken.objects.select_related("campaign")
        .filter(token=token, is_active=True)
        .first()
    )
    if not t or not t.campaign.is_active:
        return JsonResponse({"error": "Token topilmadi yoki aktiv emas"}, status=404)

    if t.is_used:
        return JsonResponse({"error": "Token ishlatilgan"}, status=409)

    return JsonResponse(
        {
            "ok": True,
            "campaign": {"name": t.campaign.name, "slug": t.campaign.slug},
            "fields": [
                {"key": "full_name", "label": "Ism-familiya", "required": True},
                {"key": "phone", "label": "Telefon", "required": True},
                {"key": "message", "label": "Izoh (ixtiyoriy)", "required": False},
            ],
        },
        status=200,
    )


@csrf_exempt
def token_submit(request, token: str):
    """Driver token orqali submit qiladi: DB + email"""
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    t = (
        DriverToken.objects.select_related("campaign")
        .filter(token=token, is_active=True)
        .first()
    )
    if not t or not t.campaign.is_active:
        return JsonResponse({"error": "Token topilmadi yoki aktiv emas"}, status=404)

    if t.is_used:
        return JsonResponse({"error": "Token ishlatilgan"}, status=409)

    try:
        body = json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        return JsonResponse({"error": "JSON xato"}, status=400)

    full_name = (body.get("full_name") or "").strip()
    phone = (body.get("phone") or "").strip()
    message = (body.get("message") or "").strip()

    if not full_name or not phone:
        return JsonResponse({"error": "full_name va phone shart"}, status=400)

    campaign = t.campaign

    sub = Submission.objects.create(
        campaign=campaign,
        driver_token=t,
        full_name=full_name,
        phone=phone,
        message=message,
    )

    subject = f"SoloFleet | {campaign.name} | Driver submission"
    email_body = (
        f"Kampaniya: {campaign.name}\n"
        f"Token: {t.token}\n"
        f"Driver note: {t.driver_note or '-'}\n\n"
        f"Ism-familiya: {sub.full_name}\n"
        f"Telefon: {sub.phone}\n"
        f"Izoh: {sub.message or '-'}\n"
        f"Vaqt: {sub.created_at:%Y-%m-%d %H:%M}\n"
    )

    recipients = _parse_recipients(campaign.recipient_email)
    if not recipients:
        sub.email_error = "recipient_email bo‘sh"
        sub.save(update_fields=["email_error"])
        return JsonResponse({"ok": False, "error": "recipient_email bo‘sh"}, status=400)

    try:
        msg = EmailMessage(
            subject=subject,
            body=email_body,
            from_email=_get_from_email(),
            to=recipients,
        )
        msg.send(fail_silently=False)

        sub.email_sent = True
        sub.save(update_fields=["email_sent"])

        t.is_used = True
        t.save(update_fields=["is_used"])

        return JsonResponse({"ok": True}, status=200)

    except Exception as e:
        sub.email_error = str(e)
        sub.save(update_fields=["email_error"])
        return JsonResponse(
            {"ok": False, "error": "Email yuborilmadi", "error_detail": str(e)},
            status=500,
        )