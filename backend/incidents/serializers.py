import re

from django.utils.html import strip_tags
from rest_framework import serializers

from .models import AuditLog, CustomUser, Evidence, Incident


class RegisterSerializer(serializers.ModelSerializer):
	password_confirm = serializers.CharField(write_only=True)

	class Meta:
		model = CustomUser
		fields = ["username", "email", "password", "password_confirm", "role"]
		extra_kwargs = {
			"password": {"write_only": True},
		}

	def validate_email(self, value):
		# OWASP A01 - Access Control: prevents duplicate identity/account confusion.
		if CustomUser.objects.filter(email__iexact=value).exists():
			raise serializers.ValidationError("Email is already in use.")
		return value

	def validate_password(self, value):
		# OWASP A07 - Identification and Authentication Failures: enforce strong minimum length.
		if len(value) < 8:
			raise serializers.ValidationError("Password must be at least 8 characters long.")
		# OWASP A07 - Identification and Authentication Failures: require at least one number.
		if not re.search(r"\d", value):
			raise serializers.ValidationError("Password must contain at least one number.")
		return value

	def validate(self, attrs):
		# OWASP A07 - Identification and Authentication Failures: require matching password confirmation.
		if attrs.get("password") != attrs.get("password_confirm"):
			raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
		return attrs

	def create(self, validated_data):
		validated_data.pop("password_confirm", None)
		password = validated_data.pop("password")
		user = CustomUser(**validated_data)
		user.set_password(password)  # OWASP A02 - Password Hashing
		user.save()
		return user


class LoginSerializer(serializers.Serializer):
	email = serializers.EmailField()
	password = serializers.CharField(write_only=True)

	def validate(self, attrs):
		email = attrs.get("email")
		password = attrs.get("password")

		# OWASP A07 - Identification and Authentication Failures: verify account exists.
		try:
			user = CustomUser.objects.get(email__iexact=email)
		except CustomUser.DoesNotExist:
			raise serializers.ValidationError("Invalid email or password.")

		# OWASP A07 - Identification and Authentication Failures: verify hashed password.
		if not user.check_password(password):
			raise serializers.ValidationError("Invalid email or password.")

		# OWASP A07 - Identification and Authentication Failures: block disabled accounts.
		if not user.is_active:
			raise serializers.ValidationError("User account is inactive.")

		attrs["user"] = user
		return attrs


class UserSerializer(serializers.ModelSerializer):
	class Meta:
		model = CustomUser
		fields = ["id", "username", "email", "role", "is_active", "created_at"]


class IncidentSerializer(serializers.ModelSerializer):
	reported_by = serializers.SlugRelatedField(slug_field="username", read_only=True)
	assigned_to = UserSerializer(read_only=True)
	assigned_to_id = serializers.PrimaryKeyRelatedField(
		source="assigned_to",
		queryset=CustomUser.objects.all(),
		required=False,
		allow_null=True,
		write_only=True,
	)

	class Meta:
		model = Incident
		fields = [
			"id",
			"title",
			"incident_type",
			"severity",
			"description",
			"status",
			"reported_by",
			"assigned_to",
			"assigned_to_id",
			"created_at",
			"updated_at",
		]
		read_only_fields = ["id", "reported_by", "assigned_to", "created_at", "updated_at"]

	def _contains_sql_keywords(self, value):
		# OWASP A03 - Input Validation
		blocked_patterns = ["SELECT", "DROP", "INSERT", "DELETE", "UPDATE", "--"]
		upper_value = value.upper()
		return any(pattern in upper_value for pattern in blocked_patterns)

	def validate_title(self, value):
		# OWASP A03 - Input Validation
		clean_title = strip_tags(value).strip()
		# OWASP A03 - Input Validation
		if len(clean_title) < 5:
			raise serializers.ValidationError("Title must be at least 5 characters long.")
		# OWASP A03 - Input Validation
		if self._contains_sql_keywords(clean_title):
			raise serializers.ValidationError("Title contains potentially unsafe input.")
		return clean_title

	def validate_description(self, value):
		# OWASP A03 - Input Validation
		clean_description = strip_tags(value).strip()
		# OWASP A03 - Input Validation
		if len(clean_description) < 20:
			raise serializers.ValidationError("Description must be at least 20 characters long.")
		# OWASP A03 - Input Validation
		if self._contains_sql_keywords(clean_description):
			raise serializers.ValidationError("Description contains potentially unsafe input.")
		return clean_description


class EvidenceSerializer(serializers.ModelSerializer):
	class Meta:
		model = Evidence
		fields = ["id", "incident", "file", "uploaded_by", "uploaded_at"]
		read_only_fields = ["id", "uploaded_by", "uploaded_at"]

	def validate_file(self, value):
		# OWASP A05 - Security Misconfiguration: allow only approved file types.
		allowed_extensions = (".pdf", ".jpg", ".jpeg", ".png")
		file_name = value.name.lower()
		if not file_name.endswith(allowed_extensions):
			raise serializers.ValidationError("Only PDF, JPG, and PNG files are allowed.")

		# OWASP A05 - Security Misconfiguration: enforce file size limit.
		max_size_bytes = 5 * 1024 * 1024
		if value.size > max_size_bytes:
			raise serializers.ValidationError("File size must be 5MB or less.")

		return value
class AuditLogSerializer(serializers.ModelSerializer):
	class Meta:
		model = AuditLog
		fields = "__all__"
