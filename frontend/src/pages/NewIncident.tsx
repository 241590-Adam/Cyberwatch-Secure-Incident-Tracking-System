import axios from "axios";
import { ChangeEvent, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import api, { incidentAPI } from "../api/axios";
import { Incident } from "../types";

type NewIncidentFormData = {
	title: string;
	incident_type: Incident["incident_type"];
	severity: Incident["severity"];
	description: string;
};

type IncidentApiError = {
	detail?: string;
	title?: string[];
	incident_type?: string[];
	severity?: string[];
	description?: string[];
};

function isAllowedEvidenceFile(file: File): boolean {
	const fileName = file.name.toLowerCase();
	return fileName.endsWith(".pdf") || fileName.endsWith(".jpg") || fileName.endsWith(".jpeg") || fileName.endsWith(".png");
}

export default function NewIncident() {
	const navigate = useNavigate();
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<NewIncidentFormData>({
		defaultValues: {
			incident_type: "phishing",
			severity: "low",
		},
	});

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0] ?? null;
		setSelectedFile(file);
	};

	const onSubmit = async (data: NewIncidentFormData) => {
		try {
			if (selectedFile && !isAllowedEvidenceFile(selectedFile)) {
				toast.error("Only PDF, JPG, and PNG files are allowed.");
				return;
			}

			const incident = await incidentAPI.create(data);

			if (selectedFile) {
				const formData = new FormData();
				formData.append("incident", String(incident.id));
				formData.append("file", selectedFile);

				try {
					await api.post("/evidence/", formData, {
						headers: { "Content-Type": "multipart/form-data" },
					});
					toast.success("Incident reported with evidence");
				} catch {
					toast.error("Failed to upload evidence.");
					setTimeout(() => navigate("/incidents"), 900);
					return;
				}
			} else {
				toast.success("Incident reported successfully");
			}

			setTimeout(() => navigate("/incidents"), 900);
		} catch (error: unknown) {
			if (axios.isAxiosError(error)) {
				const apiError = error.response?.data as IncidentApiError | undefined;

				if (apiError?.title?.[0]) {
					setError("title", { type: "server", message: apiError.title[0] });
				}
				if (apiError?.incident_type?.[0]) {
					setError("incident_type", { type: "server", message: apiError.incident_type[0] });
				}
				if (apiError?.severity?.[0]) {
					setError("severity", { type: "server", message: apiError.severity[0] });
				}
				if (apiError?.description?.[0]) {
					setError("description", { type: "server", message: apiError.description[0] });
				}

				if (apiError?.detail) {
					toast.error(apiError.detail);
					return;
				}
			}

			toast.error("Failed to submit report.");
		}
	};

	return (
		<>
			<div style={{ padding: "1.2rem", display: "grid", gap: "1rem" }}>
				<section className="card" style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
					<Link to="/incidents" style={{ color: "var(--accent)", fontWeight: 700 }}>
						←
					</Link>
					<h2 style={{ margin: 0 }}>Report New Incident</h2>
				</section>

				<section className="card" style={{ maxWidth: "760px" }}>
					<form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: "grid", gap: "0.9rem" }}>
						<div>
							<label htmlFor="title" style={{ display: "block", marginBottom: "0.35rem" }}>
								Title
							</label>
							<input
								id="title"
								type="text"
								maxLength={200}
								{...register("title", {
									required: "Title is required",
									minLength: { value: 5, message: "Title must be at least 5 characters" },
									maxLength: { value: 200, message: "Title must be at most 200 characters" },
								})}
							/>
							{errors.title && <p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.title.message}</p>}
						</div>

						<div>
							<label htmlFor="incident_type" style={{ display: "block", marginBottom: "0.35rem" }}>
								Incident Type
							</label>
							<select id="incident_type" {...register("incident_type", { required: "Incident type is required" })}>
								<option value="phishing">Phishing</option>
								<option value="malware">Malware</option>
								<option value="ddos">DDoS</option>
								<option value="unauthorized_access">Unauthorized Access</option>
								<option value="other">Other</option>
							</select>
							{errors.incident_type && (
								<p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.incident_type.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="severity" style={{ display: "block", marginBottom: "0.35rem" }}>
								Severity
							</label>
							<select id="severity" {...register("severity", { required: "Severity is required" })}>
								<option value="low">🟢 Low</option>
								<option value="medium">🟡 Medium</option>
								<option value="high">🟠 High</option>
								<option value="critical">🔴 Critical</option>
							</select>
							{errors.severity && (
								<p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.severity.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="description" style={{ display: "block", marginBottom: "0.35rem" }}>
								Description
							</label>
							<textarea
								id="description"
								rows={5}
								{...register("description", {
									required: "Description is required",
									minLength: { value: 20, message: "Description must be at least 20 characters" },
								})}
							/>
							{errors.description && (
								<p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.description.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="evidence" style={{ display: "block", marginBottom: "0.35rem" }}>
								Attach Evidence (Optional)
							</label>
							<input
								id="evidence"
								type="file"
								accept=".pdf,.jpg,.jpeg,.png"
								onChange={handleFileChange}
							/>
							<p style={{ margin: "0.35rem 0 0", color: "var(--text-muted)" }}>
								{selectedFile ? `Selected file: ${selectedFile.name}` : "No evidence selected."}
							</p>
						</div>

						<div style={{ display: "flex", gap: "0.7rem", marginTop: "0.2rem" }}>
							<button type="submit" disabled={isSubmitting}>
								{isSubmitting ? "Submitting..." : "Submit Report"}
							</button>
							<button
								type="button"
								onClick={() => navigate("/incidents")}
								style={{
									background: "transparent",
									border: "1px solid var(--border)",
									color: "var(--text)",
								}}
							>
								Cancel
							</button>
						</div>
					</form>
				</section>
			</div>

			<ToastContainer position="top-right" autoClose={2500} theme="dark" />
		</>
	);
}
