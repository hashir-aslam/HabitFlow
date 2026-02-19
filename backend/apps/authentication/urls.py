"""
Authentication app URL patterns
"""
from django.urls import path

from .views import (
    register_view,
    login_view,
    logout_view,
    refresh_token_view,
    profile_view,
    update_profile_view,
    change_password_view,
    delete_account_view,
)

app_name = 'authentication'

urlpatterns = [
    # Authentication endpoints
    path('register/', register_view, name='register'),
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('refresh/', refresh_token_view, name='refresh_token'),
    
    # Profile management endpoints
    path('profile/', profile_view, name='profile'),
    path('profile/update/', update_profile_view, name='update_profile'),
    path('profile/change-password/', change_password_view, name='change_password'),
    path('profile/delete/', delete_account_view, name='delete_account'),
]