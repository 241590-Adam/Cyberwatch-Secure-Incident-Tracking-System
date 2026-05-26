"""
Django settings for CyberWatch project.
"""

from pathlib import Path
from datetime import timedelta
import os

# Base directory of the Django backend project.
BASE_DIR = Path(__file__).resolve().parent.parent

# OWASP A05 - Security Misconfiguration: load SECRET_KEY from environment variable (fallback only for local dev).
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "django-insecure-cyberwatch-dev-fallback-key")

# OWASP A05 - Security Misconfiguration: DEBUG must be False in production.
# Accept either DJANGO_DEBUG or DEBUG environment variable for flexibility in local setups.
DEBUG = os.getenv("DJANGO_DEBUG", os.getenv("DEBUG", "False")).lower() == "true"

# Allowed hosts for development and local testing.
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]

# Core and third-party apps used by the project.
INSTALLED_APPS = [
	# Django admin interface.
	"django.contrib.admin",
	# Django authentication and permission framework.
	"django.contrib.auth",
	# Django content type framework.
	"django.contrib.contenttypes",
	# Django session framework.
	"django.contrib.sessions",
	# Django messaging framework.
	"django.contrib.messages",
	# Django static files framework.
	"django.contrib.staticfiles",
	# Django REST Framework for API development.
	"rest_framework",
	# CORS headers support for frontend-backend communication.
	"corsheaders",
	# JWT token blacklist support for secure token invalidation.
	"rest_framework_simplejwt.token_blacklist",
	# Local incidents app containing models, APIs, and business logic.
	"incidents",
]

# Middleware stack that processes requests and responses.
MIDDLEWARE = [
	# CORS middleware must be high in the stack to add CORS headers early.
	"corsheaders.middleware.CorsMiddleware",
	# Security middleware for basic security headers and protections.
	"django.middleware.security.SecurityMiddleware",
	# Session middleware to enable session management.
	"django.contrib.sessions.middleware.SessionMiddleware",
	# Common middleware for URL normalization and response utilities.
	"django.middleware.common.CommonMiddleware",
	# CSRF protection middleware.
	"django.middleware.csrf.CsrfViewMiddleware",
	# Authentication middleware to attach user information to requests.
	"django.contrib.auth.middleware.AuthenticationMiddleware",
	# Message middleware for one-time notifications.
	"django.contrib.messages.middleware.MessageMiddleware",
	# Clickjacking protection middleware.
	"django.middleware.clickjacking.XFrameOptionsMiddleware",
	# OWASP A09 - Security Logging: record mutating API actions.
	"incidents.middleware.AuditLogMiddleware",
]

# Root URL configuration module.
ROOT_URLCONF = "cyberwatch.urls"

# Template settings used by Django admin and any server-rendered templates.
TEMPLATES = [
	{
		# Django template backend engine.
		"BACKEND": "django.template.backends.django.DjangoTemplates",
		# Project-level template directories.
		"DIRS": [],
		# Enable automatic app template discovery.
		"APP_DIRS": True,
		# Context processors used in templates.
		"OPTIONS": {
			"context_processors": [
				# Adds debug context variables.
				"django.template.context_processors.debug",
				# Adds request object in templates.
				"django.template.context_processors.request",
				# Adds authenticated user and permissions in templates.
				"django.contrib.auth.context_processors.auth",
				# Adds message framework context.
				"django.contrib.messages.context_processors.messages",
			],
		},
	},
]

# WSGI application entry point for deployment.
WSGI_APPLICATION = "cyberwatch.wsgi.application"

# Database configuration for PostgreSQL.
DATABASES = {
	"default": {
		# Database engine set to PostgreSQL.
		"ENGINE": "django.db.backends.postgresql",
		# Database name.
		"NAME": "cyberwatch_db",
		# Database username.
		"USER": "postgres",
		# Database password.
		"PASSWORD": "1234",
		# Database host.
		"HOST": "localhost",
		# Database port.
		"PORT": "5432",
	}
}

# Custom user model used for role-based authentication.
AUTH_USER_MODEL = "incidents.CustomUser"

# OWASP A02 - Password validators
AUTH_PASSWORD_VALIDATORS = [
	{
		# OWASP A02 - Password validators: enforce minimum 8 character passwords.
		"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
		"OPTIONS": {"min_length": 8},
	},
	{
		# OWASP A02 - Password validators: block commonly used passwords.
		"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
	},
	{
		# OWASP A02 - Password validators: block numeric-only passwords.
		"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
	},
]

# Default language code for the application.
LANGUAGE_CODE = "en-us"

# Time zone used in datetime handling.
TIME_ZONE = "UTC"

# Enable internationalization support.
USE_I18N = True

# Enable timezone-aware datetimes.
USE_TZ = True

# URL prefix for static files. Ensure leading slash so static paths resolve correctly.
STATIC_URL = "/static/"

# URL prefix for uploaded media files.
MEDIA_URL = "/media/"

# File system path where uploaded media files are stored.
MEDIA_ROOT = BASE_DIR / "media"

# Default primary key field type for models.
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Allow frontend origin running on Vite development server.
CORS_ALLOWED_ORIGINS = [
	"http://localhost:5173",
]

# Django REST Framework global settings.
REST_FRAMEWORK = {
	# Use JWT authentication by default for all API endpoints.
	"DEFAULT_AUTHENTICATION_CLASSES": (
		"rest_framework_simplejwt.authentication.JWTAuthentication",
	),
}

# OWASP A07 - JWT Security
SIMPLE_JWT = {
	# OWASP A07 - JWT Security: access token lifetime is 1 hour.
	"ACCESS_TOKEN_LIFETIME": timedelta(hours=1),
	# OWASP A07 - JWT Security: refresh token lifetime is 7 days.
	"REFRESH_TOKEN_LIFETIME": timedelta(days=7),
	# OWASP A07 - JWT Security: rotate refresh token on use.
	"ROTATE_REFRESH_TOKENS": True,
	# OWASP A07 - JWT Security: blacklist old refresh token after rotation.
	"BLACKLIST_AFTER_ROTATION": True,
}
