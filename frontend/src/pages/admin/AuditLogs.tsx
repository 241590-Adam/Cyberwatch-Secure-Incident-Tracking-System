import { CSSProperties, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auditAPI, userAPI } from "../../api/axios";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import { AuditLog, User } from "../../types";

type ActionFilter = "ALL" | "LOGIN" | "LOGOUT" | "CREATE" | "UPDATE" | "DELETE";

function getActionType(action: string): ActionFilter | "OTHER" {
	const upperAction = action.toUpperCase();
	if (upperAction.includes("LOGIN")) {
		return "LOGIN";
	}
	if (upperAction.includes("LOGOUT")) {
		return "LOGOUT";
	}
	if (upperAction.includes("CREATE") || upperAction.includes("POST")) {
		return "CREATE";
	}
	if (upperAction.includes("UPDATE") || upperAction.includes("PUT")) {
		return "UPDATE";
	}
	if (upperAction.includes("DELETE")) {
		return "DELETE";
	}
	return "OTHER";
}

function actionBadgeClass(action: ActionFilter | "OTHER"): string {
	switch (action) {
		case "LOGIN":
			return "badge";
		case "LOGOUT":
			return "badge badge-muted";
		case "CREATE":
			return "badge badge-success";
		case "UPDATE":
			return "badge badge-warning";
		case "DELETE":
			return "badge badge-danger";
		default:
			return "badge";
	}
}

function actionBadgeStyle(action: ActionFilter | "OTHER"): CSSProperties | undefined {
	if (action === "LOGIN") {
		return {
			background: "rgba(59, 130, 246, 0.18)",
			color: "#60a5fa",
			borderColor: "rgba(59, 130, 246, 0.45)",
		};
	}
	return undefined;
}

export default function AuditLogs() {
	const { user } = useAuth();
	const navigate = useNavigate();

	const [logs, setLogs] = useState<AuditLog[]>([]);
	const [usersMap, setUsersMap] = useState<Record<number, string>>({});
	const [loading, setLoading] = useState(true);
	const [actionFilter, setActionFilter] = useState<ActionFilter>("ALL");
	const [autoRefresh, setAutoRefresh] = useState(false);
	const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

	useEffect(() => {
		if (user && user.role !== "admin") {
			navigate("/dashboard", { replace: true });
		}
	}, [user, navigate]);

	const loadLogs = async () => {
		setLoading(true);
		try {
			const [logsData, usersData] = await Promise.all([auditAPI.getAll(), userAPI.getAll()]);

			const userLookup: Record<number, string> = {};
			usersData.forEach((item: User) => {
				userLookup[item.id] = item.username;
			});

			const sorted = [...logsData].sort(
				(a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
			);

			setUsersMap(userLookup);
			setLogs(sorted);
			setLastRefreshed(new Date());
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadLogs();
	}, []);

	useEffect(() => {
		if (!autoRefresh) {
			return;
		}

		const intervalId = window.setInterval(() => {
			void loadLogs();
		}, 30000);

		return () => {
			window.clearInterval(intervalId);
		};
	}, [autoRefresh]);

	const visibleLogs = useMemo(() => {
		if (actionFilter === "ALL") {
			return logs;
		}
		return logs.filter((log) => getActionType(log.action) === actionFilter);
	}, [logs, actionFilter]);

	if (loading) {
		return <LoadingSpinner />;
	}

	return (
		<div style={{ padding: "1.2rem", display: "grid", gap: "1rem" }}>
			<section className="card">
				<h2 style={{ margin: 0 }}>Audit Logs</h2>
				<p style={{ margin: "0.35rem 0 0", color: "var(--text-muted)" }}>System activity log</p>
			</section>

			<section
				className="card"
				style={{ display: "flex", gap: "0.8rem", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
			>
				<div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
					<select value={actionFilter} onChange={(event) => setActionFilter(event.target.value as ActionFilter)}>
						<option value="ALL">ALL</option>
						<option value="LOGIN">LOGIN</option>
						<option value="LOGOUT">LOGOUT</option>
						<option value="CREATE">CREATE</option>
						<option value="UPDATE">UPDATE</option>
						<option value="DELETE">DELETE</option>
					</select>

					<button type="button" onClick={() => setAutoRefresh((prev) => !prev)}>
						Auto-refresh {autoRefresh ? "ON" : "OFF"}
					</button>
				</div>

				<span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
					Last refreshed: {lastRefreshed ? lastRefreshed.toLocaleTimeString() : "-"}
				</span>
			</section>

			<section className="card" style={{ overflowX: "auto" }}>
				<table>
					<thead>
						<tr>
							<th>Timestamp</th>
							<th>User</th>
							<th>Action</th>
							<th>Target</th>
							<th>IP Address</th>
						</tr>
					</thead>
					<tbody>
						{visibleLogs.length === 0 && (
							<tr>
								<td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
									No logs found.
								</td>
							</tr>
						)}

						{visibleLogs.map((log) => {
							const actionType = getActionType(log.action);
							const username = log.user ? usersMap[log.user] ?? `User #${log.user}` : "Anonymous";

							return (
								<tr key={log.id}>
									<td>
										{new Date(log.timestamp).toLocaleString("en-US", {
											month: "short",
											day: "2-digit",
											year: "numeric",
											hour: "2-digit",
											minute: "2-digit",
										})}
									</td>
									<td>{username}</td>
									<td>
										<span className={actionBadgeClass(actionType)} style={actionBadgeStyle(actionType)}>
											{actionType}
										</span>
									</td>
									<td>{log.target}</td>
									<td>{log.ip_address}</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</section>
		</div>
	);
}
