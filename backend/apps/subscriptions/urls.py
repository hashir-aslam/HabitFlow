"""
Subscriptions app URL patterns
"""
from django.urls import path

from .views import (
    subscription_status_view,
    upgrade_to_premium_view,
)

app_name = 'subscriptions'

urlpatterns = [
    path('status/', subscription_status_view, name='subscription_status'),
    path('upgrade/', upgrade_to_premium_view, name='upgrade_premium'),
]