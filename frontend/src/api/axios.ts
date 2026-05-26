import axios, { AxiosError } from "axios";

import { AuditLog, AuthTokens, Incident, IncidentStats, User } from "../types";

type LoginPayload = {
	email: string;
	password: string;
};

type RegisterPayload = {
	username: string;
	email: string;
	password: string;
	password_confirm: string;
	role: "admin" | "analyst";
};

type IncidentPayload = {
	title: string;
	incident_type: Incident["incident_type"];
	severity: Incident["severity"];
	description: string;
	status?: Incident["status"];
	assigned_to_id?: number | null;
};

const api = axios.create({
	baseURL: "http://localhost:8000/api",
});

api.interceptors.request.use((config) => {
	const accessToken = localStorage.getItem("access_token");
	if (accessToken) {
		config.headers.Authorization = `Bearer ${accessToken}`;
	}
	return config;
});

api.interceptors.response.use(
	(response) => response,
	(error: AxiosError) => {
		if (error.response?.status === 401) {
			localStorage.removeItem("access_token");
			localStorage.removeItem("refresh_token");
			localStorage.removeItem("user");
			if (window.location.pathname !== "/login") {
				window.location.href = "/login";
			}
		}
		return Promise.reject(error);
	}
);

export const authAPI = {
	login: async (payload: LoginPayload) => {
		const response = await api.post<{ access: string; refresh: string; username: string; role: User["role"] }>(
			"/auth/login/",
			payload
		);
		return response.data;
	},

	register: async (payload: RegisterPayload) => {
		const response = await api.post<{ user: User; access: string; refresh: string }>("/auth/register/", payload);
		return response.data;
	},

	logout: async (tokens: Pick<AuthTokens, "refresh">) => {
		const response = await api.post<{ message: string }>("/auth/logout/", tokens);
		return response.data;
	},
};

export const incidentAPI = {
	getAll: async (params?: { status?: string; severity?: string; assigned_to?: string }) => {
		const response = await api.get<Incident[]>("/incidents/", { params });
		return response.data;
	},

	getOne: async (id: number) => {
		const response = await api.get<Incident>(`/incidents/${id}/`);
		return response.data;
	},

	create: async (payload: IncidentPayload) => {
		const response = await api.post<Incident>("/incidents/", payload);
		return response.data;
	},

	update: async (id: number, payload: Partial<IncidentPayload>) => {
		const response = await api.put<Incident>(`/incidents/${id}/`, payload);
		return response.data;
	},

	delete: async (id: number) => {
		const response = await api.delete<{ message: string }>(`/incidents/${id}/`);
		return response.data;
	},

	getStats: async () => {
		const response = await api.get<IncidentStats>("/incidents/stats/");
		return response.data;
	},
};

export const userAPI = {
	getAll: async () => {
		const response = await api.get<User[]>("/users/");
		return response.data;
	},

	toggleActive: async (id: number, is_active: boolean) => {
		const response = await api.put<User>(`/users/${id}/`, { is_active });
		return response.data;
	},
};

export const auditAPI = {
	getAll: async () => {
		const response = await api.get<AuditLog[]>("/auditlogs/");
		return response.data;
	},
};

export default api;
