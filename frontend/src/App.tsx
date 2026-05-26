import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import AuditLogs from "./pages/admin/AuditLogs";
import UserManagement from "./pages/admin/UserManagement";
import Dashboard from "./pages/Dashboard";
import IncidentDetail from "./pages/IncidentDetail";
import IncidentsList from "./pages/IncidentsList";
import Login from "./pages/Login";
import NewIncident from "./pages/NewIncident";
import Register from "./pages/Register";

function ProtectedRoute({ children }: { children: JSX.Element }) {
	const { isAuthenticated, isLoading } = useAuth();

	if (isLoading) {
		return <div>Loading...</div>;
	}

	if (!isAuthenticated) {
		return <Navigate to="/login" replace />;
	}

	return children;
}

function AdminRoute({ children }: { children: JSX.Element }) {
	const { isAuthenticated, isLoading, user } = useAuth();

	if (isLoading) {
		return <div>Loading...</div>;
	}

	if (!isAuthenticated) {
		return <Navigate to="/login" replace />;
	}

	if (user?.role !== "admin") {
		return <Navigate to="/dashboard" replace />;
	}

	return children;
}

function AppRoutes() {
	return (
		<Routes>
			<Route path="/login" element={<Login />} />
			<Route path="/register" element={<Register />} />

			<Route
				path="/dashboard"
				element={
					<ProtectedRoute>
						<Dashboard />
					</ProtectedRoute>
				}
			/>

			<Route
				path="/incidents"
				element={
					<ProtectedRoute>
						<IncidentsList />
					</ProtectedRoute>
				}
			/>

			<Route
				path="/incidents/new"
				element={
					<ProtectedRoute>
						<NewIncident />
					</ProtectedRoute>
				}
			/>

			<Route
				path="/incidents/:id"
				element={
					<ProtectedRoute>
						<IncidentDetail />
					</ProtectedRoute>
				}
			/>

			<Route
				path="/admin/users"
				element={
					<AdminRoute>
						<UserManagement />
					</AdminRoute>
				}
			/>

			<Route
				path="/admin/logs"
				element={
					<AdminRoute>
						<AuditLogs />
					</AdminRoute>
				}
			/>

			<Route path="/" element={<Navigate to="/dashboard" replace />} />
			<Route path="*" element={<Navigate to="/dashboard" replace />} />
		</Routes>
	);
}

export default function App() {
	return (
		<Router>
			<AuthProvider>
				<AppRoutes />
			</AuthProvider>
		</Router>
	);
}
