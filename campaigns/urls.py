from django.urls import path
from .views import campaigns_list, create_campaign, submit_driver_data

urlpatterns = [
    path("campaigns/", campaigns_list, name="campaigns_list"),
    path("campaigns/create/", create_campaign, name="create_campaign"),
    path("submit/", submit_driver_data, name="submit_driver_data"),
]