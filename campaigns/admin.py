
from django.contrib import admin
from .models import Campaign, Submission

@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    list_display = ("name", "recipient_email", "is_active", "created_at")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name", "recipient_email")
    list_filter = ("is_active",)

@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ("full_name", "phone", "campaign", "email_sent", "created_at")
    search_fields = ("full_name", "phone", "vehicle_plate", "campaign__name")
    list_filter = ("email_sent", "campaign")