import { NavLink, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
	const { user, isAuthenticated, logout } = useAuth();
	const location = useLocation();

	if (location.pathname === "/login" || location.pathname === "/register") {
		return null;
	}

	if (!isAuthenticated || !user) {
		return null;
	}

	return (
		<nav className="navbar">
			<div className="navbar-brand">
				<span aria-hidden="true">🛡️</span>
				<span>CyberWatch</span>
			</div>

			<div className="navbar-links">
				<NavLink to="/dashboard" className={({ isActive }) => `navbar-link${isActive ? " active" : ""}`}>
					Dashboard
				</NavLink>
				<NavLink to="/incidents" className={({ isActive }) => `navbar-link${isActive ? " active" : ""}`}>
					Incidents
				</NavLink>
				{user.role === "admin" && (
					<>
						<NavLink to="/admin/users" className={({ isActive }) => `navbar-link${isActive ? " active" : ""}`}>
							Users
						</NavLink>
						<NavLink to="/admin/logs" className={({ isActive }) => `navbar-link${isActive ? " active" : ""}`}>
							Audit Logs
						</NavLink>
					</>
				)}
			</div>

			<div className="navbar-user">
				<span>{user.username}</span>
				<span className={`badge ${user.role === "admin" ? "badge-warning" : "badge-success"}`}>{user.role}</span>
				<button type="button" onClick={logout}>
					Logout
				</button>
			</div>
		</nav>
	);
}
