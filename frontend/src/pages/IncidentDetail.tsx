import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import api, { incidentAPI, userAPI } from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import SeverityBadge from "../components/SeverityBadge";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { Evidence, Incident, User } from "../types";

const STATUS_STEPS: Incident["status"][] = ["open", "investigating", "resolved", "closed"];

function isAllowedEvidenceFile(file: File): boolean {
	const fileName = file.name.toLowerCase();
	return fileName.endsWith(".pdf") || fileName.endsWith(".jpg") || fileName.endsWith(".jpeg") || fileName.endsWith(".png");
}

export default function IncidentDetail() {
	const { id } = useParams();
	const incidentId = Number(id);
	const { user } = useAuth();

	const [incident, setIncident] = useState<Incident | null>(null);
	const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
	const [analysts, setAnalysts] = useState<User[]>([]);
	const [loading, setLoading] = useState(true);
	const [uploading, setUploading] = useState(false);
	const [savingAdmin, setSavingAdmin] = useState(false);

	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [newStatus, setNewStatus] = useState<Incident["status"]>("open");
	const [assignedToId, setAssignedToId] = useState<string>("");

	const isAdmin = user?.role === "admin";

	useEffect(() => {
		if (!incidentId || Number.isNaN(incidentId)) {
			return;
		}

		const loadData = async () => {
			setLoading(true);
			try {
				const incidentData = await incidentAPI.getOne(incidentId);
				setIncident(incidentData);
				setNewStatus(incidentData.status);

				const evidenceResponse = await api.get<Evidence[]>("/evidence/", {
					params: { incident: incidentId },
				});
				setEvidenceList(evidenceResponse.data);

				if (isAdmin) {
					const users = await userAPI.getAll();
					const onlyAnalysts = users.filter((item) => item.role === "analyst");
					setAnalysts(onlyAnalysts);

					const assignedAnalyst = onlyAnalysts.find((item) => item.id === incidentData.assigned_to?.id);
					setAssignedToId(assignedAnalyst ? String(assignedAnalyst.id) : "");
				}
			} catch {
				toast.error("Failed to load incident details.");
			} finally {
				setLoading(false);
			}
		};

		void loadData();
	}, [incidentId, isAdmin]);

	const currentStepIndex = useMemo(() => {
		if (!incident) {
			return 0;
		}
		const index = STATUS_STEPS.indexOf(incident.status);
		return index >= 0 ? index : 0;
	}, [incident]);

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0] ?? null;
		setSelectedFile(file);
	};

	const handleUploadEvidence = async () => {
		if (!selectedFile || !incident) {
			toast.error("Please select a file first.");
			return;
		}

		if (!isAllowedEvidenceFile(selectedFile)) {
			toast.error("Only PDF, JPG, and PNG files are allowed.");
			return;
		}

		try {
			setUploading(true);
			const formData = new FormData();
			formData.append("incident", String(incident.id));
			formData.append("file", selectedFile);

			const response = await api.post<Evidence>("/evidence/", formData, {
				headers: { "Content-Type": "multipart/form-data" },
			});
			setEvidenceList((prev) => [response.data, ...prev]);
			setSelectedFile(null);
			toast.success("Evidence uploaded successfully.");
		} catch {
			toast.error("Failed to upload evidence.");
		} finally {
			setUploading(false);
		}
	};

	const handleAdminSave = async () => {
		if (!incident) {
			return;
		}

		try {
			setSavingAdmin(true);
			const payload: {
				status: Incident["status"];
				assigned_to_id?: number | null;
			} = {
				status: newStatus,
			};

			if (assignedToId === "") {
				payload.assigned_to_id = null;
			} else {
				payload.assigned_to_id = Number(assignedToId);
			}

			const updated = await incidentAPI.update(incident.id, payload);
			setIncident(updated);
			toast.success("Incident updated successfully.");
		} catch {
			toast.error("Failed to update incident.");
		} finally {
			setSavingAdmin(false);
		}
	};

	if (loading) {
		return <LoadingSpinner />;
	}

	if (!incident) {
		return (
			<div style={{ padding: "1.2rem" }}>
				<p style={{ color: "var(--danger)" }}>Incident not found.</p>
				<Link to="/incidents" style={{ color: "var(--accent)" }}>
					Back to incidents
				</Link>
			</div>
		);
	}

	return (
		<>
			<div style={{ padding: "1.2rem", display: "grid", gap: "1rem" }}>
				<section className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.8rem" }}>
					<div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
						<h2 style={{ margin: 0 }}>{incident.title}</h2>
						<SeverityBadge severity={incident.severity} />
						<StatusBadge status={incident.status} />
					</div>
					<Link to="/incidents" style={{ color: "var(--accent)", fontWeight: 600 }}>
						← Back
					</Link>
				</section>

				<section className="card" style={{ display: "grid", gap: "0.5rem" }}>
					<h3 style={{ marginTop: 0 }}>Incident Information</h3>
					<p style={{ margin: 0 }}>
						<strong>Type:</strong> {incident.incident_type}
					</p>
					<p style={{ margin: 0 }}>
						<strong>Severity:</strong> {incident.severity}
					</p>
					<p style={{ margin: 0 }}>
						<strong>Status:</strong> {incident.status}
					</p>
					<p style={{ margin: 0 }}>
						<strong>Reported By:</strong> {incident.reported_by}
					</p>
					<p style={{ margin: 0 }}>
						<strong>Assigned To:</strong> {incident.assigned_to ? incident.assigned_to.username : "Unassigned"}
					</p>
					<p style={{ margin: 0 }}>
						<strong>Created:</strong> {new Date(incident.created_at).toLocaleString()}
					</p>
					<p style={{ margin: 0 }}>
						<strong>Updated:</strong> {new Date(incident.updated_at).toLocaleString()}
					</p>
					<div>
						<strong>Description:</strong>
						<p style={{ margin: "0.3rem 0 0", color: "var(--text-muted)" }}>{incident.description}</p>
					</div>
				</section>

				<section className="card">
					<h3 style={{ marginTop: 0 }}>Status Timeline</h3>
					<div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(100px, 1fr))", gap: "0.6rem" }}>
						{STATUS_STEPS.map((step, index) => {
							const isCurrent = index === currentStepIndex;
							const isPast = index < currentStepIndex;

							return (
								<div
									key={step}
									style={{
										border: "1px solid var(--border)",
										borderRadius: "10px",
										padding: "0.6rem",
										textAlign: "center",
										background: isCurrent ? "rgba(6, 182, 212, 0.18)" : "transparent",
										color: isCurrent ? "var(--accent)" : isPast ? "var(--text-muted)" : "var(--text)",
									}}
								>
									{step}
								</div>
							);
						})}
					</div>
				</section>

				<section className="card" style={{ display: "grid", gap: "0.8rem" }}>
					<h3 style={{ marginTop: 0 }}>Evidence</h3>

					{evidenceList.length === 0 ? (
						<p style={{ margin: 0, color: "var(--text-muted)" }}>No evidence uploaded yet.</p>
					) : (
						<ul style={{ margin: 0, paddingLeft: "1rem", display: "grid", gap: "0.35rem" }}>
							{evidenceList.map((item) => (
								<li key={item.id}>
									<a href={item.file} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>
										Download File #{item.id}
									</a>
								</li>
							))}
						</ul>
					)}

					<div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap", alignItems: "center" }}>
						<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} style={{ maxWidth: "360px" }} />
						<button type="button" onClick={() => void handleUploadEvidence()} disabled={uploading}>
							{uploading ? "Uploading..." : "Upload"}
						</button>
					</div>
				</section>

				{isAdmin && (
					<section className="card" style={{ display: "grid", gap: "0.8rem", maxWidth: "700px" }}>
						<h3 style={{ marginTop: 0 }}>Admin Controls</h3>

						<div>
							<label htmlFor="status" style={{ display: "block", marginBottom: "0.35rem" }}>
								Change Status
							</label>
							<select
								id="status"
								value={newStatus}
								onChange={(event) => setNewStatus(event.target.value as Incident["status"])}
							>
								<option value="open">Open</option>
								<option value="investigating">Investigating</option>
								<option value="resolved">Resolved</option>
								<option value="closed">Closed</option>
							</select>
						</div>

						<div>
							<label htmlFor="assign" style={{ display: "block", marginBottom: "0.35rem" }}>
								Assign To
							</label>
							<select id="assign" value={assignedToId} onChange={(event) => setAssignedToId(event.target.value)}>
								<option value="">Unassigned</option>
								{analysts.map((analyst) => (
									<option key={analyst.id} value={analyst.id}>
										{analyst.username}
									</option>
								))}
							</select>
						</div>

						<button type="button" onClick={() => void handleAdminSave()} disabled={savingAdmin}>
							{savingAdmin ? "Saving..." : "Save Changes"}
						</button>
					</section>
				)}
			</div>

			<ToastContainer position="top-right" autoClose={2500} theme="dark" />
		</>
	);
}
