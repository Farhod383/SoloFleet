import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.core.mail import EmailMessage
from django.conf import settings

from .models import Campaign, Submission


def campaigns_list(request):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    qs = Campaign.objects.filter(is_active=True).order_by("-created_at")
    data = []
    for c in qs:
        data.append({
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "recipient_email": c.recipient_email,
            "created_at": c.created_at.isoformat(),
        })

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
    recipient_email = (body.get("recipient_email") or "").strip()  # "a@x.com" yoki "a@x.com,b@y.com"

    if not name or not recipient_email:
        return JsonResponse({"error": "name va recipient_email shart"}, status=400)

    c = Campaign.objects.create(
        name=name,
        recipient_email=recipient_email,
        is_active=True
    )

    return JsonResponse({
        "ok": True,
        "campaign": {"id": c.id, "name": c.name, "slug": c.slug}
    }, status=201)


def _parse_recipients(s: str) -> list[str]:
    return [e.strip() for e in (s or "").split(",") if e.strip()]


@csrf_exempt
def submit_driver_data(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        body = json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        return JsonResponse({"error": "JSON xato"}, status=400)

    slug = (body.get("campaign_slug") or "").strip()
    full_name = (body.get("full_name") or "").strip()
    phone = (body.get("phone") or "").strip()
    message = (body.get("message") or "").strip()

    if not slug or not full_name or not phone:
        return JsonResponse({"error": "campaign_slug, full_name, phone shart"}, status=400)

    campaign = Campaign.objects.filter(slug=slug, is_active=True).first()
    if not campaign:
        return JsonResponse({"error": "Campaign topilmadi yoki aktiv emas"}, status=404)

    sub = Submission.objects.create(
        campaign=campaign,
        full_name=full_name,
        phone=phone,
        message=message,
    )

    subject = f"SoloFleet | {campaign.name} | Driver info"
    email_body = (
        f"Kampaniya: {campaign.name}\n"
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

    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", None) or getattr(settings, "EMAIL_HOST_USER", None) or "no-reply@solofleet.local"

    try:
        msg = EmailMessage(
            subject=subject,
            body=email_body,
            from_email=from_email,
            to=recipients,
        )
        msg.send(fail_silently=False)

        sub.email_sent = True
        sub.save(update_fields=["email_sent"])

        return JsonResponse({"ok": True, "email_sent": True}, status=200)

    except Exception as e:
        sub.email_error = str(e)
        sub.save(update_fields=["email_error"])
        return JsonResponse(
            {"ok": False, "email_sent": False, "error": "Email yuborilmadi", "error_detail": str(e)},
            status=500
        )