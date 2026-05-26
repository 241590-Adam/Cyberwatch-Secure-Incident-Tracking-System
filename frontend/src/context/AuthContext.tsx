import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { authAPI } from "../api/axios";
import { AuthTokens, User } from "../types";

type LoginInput = {
	email: string;
	password: string;
};

type RegisterInput = {
	username: string;
	email: string;
	password: string;
	password_confirm: string;
	role: "admin" | "analyst";
};

type AuthContextType = {
	user: User | null;
	tokens: AuthTokens | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	login: (data: LoginInput) => Promise<void>;
	logout: () => Promise<void>;
	register: (data: RegisterInput) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";
const USER_KEY = "user";

export function AuthProvider({ children }: { children: ReactNode }) {
	const navigate = useNavigate();
	const [user, setUser] = useState<User | null>(null);
	const [tokens, setTokens] = useState<AuthTokens | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(true);

	useEffect(() => {
		const access = localStorage.getItem(ACCESS_KEY);
		const refresh = localStorage.getItem(REFRESH_KEY);
		const savedUser = localStorage.getItem(USER_KEY);

		if (access && refresh) {
			setTokens({ access, refresh });
		}

		if (savedUser) {
			try {
				setUser(JSON.parse(savedUser) as User);
			} catch {
				localStorage.removeItem(USER_KEY);
			}
		}

		setIsLoading(false);
	}, []);

	const login = async (data: LoginInput) => {
		const response = await authAPI.login(data);
		const nextTokens: AuthTokens = {
			access: response.access,
			refresh: response.refresh,
		};

		const nextUser: User = {
			id: 0,
			username: response.username,
			email: data.email,
			role: response.role,
			is_active: true,
			created_at: new Date().toISOString(),
		};

		localStorage.setItem(ACCESS_KEY, nextTokens.access);
		localStorage.setItem(REFRESH_KEY, nextTokens.refresh);
		localStorage.setItem(USER_KEY, JSON.stringify(nextUser));

		setTokens(nextTokens);
		setUser(nextUser);
		navigate("/dashboard");
	};

	const logout = async () => {
		const refresh = localStorage.getItem(REFRESH_KEY);
		try {
			if (refresh) {
				await authAPI.logout({ refresh });
			}
		} finally {
			localStorage.removeItem(ACCESS_KEY);
			localStorage.removeItem(REFRESH_KEY);
			localStorage.removeItem(USER_KEY);
			setTokens(null);
			setUser(null);
			navigate("/login");
		}
	};

	const register = async (data: RegisterInput) => {
		await authAPI.register(data);
		navigate("/login");
	};

	const value = useMemo(
		() => ({
			user,
			tokens,
			isAuthenticated: Boolean(tokens?.access),
			isLoading,
			login,
			logout,
			register,
		}),
		[user, tokens, isLoading]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}
