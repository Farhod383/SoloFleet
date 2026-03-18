import secrets
from django.db import models
from django.utils.text import slugify


class Campaign(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    logo = models.ImageField(upload_to="campaign_logos/", null=True, blank=True)
    recipient_email = models.CharField(
        max_length=255,
        help_text="Bir yoki bir nechta email: a@x.com,b@y.com"
    )

    logo = models.ImageField(
        upload_to="campaign_logos/",
        null=True,
        blank=True
    )

    intelliapp_url = models.URLField(blank=True)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    links_text = models.TextField(
        blank=True,
        default="",
        help_text="Har qatorda 1 ta link (IntelliApp)"
    )

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)
            slug = base
            i = 1

            while Campaign.objects.filter(slug=slug).exists():
                i += 1
                slug = f"{base}-{i}"

            self.slug = slug

        super().save(*args, **kwargs)

    def recipients_list(self):
        return [
            e.strip()
            for e in (self.recipient_email or "").split(",")
            if e.strip()
        ]

    def __str__(self):
        return self.name


class DriverToken(models.Model):
    campaign = models.ForeignKey(
        Campaign,
        on_delete=models.CASCADE,
        related_name="tokens"
    )

    token = models.CharField(
        max_length=64,
        unique=True,
        blank=True
    )

    driver_note = models.CharField(
        max_length=150,
        blank=True
    )

    is_active = models.BooleanField(default=True)
    is_used = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.token:
            self.token = secrets.token_urlsafe(24)

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.campaign.slug} | {self.token}"


class Submission(models.Model):
    campaign = models.ForeignKey(
        Campaign,
        on_delete=models.CASCADE,
        related_name="submissions"
    )

    driver_token = models.ForeignKey(
        DriverToken,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    # Driver basic info
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=50)

    message = models.TextField(blank=True)

    # 108 savol javoblari shu yerda
    answers = models.JSONField(default=dict, blank=True)

    # Signature info
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    # Email status
    email_sent = models.BooleanField(default=False)
    email_error = models.TextField(blank=True)

    def __str__(self):
        return f"{self.campaign.slug} | {self.full_name} | {self.created_at:%Y-%m-%d %H:%M}"