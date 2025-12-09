from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """Admin interface for UserProfile - shows ALL registration fields"""
    list_display = ('first_name', 'last_name', 'email', 'role', 'organization_name', 'registration_timestamp', 'updated_at')
    list_filter = ('role', 'organization_name', 'registration_timestamp', 'updated_at')
    search_fields = ('first_name', 'last_name', 'email', 'organization_name')
    readonly_fields = ('registration_timestamp', 'updated_at')
    
    fieldsets = (
        ('Personal Information', {
            'fields': ('first_name', 'last_name', 'email')
        }),
        ('Account Information', {
            'fields': ('password', 'old_password')
        }),
        ('Organization Information', {
            'fields': ('role', 'organization_name')
        }),
        ('Django User Link (Optional)', {
            'fields': ('user',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('registration_timestamp', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
