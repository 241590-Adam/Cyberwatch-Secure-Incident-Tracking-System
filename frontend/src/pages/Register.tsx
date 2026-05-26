import axios from "axios";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../context/AuthContext";

type RegisterFormData = {
	username: string;
	email: string;
	password: string;
	password_confirm: string;
	role: "analyst" | "admin";
};

type ApiErrorShape = {
	detail?: string;
	email?: string[];
	username?: string[];
	password?: string[];
	password_confirm?: string[];
	role?: string[];
};

function getApiErrorMessage(error: unknown): string {
	if (axios.isAxiosError(error)) {
		const data = error.response?.data as ApiErrorShape | undefined;

		if (data?.detail) {
			return data.detail;
		}
		if (data?.email?.[0]) {
			return data.email[0];
		}
		if (data?.username?.[0]) {
			return data.username[0];
		}
		if (data?.password?.[0]) {
			return data.password[0];
		}
		if (data?.password_confirm?.[0]) {
			return data.password_confirm[0];
		}
		if (data?.role?.[0]) {
			return data.role[0];
		}
	}

	if (error instanceof Error) {
		return error.message;
	}

	return "Registration failed. Please try again.";
}

export default function Register() {
	const { register: registerUser } = useAuth();
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);

	const {
		register,
		handleSubmit,
		watch,
		formState: { errors, isSubmitting },
	} = useForm<RegisterFormData>({
		defaultValues: {
			role: "analyst",
		},
	});

	const onSubmit = async (data: RegisterFormData) => {
		try {
			await registerUser(data);
			toast.success("Account created successfully.");
		} catch (error: unknown) {
			toast.error(getApiErrorMessage(error));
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
				<div className="card" style={{ width: "100%", maxWidth: "500px", padding: "1.4rem" }}>
					<div style={{ textAlign: "center", marginBottom: "1rem" }}>
						<div style={{ fontSize: "2.4rem", color: "var(--accent)", lineHeight: 1 }}>🛡️</div>
						<h1 style={{ margin: "0.3rem 0 0", color: "var(--accent)", fontSize: "1.9rem" }}>Create Account</h1>
					</div>

					<form onSubmit={handleSubmit(onSubmit)} noValidate>
						<div style={{ marginBottom: "0.8rem" }}>
							<label htmlFor="username" style={{ display: "block", marginBottom: "0.35rem" }}>
								Username
							</label>
							<input id="username" type="text" {...register("username", { required: "Username is required" })} />
							{errors.username && (
								<p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.username.message}</p>
							)}
						</div>

						<div style={{ marginBottom: "0.8rem" }}>
							<label htmlFor="email" style={{ display: "block", marginBottom: "0.35rem" }}>
								Email
							</label>
							<input
								id="email"
								type="email"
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

						<div style={{ marginBottom: "0.8rem" }}>
							<label htmlFor="password" style={{ display: "block", marginBottom: "0.35rem" }}>
								Password
							</label>
							<div style={{ display: "flex", gap: "0.5rem" }}>
								<input
									id="password"
									type={showPassword ? "text" : "password"}
									{...register("password", {
										required: "Password is required",
										minLength: {
											value: 8,
											message: "Password must be at least 8 characters",
										},
									})}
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

						<div style={{ marginBottom: "0.8rem" }}>
							<label htmlFor="password_confirm" style={{ display: "block", marginBottom: "0.35rem" }}>
								Confirm Password
							</label>
							<div style={{ display: "flex", gap: "0.5rem" }}>
								<input
									id="password_confirm"
									type={showConfirmPassword ? "text" : "password"}
									{...register("password_confirm", {
										required: "Confirm password is required",
										validate: (value: string) => value === watch("password") || "Passwords must match",
									})}
								/>
								<button
									type="button"
									onClick={() => setShowConfirmPassword((prev) => !prev)}
									style={{ whiteSpace: "nowrap", paddingInline: "0.8rem" }}
								>
									{showConfirmPassword ? "Hide" : "Show"}
								</button>
							</div>
							{errors.password_confirm && (
								<p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.password_confirm.message}</p>
							)}
						</div>

						<div style={{ marginBottom: "0.8rem" }}>
							<label htmlFor="role" style={{ display: "block", marginBottom: "0.35rem" }}>
								Role
							</label>
							<select id="role" {...register("role", { required: "Role is required" })}>
								<option value="analyst">Analyst</option>
								<option value="admin">Admin</option>
							</select>
							{errors.role && <p style={{ color: "var(--danger)", margin: "0.35rem 0 0" }}>{errors.role.message}</p>}
						</div>

						<button type="submit" disabled={isSubmitting} style={{ width: "100%" }}>
							{isSubmitting ? "Creating Account..." : "Create Account"}
						</button>

						{isSubmitting && <LoadingSpinner />}
					</form>

					<p style={{ margin: "1rem 0 0", textAlign: "center", color: "var(--text-muted)" }}>
						Already have an account?{" "}
						<Link to="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
							Sign in
						</Link>
					</p>
				</div>
			</div>

			<ToastContainer position="top-right" autoClose={2500} theme="dark" />
		</>
	);
}
