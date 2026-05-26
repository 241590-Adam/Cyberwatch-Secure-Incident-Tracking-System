import { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

type AdminRouteProps = {
	children: ReactNode;
};

export default function AdminRoute({ children }: AdminRouteProps) {
	const { isLoading, isAuthenticated, user } = useAuth();

	if (isLoading) {
		return <LoadingSpinner />;
	}

	if (!isAuthenticated) {
		return <Navigate to="/login" replace />;
	}

	if (user?.role !== "admin") {
		return <Navigate to="/dashboard" replace />;
	}

	return <>{children}</>;
}
