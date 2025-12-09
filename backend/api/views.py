from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from django.views.decorators.csrf import csrf_exempt
from .models import UserProfile


@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request):
    """
    Root endpoint that displays available API endpoints.
    """
    return Response({
        'message': 'FaceD Interview Backend API',
        'version': '1.0',
        'endpoints': {
            'register': '/api/register/',
            'login': '/api/login/',
            'admin': '/admin/',
        },
        'documentation': 'Use POST requests to /api/register/ and /api/login/'
    })


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    """
    Register a new user with ALL signup form fields.
    Expected request body:
    {
        "first_name": "John",
        "last_name": "Doe",
        "email": "user@company.com",
        "business_email": "user@company.com",
        "role": "recruiter",
        "organization_name": "ABC Company",
        "password": "password123"
    }
    """
    try:
        # Get all fields from request
        first_name = request.data.get('first_name', '').strip()
        last_name = request.data.get('last_name', '').strip()
        email = request.data.get('email', '').strip() or request.data.get('business_email', '').strip()
        role = request.data.get('role', '').strip()
        organization_name = request.data.get('organization_name', '').strip()
        password = request.data.get('password', '')
        
        # Also support legacy 'name' field for backward compatibility
        if not first_name and request.data.get('name'):
            name_parts = request.data.get('name', '').strip().split(' ', 1)
            first_name = name_parts[0]
            last_name = name_parts[1] if len(name_parts) > 1 else ''

        # Validation
        if not first_name:
            return Response(
                {'error': 'First name is required.', 'first_name': ['This field is required.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not email:
            return Response(
                {'error': 'Business email is required.', 'email': ['This field is required.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not role:
            return Response(
                {'error': 'Role is required.', 'role': ['This field is required.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not organization_name:
            return Response(
                {'error': 'Organization name is required.', 'organization_name': ['This field is required.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not password:
            return Response(
                {'error': 'Password is required.', 'password': ['This field is required.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(password) < 6:
            return Response(
                {'error': 'Password must be at least 6 characters long.', 'password': ['Password must be at least 6 characters.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate role if provided
        if role and role not in dict(UserProfile.ROLE_CHOICES).keys():
            return Response(
                {'error': f'Invalid role. Must be one of: {", ".join(dict(UserProfile.ROLE_CHOICES).keys())}', 'role': ['Invalid role selection.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if email already exists in UserProfile
        if UserProfile.objects.filter(email=email).exists():
            return Response(
                {'error': 'A user with this email already exists.', 'email': ['A user with this email already exists.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create user profile with ALL registration information
        user_profile = UserProfile.objects.create(
            first_name=first_name,
            last_name=last_name if last_name else None,
            email=email,
            password=password,  # Store password as plain text (you may want to hash it)
            role=role,
            organization_name=organization_name,
        )

        # Optionally create Django User for authentication
        try:
            user = User.objects.create_user(
                username=email,
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
            )
            user_profile.user = user
            user_profile.save()
        except Exception as e:
            # If User creation fails, continue without linking
            pass

        return Response(
            {
                'message': 'Account created successfully!',
                'user': {
                    'id': user_profile.id,
                    'first_name': user_profile.first_name,
                    'last_name': user_profile.last_name,
                    'email': user_profile.email,
                    'role': user_profile.role,
                    'organization_name': user_profile.organization_name,
                    'registration_timestamp': user_profile.registration_timestamp.isoformat(),
                }
            },
            status=status.HTTP_201_CREATED
        )

    except Exception as e:
        return Response(
            {'error': f'An error occurred: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """
    Login a user.
    Expected request body:
    {
        "email": "user@example.com",
        "password": "password123"
    }
    """
    try:
        email = request.data.get('email', '').strip()
        password = request.data.get('password', '')

        # Validation
        if not email:
            return Response(
                {'error': 'Email is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not password:
            return Response(
                {'error': 'Password is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find user profile by email
        try:
            user_profile = UserProfile.objects.get(email=email)
        except UserProfile.DoesNotExist:
            return Response(
                {'error': 'Invalid email or password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Check password (plain text comparison - you may want to hash passwords)
        if user_profile.password != password:
            return Response(
                {'error': 'Invalid email or password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Return success response with ALL user data
        return Response(
            {
                'message': 'Login successful!',
                'token': 'dummy-token-for-now',  # You can implement JWT here later
                'user': {
                    'id': user_profile.id,
                    'first_name': user_profile.first_name,
                    'last_name': user_profile.last_name,
                    'email': user_profile.email,
                    'role': user_profile.role,
                    'organization_name': user_profile.organization_name,
                    'registration_timestamp': user_profile.registration_timestamp.isoformat(),
                }
            },
            status=status.HTTP_200_OK
        )

    except Exception as e:
        return Response(
            {'error': f'An error occurred: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
