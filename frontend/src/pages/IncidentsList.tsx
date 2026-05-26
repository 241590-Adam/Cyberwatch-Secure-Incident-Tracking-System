import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { incidentAPI } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import SeverityBadge from "../components/SeverityBadge";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { Incident } from "../types";

type StatusFilter = "all" | "open" | "investigating" | "resolved" | "closed";
type SeverityFilter = "all" | "low" | "medium" | "high" | "critical";

export default function IncidentsList() {
	const navigate = useNavigate();
	const { user } = useAuth();

	const [incidents, setIncidents] = useState<Incident[]>([]);
	const [loading, setLoading] = useState(true);
	const [status, setStatus] = useState<StatusFilter>("all");
	const [severity, setSeverity] = useState<SeverityFilter>("all");
	const [search, setSearch] = useState("");
	const [assignedOnly, setAssignedOnly] = useState(false);
	const [deletingId, setDeletingId] = useState<number | null>(null);

	const loadIncidents = async () => {
		setLoading(true);
		try {
			const params: { status?: string; severity?: string; assigned_to?: string } = {
				status: status === "all" ? undefined : status,
				severity: severity === "all" ? undefined : severity,
			};

			if (assignedOnly) {
				params.assigned_to = "me";
			}

			const data = await incidentAPI.getAll({
				...params,
			});
			setIncidents(data);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadIncidents();
	}, [status, severity, assignedOnly]);

	const filteredIncidents = useMemo(() => {
		const query = search.trim().toLowerCase();
		if (!query) {
			return incidents;
		}
		return incidents.filter((incident) => incident.title.toLowerCase().includes(query));
	}, [incidents, search]);

	const handleDelete = async (incidentId: number) => {
		const confirmed = window.confirm("Are you sure you want to delete this incident?");
		if (!confirmed) {
			return;
		}

		try {
			setDeletingId(incidentId);
			await incidentAPI.delete(incidentId);
			setIncidents((prev) => prev.filter((item) => item.id !== incidentId));
			toast.success("Incident deleted successfully.");
		} catch {
			toast.error("Failed to delete incident.");
		} finally {
			setDeletingId(null);
		}
	};

	if (loading) {
		return <LoadingSpinner />;
	}

	return (
		<>
			<div style={{ padding: "1.2rem", display: "grid", gap: "1rem" }}>
				<section className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
					<div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
						<h2 style={{ margin: 0 }}>Incidents</h2>
						<span className="badge badge-warning">{filteredIncidents.length}</span>
					</div>
					<Link to="/incidents/new">
						<button type="button">Report New Incident</button>
					</Link>
				</section>

				<section className="card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: "0.75rem" }}>
					<select value={status} onChange={(event) => setStatus(event.target.value as StatusFilter)}>
						<option value="all">All Status</option>
						<option value="open">Open</option>
						<option value="investigating">Investigating</option>
						<option value="resolved">Resolved</option>
						<option value="closed">Closed</option>
					</select>

					<select value={severity} onChange={(event) => setSeverity(event.target.value as SeverityFilter)}>
						<option value="all">All Severity</option>
						<option value="low">Low</option>
						<option value="medium">Medium</option>
						<option value="high">High</option>
						<option value="critical">Critical</option>
					</select>

					<input
						type="text"
						placeholder="Search by title..."
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</section>

				<section className="card" style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
					<button
						type="button"
						onClick={() => setAssignedOnly((prev) => !prev)}
						style={{
							background: assignedOnly ? "var(--accent)" : "transparent",
							border: `1px solid ${assignedOnly ? "var(--accent)" : "var(--border)"}`,
							color: assignedOnly ? "#0f172a" : "var(--text)",
						}}
					>
						{assignedOnly ? "Assigned to Me • ON" : "Assigned to Me"}
					</button>
				</section>

				<section className="card" style={{ overflowX: "auto" }}>
					<table>
						<thead>
							<tr>
								<th>#</th>
								<th>Title</th>
								<th>Type</th>
								<th>Severity</th>
								<th>Status</th>
								<th>Assigned To</th>
								<th>Reported By</th>
								<th>Date</th>
								<th>Actions</th>
							</tr>
						</thead>
						<tbody>
							{filteredIncidents.length === 0 && (
								<tr>
									<td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)" }}>
										No incidents found
									</td>
								</tr>
							)}

							{filteredIncidents.map((incident, index) => (
								<tr key={incident.id}>
									<td>{index + 1}</td>
									<td>{incident.title}</td>
									<td>{incident.incident_type}</td>
									<td>
										<SeverityBadge severity={incident.severity} />
									</td>
									<td>
										<StatusBadge status={incident.status} />
									</td>
									<td>
										{incident.assigned_to ? (
											incident.assigned_to.username
										) : (
											<span style={{ color: "gray" }}>Unassigned</span>
										)}
									</td>
									<td>{incident.reported_by}</td>
									<td>{new Date(incident.created_at).toLocaleDateString()}</td>
									<td>
										<div style={{ display: "flex", gap: "0.45rem" }}>
											<button type="button" onClick={() => navigate(`/incidents/${incident.id}`)}>
												View
											</button>
											{user?.role === "admin" && (
												<button
													type="button"
													onClick={() => void handleDelete(incident.id)}
													disabled={deletingId === incident.id}
													style={{ background: "var(--danger)", color: "#fff" }}
												>
													{deletingId === incident.id ? "Deleting..." : "Delete"}
												</button>
											)}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</section>
			</div>

			<ToastContainer position="top-right" autoClose={2500} theme="dark" />
		</>
	);
}
