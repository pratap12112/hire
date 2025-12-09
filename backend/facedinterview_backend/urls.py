"""
URL configuration for facedinterview_backend project.
"""
from django.contrib import admin
from django.urls import path, include
from api import views

urlpatterns = [
    path('', views.api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]

