import json
from io import BytesIO
from urllib.parse import quote

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.core.mail import EmailMessage
from django.conf import settings

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

from .models import Campaign, Submission, DriverToken


def _parse_recipients(s: str) -> list[str]:
    return [e.strip() for e in (s or "").split(",") if e.strip()]


def _get_from_email():
    return (
        getattr(settings, "DEFAULT_FROM_EMAIL", None)
        or getattr(settings, "EMAIL_HOST_USER", None)
        or "no-reply@solofleet.local"
    )


def _normalize_intelliapp_url(value: str) -> str:
    """
    Agar user:
    - to'liq URL yozsa -> o'shani qaytaradi
    - faqat carrier code yozsa (masalan ABC, ass) ->
      full IntelliApp URL qilib qaytaradi
    """
    raw = (value or "").strip()

    if not raw:
        return ""

    if raw.startswith("http://") or raw.startswith("https://"):
        return raw

    return f"https://intelliapp.tenstreet.com/?carrier={quote(raw)}"


# =========================
# PDF GENERATOR
# =========================

def generate_pdf(submission):
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)

    y = 760

    # Logo bo'lsa tepaga chiqaramiz
    try:
        if submission.campaign.logo and submission.campaign.logo.path:
            p.drawImage(
                submission.campaign.logo.path,
                50, 720,
                width=80,
                height=50,
                preserveAspectRatio=True,
                mask='auto'
            )
    except Exception:
        pass

    p.setFont("Helvetica-Bold", 16)
    p.drawString(150, 750, "Driver Application")

    y = 690
    p.setFont("Helvetica", 12)

    p.drawString(50, y, f"Campaign: {submission.campaign.name}")
    y -= 20

    p.drawString(50, y, f"IntelliApp: {submission.campaign.intelliapp_url or '-'}")
    y -= 20

    p.drawString(50, y, f"Full Name: {submission.full_name}")
    y -= 20

    p.drawString(50, y, f"Phone: {submission.phone}")
    y -= 20

    p.drawString(50, y, f"IP Address: {submission.ip_address or '-'}")
    y -= 20

    p.drawString(50, y, f"Submitted: {submission.created_at}")
    y -= 30

    p.setFont("Helvetica-Bold", 13)
    p.drawString(50, y, "Answers")
    y -= 20
    p.setFont("Helvetica", 10)

    answers = submission.answers or {}

    for key, value in answers.items():
        text = f"{key}: {value}"
        # uzun textni bo'lib yozish
        while len(text) > 110:
            p.drawString(50, y, text[:110])
            text = text[110:]
            y -= 15
            if y < 60:
                p.showPage()
                y = 760
                p.setFont("Helvetica", 10)

        p.drawString(50, y, text)
        y -= 15

        if y < 60:
            p.showPage()
            y = 760
            p.setFont("Helvetica", 10)

    p.save()

    pdf = buffer.getvalue()
    buffer.close()
    return pdf


# =========================
# CAMPAIGNS
# =========================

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
            "intelliapp_url": getattr(c, "intelliapp_url", "") or "",
            "links_text": getattr(c, "links_text", "") or "",
            "logo_url": c.logo.url if getattr(c, "logo", None) else "",
            "created_at": c.created_at.isoformat(),
        })

    return JsonResponse({"campaigns": data}, status=200)


@csrf_exempt
def create_campaign(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    # FormData keladi
    name = (request.POST.get("name") or "").strip()
    recipient_email = (request.POST.get("recipient_email") or "").strip()
    raw_intelliapp = (request.POST.get("intelliapp_url") or "").strip()
    logo = request.FILES.get("logo")

    intelliapp_url = _normalize_intelliapp_url(raw_intelliapp)

    if not name or not recipient_email:
        return JsonResponse({"error": "name va recipient_email shart"}, status=400)

    c = Campaign.objects.create(
        name=name,
        recipient_email=recipient_email,
        is_active=True,
        intelliapp_url=intelliapp_url,
        logo=logo,
        links_text=intelliapp_url,
    )

    return JsonResponse({
        "ok": True,
        "campaign": {
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "intelliapp_url": c.intelliapp_url,
            "logo_url": c.logo.url if c.logo else "",
        }
    }, status=201)


# =========================
# ADMIN: CAMPAIGN SUBMISSIONS
# =========================

def campaign_submissions(request, slug: str):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    campaign = Campaign.objects.filter(slug=slug, is_active=True).first()
    if not campaign:
        return JsonResponse({"error": "Campaign topilmadi"}, status=404)

    qs = (
        Submission.objects
        .filter(campaign=campaign)
        .select_related("driver_token")
        .order_by("-created_at")
    )

    items = []

    for s in qs:
        items.append({
            "id": s.id,
            "full_name": s.full_name,
            "phone": s.phone,
            "message": s.message,
            "answers": s.answers,
            "created_at": s.created_at.isoformat(),
            "email_sent": s.email_sent,
            "email_error": s.email_error,
            "token": s.driver_token.token if s.driver_token else None,
            "driver_note": s.driver_token.driver_note if s.driver_token else None,
        })

    return JsonResponse({
        "ok": True,
        "campaign": {
            "name": campaign.name,
            "slug": campaign.slug,
            "recipient_email": campaign.recipient_email,
            "intelliapp_url": campaign.intelliapp_url or "",
            "logo_url": campaign.logo.url if campaign.logo else "",
        },
        "submissions": items,
    }, status=200)


# =========================
# TOKEN CREATE
# =========================

@csrf_exempt
def create_token(request):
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

    t = DriverToken.objects.create(
        campaign=campaign,
        driver_note=driver_note
    )

    return JsonResponse({"ok": True, "token": t.token}, status=201)


# =========================
# TOKEN INFO
# =========================

def token_info(request, token: str):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    t = (
        DriverToken.objects
        .select_related("campaign")
        .filter(token=token, is_active=True)
        .first()
    )

    if not t or not t.campaign.is_active:
        return JsonResponse({"error": "Token topilmadi yoki aktiv emas"}, status=404)

    if t.is_used:
        return JsonResponse({"error": "Token ishlatilgan"}, status=409)

    return JsonResponse({
        "ok": True,
        "campaign": {
            "name": t.campaign.name,
            "slug": t.campaign.slug,
            "intelliapp_url": t.campaign.intelliapp_url or "",
            "logo_url": t.campaign.logo.url if t.campaign.logo else "",
        },
        "fields": [
            {"key": "full_name", "label": "Ism-familiya", "required": True},
            {"key": "phone", "label": "Telefon", "required": True},
            {"key": "message", "label": "Izoh", "required": False},
        ],
    }, status=200)


# =========================
# TOKEN SUBMIT (DRIVER FORM)
# =========================

@csrf_exempt
def token_submit(request, token: str):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    t = (
        DriverToken.objects
        .select_related("campaign")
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
    answers = body.get("answers", {})

    if not full_name or not phone:
        return JsonResponse({"error": "full_name va phone shart"}, status=400)

    campaign = t.campaign

    sub = Submission.objects.create(
        campaign=campaign,
        driver_token=t,
        full_name=full_name,
        phone=phone,
        message=message,
        answers=answers,
        ip_address=request.META.get("REMOTE_ADDR"),
    )

    recipients = _parse_recipients(campaign.recipient_email)

    if not recipients:
        sub.email_error = "recipient_email bo‘sh"
        sub.save(update_fields=["email_error"])
        return JsonResponse({"ok": False, "error": "recipient_email bo‘sh"}, status=400)

    try:
        pdf_file = generate_pdf(sub)

        msg = EmailMessage(
            subject=f"SoloFleet | {campaign.name} | Driver Application",
            body="Driver application attached.",
            from_email=_get_from_email(),
            to=recipients,
        )

        msg.attach("driver_application.pdf", pdf_file, "application/pdf")
        msg.send(fail_silently=False)

        sub.email_sent = True
        sub.save(update_fields=["email_sent"])

        t.is_used = True
        t.save(update_fields=["is_used"])

        return JsonResponse({"ok": True}, status=200)

    except Exception as e:
        sub.email_error = str(e)
        sub.save(update_fields=["email_error"])

        return JsonResponse({
            "ok": False,
            "error": str(e)
        }, status=500)