import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
	Bar,
	BarChart,
	Cell,
	Legend,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

import { incidentAPI } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import SeverityBadge from "../components/SeverityBadge";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { Incident, IncidentStats } from "../types";

type CountItem = {
	key: string;
	count: number;
};

const PIE_COLORS = ["#10b981", "#f59e0b", "#fb923c", "#ef4444"];

function normalizeCountItems(items: Record<string, string | number>[]): CountItem[] {
	return items.map((item) => {
		const key =
			String(item.incident_type ?? item.status ?? item.severity ?? item.type ?? item.label ?? "unknown").toLowerCase();
		const countRaw = item.count;
		const count = typeof countRaw === "number" ? countRaw : Number(countRaw ?? 0);
		return { key, count: Number.isNaN(count) ? 0 : count };
	});
}

function getCount(items: CountItem[], key: string): number {
	const found = items.find((item) => item.key === key);
	return found ? found.count : 0;
}

export default function Dashboard() {
	const { user } = useAuth();
	const navigate = useNavigate();

	const [loading, setLoading] = useState(true);
	const [stats, setStats] = useState<IncidentStats | null>(null);
	const [incidents, setIncidents] = useState<Incident[]>([]);
	const [assignedIncidents, setAssignedIncidents] = useState<Incident[]>([]);
	const isAnalyst = user?.role === "analyst";

	useEffect(() => {
		const loadData = async () => {
			setLoading(true);
			try {
				const [statsData, incidentsData] = await Promise.all([incidentAPI.getStats(), incidentAPI.getAll()]);
				setStats(statsData);
				setIncidents(incidentsData);

				if (isAnalyst) {
					const assignedData = await incidentAPI.getAll({ assigned_to: "me" });
					setAssignedIncidents(assignedData);
				} else {
					setAssignedIncidents([]);
				}
			} finally {
				setLoading(false);
			}
		};

		void loadData();
	}, [isAnalyst]);

	const dateText = useMemo(() => {
		return new Date().toLocaleDateString("en-US", {
			weekday: "long",
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	}, []);

	const statusCounts = useMemo(() => normalizeCountItems(stats?.by_status ?? []), [stats]);
	const severityCounts = useMemo(() => normalizeCountItems(stats?.by_severity ?? []), [stats]);
	const typeCounts = useMemo(() => normalizeCountItems(stats?.by_type ?? []), [stats]);

	const totalIncidents = useMemo(() => statusCounts.reduce((acc, item) => acc + item.count, 0), [statusCounts]);
	const openCount = getCount(statusCounts, "open");
	const investigatingCount = getCount(statusCounts, "investigating");
	const resolvedCount = getCount(statusCounts, "resolved");

	const recentIncidents = useMemo(() => incidents.slice(0, 5), [incidents]);

	if (loading) {
		return <LoadingSpinner />;
	}

	return (
		<div style={{ padding: "1.2rem", display: "grid", gap: "1rem" }}>
			<section className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
				<div>
					<h2 style={{ margin: 0 }}>
						Welcome back {user?.username ?? "Analyst"} 👋
						<span className={`badge ${user?.role === "admin" ? "badge-warning" : "badge-success"}`} style={{ marginLeft: "0.6rem" }}>
							{user?.role ?? "analyst"}
						</span>
					</h2>
					<p style={{ margin: "0.3rem 0 0", color: "var(--text-muted)" }}>{dateText}</p>
				</div>
			</section>

			<section
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
					gap: "0.9rem",
				}}
			>
				<div className="card" style={{ borderLeft: "5px solid #3b82f6" }}>
					<p style={{ margin: 0, color: "var(--text-muted)" }}>Total Incidents 📊</p>
					<h3 style={{ margin: "0.4rem 0 0", fontSize: "2rem" }}>{totalIncidents}</h3>
				</div>
				<div className="card" style={{ borderLeft: "5px solid #ef4444" }}>
					<p style={{ margin: 0, color: "var(--text-muted)" }}>Open 🚨</p>
					<h3 style={{ margin: "0.4rem 0 0", fontSize: "2rem" }}>{openCount}</h3>
				</div>
				<div className="card" style={{ borderLeft: "5px solid #f59e0b" }}>
					<p style={{ margin: 0, color: "var(--text-muted)" }}>Investigating 🔎</p>
					<h3 style={{ margin: "0.4rem 0 0", fontSize: "2rem" }}>{investigatingCount}</h3>
				</div>
				<div className="card" style={{ borderLeft: "5px solid #10b981" }}>
					<p style={{ margin: 0, color: "var(--text-muted)" }}>Resolved ✅</p>
					<h3 style={{ margin: "0.4rem 0 0", fontSize: "2rem" }}>{resolvedCount}</h3>
				</div>
			</section>

			{isAnalyst && (
				<section className="card" style={{ display: "grid", gap: "0.85rem" }}>
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.8rem" }}>
						<h3 style={{ margin: 0 }}>Assigned to Me</h3>
						<span className="badge badge-success">{assignedIncidents.length}</span>
					</div>

					<div style={{ overflowX: "auto" }}>
						<table>
							<thead>
								<tr>
									<th>Title</th>
									<th>Type</th>
									<th>Severity</th>
									<th>Status</th>
									<th>Date</th>
								</tr>
							</thead>
							<tbody>
								{assignedIncidents.length === 0 ? (
									<tr>
										<td colSpan={5} style={{ color: "var(--text-muted)", textAlign: "center" }}>
											No incidents assigned to you yet.
										</td>
									</tr>
								) : (
									assignedIncidents.map((incident) => (
										<tr
											key={incident.id}
											onClick={() => navigate(`/incidents/${incident.id}`)}
											style={{ cursor: "pointer" }}
											title="Open incident details"
										>
											<td>{incident.title}</td>
											<td>{incident.incident_type}</td>
											<td>
												<SeverityBadge severity={incident.severity} />
											</td>
											<td>
												<StatusBadge status={incident.status} />
											</td>
											<td>{new Date(incident.created_at).toLocaleDateString()}</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</section>
			)}

			<section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
				<div className="card" style={{ minHeight: "320px" }}>
					<h3 style={{ marginTop: 0 }}>Incidents by Type</h3>
					<div style={{ width: "100%", height: "260px" }}>
						<ResponsiveContainer>
							<BarChart data={typeCounts}>
								<XAxis dataKey="key" stroke="#94a3b8" />
								<YAxis stroke="#94a3b8" />
								<Tooltip
									contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0" }}
								/>
								<Bar dataKey="count" fill="#06b6d4" radius={[6, 6, 0, 0]} />
							</BarChart>
						</ResponsiveContainer>
					</div>
				</div>

				<div className="card" style={{ minHeight: "320px" }}>
					<h3 style={{ marginTop: 0 }}>Incidents by Severity</h3>
					<div style={{ width: "100%", height: "260px" }}>
						<ResponsiveContainer>
							<PieChart>
								<Pie data={severityCounts} dataKey="count" nameKey="key" cx="50%" cy="50%" outerRadius={85} label>
									{severityCounts.map((item, index) => (
										<Cell key={`severity-${item.key}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
									))}
								</Pie>
								<Tooltip
									contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0" }}
								/>
								<Legend />
							</PieChart>
						</ResponsiveContainer>
					</div>
				</div>
			</section>

			<section className="card">
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.8rem" }}>
					<h3 style={{ margin: 0 }}>Recent Incidents</h3>
					<Link to="/incidents" style={{ color: "var(--accent)", fontWeight: 600 }}>
						View All
					</Link>
				</div>

				<div style={{ overflowX: "auto" }}>
					<table>
						<thead>
							<tr>
								<th>Title</th>
								<th>Type</th>
								<th>Severity</th>
								<th>Status</th>
								<th>Date</th>
							</tr>
						</thead>
						<tbody>
							{recentIncidents.length === 0 && (
								<tr>
									<td colSpan={5} style={{ color: "var(--text-muted)", textAlign: "center" }}>
										No incidents found.
									</td>
								</tr>
							)}
							{recentIncidents.map((incident) => (
								<tr
									key={incident.id}
									onClick={() => navigate(`/incidents/${incident.id}`)}
									style={{ cursor: "pointer" }}
									title="Open incident details"
								>
									<td>{incident.title}</td>
									<td>{incident.incident_type}</td>
									<td>
										<SeverityBadge severity={incident.severity} />
									</td>
									<td>
										<StatusBadge status={incident.status} />
									</td>
									<td>{new Date(incident.created_at).toLocaleDateString()}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>
		</div>
	);
}
