from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models


class CustomUserManager(BaseUserManager):
	"""Manager for CustomUser model with email-based authentication."""

	def create_user(self, email, username, password=None, **extra_fields):
		if not email:
			raise ValueError("Email is required")
		if not username:
			raise ValueError("Username is required")

		email = self.normalize_email(email)
		user = self.model(email=email, username=username, **extra_fields)
		user.set_password(password)
		user.save(using=self._db)
		return user

	def create_superuser(self, email, username, password=None, **extra_fields):
		extra_fields.setdefault("role", CustomUser.Role.ADMIN)
		extra_fields.setdefault("is_staff", True)
		extra_fields.setdefault("is_superuser", True)
		extra_fields.setdefault("is_active", True)

		if extra_fields.get("is_staff") is not True:
			raise ValueError("Superuser must have is_staff=True")
		if extra_fields.get("is_superuser") is not True:
			raise ValueError("Superuser must have is_superuser=True")

		return self.create_user(email, username, password, **extra_fields)


class CustomUser(AbstractBaseUser, PermissionsMixin):
	class Role(models.TextChoices):
		ADMIN = "admin", "Admin"
		ANALYST = "analyst", "Analyst"

	id = models.BigAutoField(primary_key=True)
	username = models.CharField(max_length=150, unique=True)
	email = models.EmailField(unique=True)
	role = models.CharField(max_length=20, choices=Role.choices, default=Role.ANALYST)
	is_active = models.BooleanField(default=True)
	is_staff = models.BooleanField(default=False)
	created_at = models.DateTimeField(auto_now_add=True)

	objects = CustomUserManager()

	USERNAME_FIELD = "email"
	REQUIRED_FIELDS = ["username"]

	def __str__(self):
		return f"{self.email} ({self.role})"


class Incident(models.Model):
	class IncidentType(models.TextChoices):
		PHISHING = "phishing", "Phishing"
		MALWARE = "malware", "Malware"
		DDOS = "ddos", "DDoS"
		UNAUTHORIZED_ACCESS = "unauthorized_access", "Unauthorized Access"
		OTHER = "other", "Other"

	class Severity(models.TextChoices):
		LOW = "low", "Low"
		MEDIUM = "medium", "Medium"
		HIGH = "high", "High"
		CRITICAL = "critical", "Critical"

	class Status(models.TextChoices):
		OPEN = "open", "Open"
		INVESTIGATING = "investigating", "Investigating"
		RESOLVED = "resolved", "Resolved"
		CLOSED = "closed", "Closed"

	id = models.BigAutoField(primary_key=True)
	title = models.CharField(max_length=200)
	incident_type = models.CharField(max_length=30, choices=IncidentType.choices)
	severity = models.CharField(max_length=10, choices=Severity.choices)
	description = models.TextField()
	status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
	reported_by = models.ForeignKey(
		CustomUser,
		on_delete=models.CASCADE,
		related_name="reported",
	)
	assigned_to = models.ForeignKey(
		CustomUser,
		on_delete=models.SET_NULL,
		related_name="assigned",
		null=True,
		blank=True,
	)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	def __str__(self):
		return self.title


class Evidence(models.Model):
	id = models.BigAutoField(primary_key=True)
	incident = models.ForeignKey(Incident, on_delete=models.CASCADE)
	file = models.FileField(upload_to="evidence/")
	uploaded_by = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
	uploaded_at = models.DateTimeField(auto_now_add=True)

	def __str__(self):
		return f"Evidence #{self.id} for Incident #{self.incident_id}"


class AuditLog(models.Model):
	id = models.BigAutoField(primary_key=True)
	user = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True)
	action = models.CharField(max_length=100)
	target = models.CharField(max_length=200)
	ip_address = models.CharField(max_length=45)
	timestamp = models.DateTimeField(auto_now_add=True)

	def __str__(self):
		return f"{self.action} - {self.target}"
