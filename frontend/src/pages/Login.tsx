import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../context/AuthContext";

type LoginFormData = {
	email: string;
	password: string;
};

export default function Login() {
	const { login } = useAuth();
	const [showPassword, setShowPassword] = useState(false);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormData>();

	const onSubmit = async (data: LoginFormData) => {
		try {
			await login(data);
		} catch {
			toast.error("Invalid email or password");
		}
	};

	return (
		<>
			<div
				style={{
					minHeight: "100vh",
					display: "grid",
					placeItems: "center",
					padding: "1rem",
					background: "var(--bg-primary)",
				}}
			>
				<div className="card" style={{ width: "100%", maxWidth: "460px", padding: "1.4rem" }}>
					<div style={{ textAlign: "center", marginBottom: "1rem" }}>
						<div style={{ fontSize: "2.4rem", color: "var(--accent)", lineHeight: 1 }}>🛡️</div>
						<h1 style={{ margin: "0.3rem 0 0", color: "var(--accent)", fontSize: "2rem" }}>CyberWatch</h1>
						<p style={{ margin: "0.3rem 0 0", color: "var(--text-muted)" }}>Security Incident Management</p>
					</div>

					<form onSubmit={handleSubmit(onSubmit)} noValidate>
						<div style={{ marginBottom: "0.9rem" }}>
							<label htmlFor="email" style={{ display: "block", marginBottom: "0.35rem" }}>
								📧 Email
							</label>
							<input
								id="email"
								type="email"
								placeholder="analyst@cyberwatch.com"
								{...register("email", {
									required: "Email is required",
									pattern: {
										value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
										message: "Enter a valid email address",
									},
								})}
							/>
							{errors.email && <p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.email.message}</p>}
						</div>

						<div style={{ marginBottom: "0.9rem" }}>
							<label htmlFor="password" style={{ display: "block", marginBottom: "0.35rem" }}>
								🔒 Password
							</label>
							<div style={{ display: "flex", gap: "0.5rem" }}>
								<input
									id="password"
									type={showPassword ? "text" : "password"}
									placeholder="Enter your password"
									{...register("password", { required: "Password is required" })}
								/>
								<button
									type="button"
									onClick={() => setShowPassword((prev) => !prev)}
									style={{ whiteSpace: "nowrap", paddingInline: "0.8rem" }}
								>
									{showPassword ? "Hide" : "Show"}
								</button>
							</div>
							{errors.password && (
								<p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.password.message}</p>
							)}
						</div>

						<button type="submit" disabled={isSubmitting} style={{ width: "100%", marginTop: "0.2rem" }}>
							{isSubmitting ? "Signing In..." : "Sign In"}
						</button>

						{isSubmitting && <LoadingSpinner />}
					</form>

					<p style={{ margin: "1rem 0 0", textAlign: "center", color: "var(--text-muted)" }}>
						New to CyberWatch?{" "}
						<Link to="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>
							Create an account
						</Link>
					</p>
				</div>
			</div>

			<ToastContainer position="top-right" autoClose={2500} theme="dark" />
		</>
	);
}
