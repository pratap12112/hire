from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    """
    User registration model to store ALL registration fields
    """
    ROLE_CHOICES = [
        ('recruiter', 'Recruiter'),
        ('hr_manager', 'HR Manager'),
        ('hiring_manager', 'Hiring Manager'),
        ('admin', 'Admin'),
        ('other', 'Other'),
    ]
    
    # All registration fields - required fields
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50, blank=True, null=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=50)
    role = models.CharField(max_length=100)
    organization_name = models.CharField(max_length=50)
    registration_timestamp = models.DateTimeField(auto_now_add=True)
    old_password = models.CharField(max_length=50, blank=True, null=True)
    
    # Optional: Link to Django User model if needed for authentication
    user = models.OneToOneField(
        User, 
        on_delete=models.CASCADE, 
        related_name='profile',
        blank=True,
        null=True,
        help_text="Optional link to Django User model"
    )
    
    # Additional timestamp
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "User Profile"
        verbose_name_plural = "User Profiles"
        ordering = ['-registration_timestamp']
    
    def __str__(self):
        full_name = f"{self.first_name} {self.last_name}".strip() if self.last_name else self.first_name
        return f"{full_name} ({self.email}) - {self.organization_name}"
