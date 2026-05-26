from .models import AuditLog


class AuditLogMiddleware:
	def __init__(self, get_response):
		self.get_response = get_response

	def __call__(self, request):
		response = self.get_response(request)

		# OWASP A09 - Security Logging
		if request.path.startswith("/api/auth/"):
			return response

		# OWASP A09 - Security Logging
		if request.method in ["POST", "PUT", "DELETE"]:
			user = request.user if getattr(request, "user", None) and request.user.is_authenticated else None
			AuditLog.objects.create(
				user=user,
				action=f"{request.method} {request.path}",
				target=request.path,
				ip_address=request.META.get("REMOTE_ADDR", ""),
			)

		return response
