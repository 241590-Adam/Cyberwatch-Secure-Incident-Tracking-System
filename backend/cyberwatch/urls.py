"""
URL configuration for CyberWatch project.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView

urlpatterns = [
    # Redirect root to Django admin for quick access during development.
    path("", RedirectView.as_view(url="/admin/")),
	# Django admin route.
	path("admin/", admin.site.urls),
	# Authentication-related API routes.
	path("api/auth/", include("incidents.urls")),
	# Main API routes.
	path("api/", include("incidents.urls")),
]

# Serve uploaded media files during development.
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
