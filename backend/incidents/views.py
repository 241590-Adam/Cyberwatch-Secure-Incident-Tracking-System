from django.db.models import Count
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import AuditLog, CustomUser, Incident, Evidence
from .permissions import IsAdminRole, IsOwnerOrAdmin
from .serializers import (
	AuditLogSerializer,
	EvidenceSerializer,
	IncidentSerializer,
	LoginSerializer,
	RegisterSerializer,
	UserSerializer,
)


def get_client_ip(request):
	# OWASP A09 - Security Logging and Monitoring: capture source IP for traceability.
	x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
	if x_forwarded_for:
		return x_forwarded_for.split(",")[0].strip()
	return request.META.get("REMOTE_ADDR", "")


class RegisterView(APIView):
	permission_classes = [AllowAny]

	def post(self, request):
		serializer = RegisterSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		user = serializer.save()

		refresh = RefreshToken.for_user(user)  # OWASP A07 - JWT Authentication
		access = refresh.access_token  # OWASP A07 - JWT Authentication

		AuditLog.objects.create(
			user=user,
			action="REGISTER",
			target="auth",
			ip_address=get_client_ip(request),  # OWASP A09 - Security Logging and Monitoring
		)

		return Response(
			{
				"user": {
					"id": user.id,
					"username": user.username,
					"email": user.email,
					"role": user.role,
				},
				"access": str(access),  # OWASP A07 - JWT Authentication
				"refresh": str(refresh),  # OWASP A07 - JWT Authentication
			},
			status=status.HTTP_201_CREATED,
		)


class LoginView(APIView):
	permission_classes = [AllowAny]

	def post(self, request):
		serializer = LoginSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		user = serializer.validated_data["user"]

		refresh = RefreshToken.for_user(user)  # OWASP A07 - JWT Authentication
		access = refresh.access_token  # OWASP A07 - JWT Authentication

		AuditLog.objects.create(
			user=user,
			action="LOGIN",
			target="auth",
			ip_address=get_client_ip(request),  # OWASP A09 - Security Logging and Monitoring
		)

		return Response(
			{
				"access": str(access),  # OWASP A07 - JWT Authentication
				"refresh": str(refresh),  # OWASP A07 - JWT Authentication
				"username": user.username,
				"role": user.role,
			},
			status=status.HTTP_200_OK,
		)


class LogoutView(APIView):
	permission_classes = [IsAuthenticated]  # OWASP A01 - Broken Access Control prevention

	def post(self, request):
		refresh_token = request.data.get("refresh")
		if not refresh_token:
			return Response({"detail": "Refresh token is required."}, status=status.HTTP_400_BAD_REQUEST)

		try:
			token = RefreshToken(refresh_token)
			token.blacklist()  # OWASP A07 - JWT Authentication: token revocation via blacklist
		except Exception:
			return Response({"detail": "Invalid refresh token."}, status=status.HTTP_400_BAD_REQUEST)

		AuditLog.objects.create(
			user=request.user,
			action="LOGOUT",
			target="auth",
			ip_address=get_client_ip(request),  # OWASP A09 - Security Logging and Monitoring
		)

		return Response({"message": "Logout successful."}, status=status.HTTP_200_OK)


class IncidentListCreateView(APIView):
	permission_classes = [IsAuthenticated]

	def get(self, request):
		queryset = Incident.objects.all().order_by("-created_at")
		assigned_to_filter = request.query_params.get("assigned_to")

		if assigned_to_filter == "me":
			queryset = queryset.filter(assigned_to=request.user)
		# OWASP A01 - Broken Access Control: analysts can only see incidents they reported unless requesting assigned tasks.
		elif request.user.role != "admin":
			queryset = queryset.filter(reported_by=request.user)

		status_filter = request.query_params.get("status")
		severity_filter = request.query_params.get("severity")

		if status_filter:
			queryset = queryset.filter(status=status_filter)
		if severity_filter:
			queryset = queryset.filter(severity=severity_filter)

		serializer = IncidentSerializer(queryset, many=True)
		return Response(serializer.data, status=status.HTTP_200_OK)

	def post(self, request):
		serializer = IncidentSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		incident = serializer.save(
			reported_by=request.user,
			status=Incident.Status.OPEN,
		)

		AuditLog.objects.create(
			user=request.user,
			action="CREATE_INCIDENT",
			target=f"incident:{incident.id}",
			ip_address=get_client_ip(request),  # OWASP A09 - Security Logging and Monitoring
		)

		return Response(IncidentSerializer(incident).data, status=status.HTTP_201_CREATED)


class IncidentDetailView(APIView):
	permission_classes = [IsAuthenticated]

	def get_object(self, incident_id):
		return get_object_or_404(Incident, id=incident_id)

	def get(self, request, incident_id):
		incident = self.get_object(incident_id)
		permission = IsOwnerOrAdmin()
		# OWASP A01 - Broken Access Control
		if not permission.has_object_permission(request, self, incident):
			return Response({"detail": permission.message}, status=status.HTTP_403_FORBIDDEN)

		return Response(IncidentSerializer(incident).data, status=status.HTTP_200_OK)

	def put(self, request, incident_id):
		incident = self.get_object(incident_id)
		permission = IsOwnerOrAdmin()
		# OWASP A01 - Broken Access Control
		if not permission.has_object_permission(request, self, incident):
			return Response({"detail": permission.message}, status=status.HTTP_403_FORBIDDEN)

		if request.user.role != "admin":
			allowed_fields = {"title", "description"}
			incoming_fields = set(request.data.keys())
			# OWASP A01 - Broken Access Control
			if not incoming_fields.issubset(allowed_fields):
				return Response({"detail": "Access denied"}, status=status.HTTP_403_FORBIDDEN)

		serializer = IncidentSerializer(incident, data=request.data, partial=True)
		serializer.is_valid(raise_exception=True)
		updated_incident = serializer.save()

		return Response(IncidentSerializer(updated_incident).data, status=status.HTTP_200_OK)

	def delete(self, request, incident_id):
		incident = self.get_object(incident_id)

		# OWASP A01 - Broken Access Control
		if request.user.role != "admin":
			return Response({"detail": "Admin access required"}, status=status.HTTP_403_FORBIDDEN)

		deleted_id = incident.id
		incident.delete()

		AuditLog.objects.create(
			user=request.user,
			action="DELETE",
			target=f"incident:{deleted_id}",
			ip_address=get_client_ip(request),  # OWASP A09 - Security Logging and Monitoring
		)

		return Response({"message": "Incident deleted successfully."}, status=status.HTTP_200_OK)


class IncidentStatsView(APIView):
	permission_classes = [IsAuthenticated]

	def get(self, request):
		queryset = Incident.objects.all()
		# OWASP A01 - Broken Access Control: analysts only see stats for their own incidents.
		if request.user.role != "admin":
			queryset = queryset.filter(reported_by=request.user)

		by_status = list(queryset.values("status").annotate(count=Count("id")).order_by("status"))
		by_severity = list(queryset.values("severity").annotate(count=Count("id")).order_by("severity"))
		by_type = list(queryset.values("incident_type").annotate(count=Count("id")).order_by("incident_type"))

		return Response(
			{
				"by_status": by_status,
				"by_severity": by_severity,
				"by_type": by_type,
			},
			status=status.HTTP_200_OK,
		)


class UserListView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		users = CustomUser.objects.all().order_by("-created_at")
		serializer = UserSerializer(users, many=True)
		return Response(serializer.data, status=status.HTTP_200_OK)


class UserUpdateView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def put(self, request, user_id):
		user = get_object_or_404(CustomUser, id=user_id)
		is_active = request.data.get("is_active")

		if is_active is None:
			return Response({"detail": "is_active is required."}, status=status.HTTP_400_BAD_REQUEST)

		if not isinstance(is_active, bool):
			return Response({"detail": "is_active must be boolean."}, status=status.HTTP_400_BAD_REQUEST)

		user.is_active = is_active
		user.save(update_fields=["is_active"])

		return Response(UserSerializer(user).data, status=status.HTTP_200_OK)


class AuditLogListView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		logs = AuditLog.objects.all().order_by("-timestamp")
		serializer = AuditLogSerializer(logs, many=True)
		return Response(serializer.data, status=status.HTTP_200_OK)


class EvidenceListCreateView(APIView):
	permission_classes = [IsAuthenticated]

	def get(self, request):
		incident_id = request.query_params.get("incident")
		queryset = Evidence.objects.all().order_by("-uploaded_at")
		if incident_id:
			queryset = queryset.filter(incident_id=incident_id)
		serializer = EvidenceSerializer(queryset, many=True)
		return Response(serializer.data, status=status.HTTP_200_OK)

	def post(self, request):
		serializer = EvidenceSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)

		# Ensure incident exists and user has access
		incident = serializer.validated_data["incident"]
		permission = IsOwnerOrAdmin()
		if not permission.has_object_permission(request, self, incident):
			return Response({"detail": permission.message}, status=status.HTTP_403_FORBIDDEN)

		evidence = serializer.save(uploaded_by=request.user)

		AuditLog.objects.create(
			user=request.user,
			action="UPLOAD_EVIDENCE",
			target=f"evidence:{evidence.id}",
			ip_address=get_client_ip(request),
		)

		return Response(EvidenceSerializer(evidence).data, status=status.HTTP_201_CREATED)
