export type UserRole = "admin" | "analyst";

export interface User {
	id: number;
	username: string;
	email: string;
	role: UserRole;
	is_active: boolean;
	created_at: string;
}

export interface Incident {
	id: number;
	title: string;
	incident_type: "phishing" | "malware" | "ddos" | "unauthorized_access" | "other";
	severity: "low" | "medium" | "high" | "critical";
	description: string;
	status: "open" | "investigating" | "resolved" | "closed";
	reported_by: string;
	assigned_to: User | null;
	created_at: string;
	updated_at: string;
}

export interface Evidence {
	id: number;
	incident: number;
	file: string;
	uploaded_by: number;
	uploaded_at: string;
}

export interface AuditLog {
	id: number;
	user: number | null;
	action: string;
	target: string;
	ip_address: string;
	timestamp: string;
}

export interface AuthTokens {
	access: string;
	refresh: string;
}

export interface IncidentStats {
	by_status: Record<string, string | number>[];
	by_severity: Record<string, string | number>[];
	by_type: Record<string, string | number>[];
}

export interface ApiError {
	detail: string;
}
