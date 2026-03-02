from django.contrib import admin
from .models import Campaign, DriverToken, Submission


class DriverTokenInline(admin.TabularInline):
    model = DriverToken
    extra = 1
    readonly_fields = ("token", "created_at")
    fields = ("driver_note", "token", "is_active", "is_used", "created_at")


class SubmissionInline(admin.TabularInline):
    model = Submission
    extra = 0
    readonly_fields = ("full_name", "phone", "email_sent", "created_at")
    fields = ("full_name", "phone", "email_sent", "created_at")
    can_delete = False


@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "recipient_email", "is_active", "created_at")
    search_fields = ("name", "slug", "recipient_email")
    list_filter = ("is_active",)
    ordering = ("-created_at",)

    inlines = [DriverTokenInline, SubmissionInline]

    fieldsets = (
        ("Asosiy ma'lumotlar", {
            "fields": ("name", "slug", "recipient_email", "is_active")
        }),
        ("IntelliApp linklar", {
            "fields": ("links_text",),
            "description": "Har qatorda 1 ta link yozing",
        }),
    )


@admin.register(DriverToken)
class DriverTokenAdmin(admin.ModelAdmin):
    list_display = ("campaign", "driver_note", "short_token", "is_active", "is_used", "created_at")
    search_fields = ("token", "driver_note", "campaign__name", "campaign__slug")
    list_filter = ("campaign", "is_active", "is_used")
    ordering = ("-created_at",)

    readonly_fields = ("token", "created_at")

    def short_token(self, obj):
        return obj.token[:10] + "..."
    short_token.short_description = "Token"


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ("campaign", "full_name", "phone", "email_sent", "created_at")
    search_fields = ("full_name", "phone", "campaign__name", "campaign__slug")
    list_filter = ("campaign", "email_sent")
    ordering = ("-created_at",)

    readonly_fields = ("created_at",)