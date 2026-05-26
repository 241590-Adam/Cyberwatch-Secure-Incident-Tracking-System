from django.contrib import admin

from .models import AuditLog, CustomUser, Evidence, Incident


@admin.register(CustomUser)
class CustomUserAdmin(admin.ModelAdmin):
	list_display = ("id", "username", "email", "role", "is_active", "is_staff", "created_at")
	search_fields = ("username", "email", "role")
	list_filter = ("role", "is_active", "is_staff")


@admin.register(Incident)
class IncidentAdmin(admin.ModelAdmin):
	list_display = (
		"id",
		"title",
		"incident_type",
		"severity",
		"status",
		"reported_by",
		"assigned_to",
		"created_at",
		"updated_at",
	)
	search_fields = ("title", "description", "status")
	list_filter = ("incident_type", "severity", "status")


@admin.register(Evidence)
class EvidenceAdmin(admin.ModelAdmin):
	list_display = ("id", "incident", "file", "uploaded_by", "uploaded_at")
	search_fields = ("incident__title", "uploaded_by__email")


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
	list_display = ("id", "user", "action", "target", "ip_address", "timestamp")
	search_fields = ("action", "target", "ip_address")
	list_filter = ("action",)
