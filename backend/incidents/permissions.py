from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
	message = "Admin access required"

	def has_permission(self, request, view):
		# OWASP A01 - Broken Access Control
		return bool(request.user and request.user.is_authenticated and request.user.role == "admin")


class IsOwnerOrAdmin(BasePermission):
	message = "Access denied"

	def has_object_permission(self, request, view, obj):
		# OWASP A01 - Broken Access Control
		return bool(
			request.user
			and request.user.is_authenticated
			and (request.user.role == "admin" or request.user == obj.reported_by)
		)
