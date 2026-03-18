from django.urls import path
from .views import (
    campaigns_list,
    create_campaign,
    campaign_submissions,
    create_token,
    token_info,
    token_submit,
)

urlpatterns = [
    # Campaigns
    path("campaigns/", campaigns_list, name="campaigns_list"),
    path("campaigns/create/", create_campaign, name="create_campaign"),
    path("campaigns/<slug:slug>/submissions/", campaign_submissions, name="campaign_submissions"),

    # Driver token
    path("tokens/create/", create_token, name="create_token"),
    path("t/<str:token>/", token_info, name="token_info"),
    path("t/<str:token>/submit/", token_submit, name="token_submit"),
]