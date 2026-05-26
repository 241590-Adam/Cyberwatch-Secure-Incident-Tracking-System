import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { userAPI } from "../../api/axios";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import { User } from "../../types";

export default function UserManagement() {
	const { user } = useAuth();
	const navigate = useNavigate();

	const [users, setUsers] = useState<User[]>([]);
	const [loading, setLoading] = useState(true);
	const [updatingId, setUpdatingId] = useState<number | null>(null);

	useEffect(() => {
		if (user && user.role !== "admin") {
			navigate("/dashboard", { replace: true });
		}
	}, [user, navigate]);

	useEffect(() => {
		const loadUsers = async () => {
			setLoading(true);
			try {
				const data = await userAPI.getAll();
				setUsers(data);
			} finally {
				setLoading(false);
			}
		};

		void loadUsers();
	}, []);

	const handleToggle = async (target: User) => {
		try {
			setUpdatingId(target.id);
			const updated = await userAPI.toggleActive(target.id, !target.is_active);
			setUsers((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
			toast.success(updated.is_active ? "User activated" : "User deactivated");
		} catch {
			toast.error("Failed to update user status.");
		} finally {
			setUpdatingId(null);
		}
	};

	if (loading) {
		return <LoadingSpinner />;
	}

	return (
		<>
			<div style={{ padding: "1.2rem", display: "grid", gap: "1rem" }}>
				<section className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<h2 style={{ margin: 0 }}>User Management</h2>
					<span className="badge badge-warning">Total: {users.length}</span>
				</section>

				<section className="card" style={{ overflowX: "auto" }}>
					<table>
						<thead>
							<tr>
								<th>Username</th>
								<th>Email</th>
								<th>Role</th>
								<th>Status</th>
								<th>Joined Date</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{users.map((item) => {
								const isSelf = user?.id === item.id;
								return (
									<tr key={item.id}>
										<td>{item.username}</td>
										<td>{item.email}</td>
										<td>
											<span className={`badge ${item.role === "admin" ? "badge-warning" : "badge-success"}`}>{item.role}</span>
										</td>
										<td>
											<span className={`badge ${item.is_active ? "badge-success" : "badge-danger"}`}>
												{item.is_active ? "Active" : "Inactive"}
											</span>
										</td>
										<td>{new Date(item.created_at).toLocaleDateString()}</td>
										<td>
											<button
												type="button"
												onClick={() => void handleToggle(item)}
												disabled={isSelf || updatingId === item.id}
												title={isSelf ? "This is you" : undefined}
												style={{
													background: "transparent",
													color: item.is_active ? "var(--danger)" : "var(--success)",
													border: `1px solid ${item.is_active ? "var(--danger)" : "var(--success)"}`,
												}}
											>
												{updatingId === item.id
													? "Updating..."
													: item.is_active
														? "Deactivate"
														: "Activate"}
											</button>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</section>
			</div>

			<ToastContainer position="top-right" autoClose={2500} theme="dark" />
		</>
	);
}
