from django.urls import path

from .views import (
	AuditLogListView,
	EvidenceListCreateView,
	IncidentDetailView,
	IncidentListCreateView,
	IncidentStatsView,
	LoginView,
	LogoutView,
	RegisterView,
	UserListView,
	UserUpdateView,
)

urlpatterns = [
	path("auth/register/", RegisterView.as_view(), name="register"),
	path("auth/login/", LoginView.as_view(), name="login"),
	path("auth/logout/", LogoutView.as_view(), name="logout"),
	path("incidents/", IncidentListCreateView.as_view(), name="incident-list-create"),
	path("incidents/<int:incident_id>/", IncidentDetailView.as_view(), name="incident-detail"),
	path("incidents/stats/", IncidentStatsView.as_view(), name="incident-stats"),
	path("evidence/", EvidenceListCreateView.as_view(), name="evidence-list-create"),
	path("users/", UserListView.as_view(), name="user-list"),
	path("users/<int:user_id>/", UserUpdateView.as_view(), name="user-update"),
	path("auditlogs/", AuditLogListView.as_view(), name="audit-log-list"),
]
