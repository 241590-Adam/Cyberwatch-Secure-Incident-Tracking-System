import os

import django

# Setup Django settings before importing models.
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "cyberwatch.settings")
django.setup()

from incidents.models import CustomUser, Incident


def create_or_update_user(username, email, password, role, is_staff=False, is_superuser=False):
	user, created = CustomUser.objects.get_or_create(
		email=email,
		defaults={
			"username": username,
			"role": role,
			"is_staff": is_staff,
			"is_superuser": is_superuser,
			"is_active": True,
		},
	)

	if created:
		user.set_password(password)
		user.save()
		print(f"Created user: {email}")
	else:
		user.username = username
		user.role = role
		user.is_staff = is_staff
		user.is_superuser = is_superuser
		user.is_active = True
		user.set_password(password)
		user.save()
		print(f"Updated user: {email}")

	return user


def seed_users():
	hussain = create_or_update_user(
		username="hussain",
		email="hussain@cyberwatch.com",
		password="Admin1234",
		role="hussain",
		is_staff=True,
		is_superuser=True,
	)

	zain = create_or_update_user(
		username="zain",
		email="zain@cyberwatch.com",
		password="Analyst1234",
		role="analyst",
	)

	sara = create_or_update_user(
		username="sara",
		email="sara@cyberwatch.com",
		password="Analyst1234",
		role="analyst",
	)

	omar = create_or_update_user(
		username="omar",
		email="omar@cyberwatch.com",
		password="Analyst1234",
		role="analyst",
	)

	return hussain, zain, sara, omar


def seed_incidents(zain, sara, omar):
	incidents_data = [
		{
			"title": "Suspicious Microsoft 365 Phishing Campaign",
			"incident_type": "phishing",
			"severity": "high",
			"description": "Multiple staff received credential-harvesting emails impersonating Microsoft security notifications.",
			"status": "open",
			"reported_by": zain,
			"assigned_to": sara,
		},
		{
			"title": "Endpoint Malware Alert on Finance Laptop",
			"incident_type": "malware",
			"severity": "critical",
			"description": "EDR flagged ransomware-like behavior and suspicious file encryption activity on a finance department endpoint.",
			"status": "investigating",
			"reported_by": sara,
			"assigned_to": omar,
		},
		{
			"title": "DDoS Traffic Spike on Public API",
			"incident_type": "ddos",
			"severity": "high",
			"description": "Public API experienced traffic surge from distributed bot sources causing intermittent downtime.",
			"status": "resolved",
			"reported_by": omar,
			"assigned_to": zain,
		},
		{
			"title": "Unauthorized Access Attempt to HR Portal",
			"incident_type": "unauthorized_access",
			"severity": "medium",
			"description": "Repeated failed hussain logins from unknown foreign IP were detected against the HR management portal.",
			"status": "closed",
			"reported_by": zain,
			"assigned_to": None,
		},
		{
			"title": "Unknown USB Device Connected in SOC",
			"incident_type": "other",
			"severity": "low",
			"description": "Security operations workstation detected connection of an unapproved removable storage device.",
			"status": "open",
			"reported_by": sara,
			"assigned_to": zain,
		},
		{
			"title": "Credential Stuffing Attempt on Student Portal",
			"incident_type": "unauthorized_access",
			"severity": "high",
			"description": "Authentication logs indicate automated login attempts using leaked credential pairs at high volume.",
			"status": "investigating",
			"reported_by": omar,
			"assigned_to": sara,
		},
		{
			"title": "Malware Beaconing from Dorm Network",
			"incident_type": "malware",
			"severity": "medium",
			"description": "Network monitoring detected command-and-control beaconing from an infected user device in dorm subnet.",
			"status": "resolved",
			"reported_by": zain,
			"assigned_to": omar,
		},
		{
			"title": "Phishing SMS Campaign Reported by Students",
			"incident_type": "phishing",
			"severity": "low",
			"description": "Students reported fraudulent SMS messages requesting tuition verification through fake payment pages.",
			"status": "closed",
			"reported_by": sara,
			"assigned_to": None,
		},
		{
			"title": "Layer 7 Flood Against Web Login",
			"incident_type": "ddos",
			"severity": "critical",
			"description": "Application-layer flood attack targeted login endpoint causing high latency and failed sessions.",
			"status": "open",
			"reported_by": omar,
			"assigned_to": zain,
		},
		{
			"title": "Unauthorized Database Query Pattern",
			"incident_type": "unauthorized_access",
			"severity": "medium",
			"description": "Audit trail detected anomalous read access patterns against sensitive records by a compromised account.",
			"status": "resolved",
			"reported_by": zain,
			"assigned_to": sara,
		},
	]

	for entry in incidents_data:
		incident, created = Incident.objects.get_or_create(
			title=entry["title"],
			defaults=entry,
		)
		if created:
			print(f"Created incident: {incident.title}")
		else:
			print(f"Incident already exists: {incident.title}")


def main():
	_, zain, sara, omar = seed_users()
	seed_incidents(zain, sara, omar)
	print("Seed data completed.")


if __name__ == "__main__":
	main()
