type Severity = "low" | "medium" | "high" | "critical";

type SeverityBadgeProps = {
	severity: Severity;
};

const severityClassMap: Record<Severity, string> = {
	low: "badge-success",
	medium: "badge-warning",
	high: "badge-orange",
	critical: "badge-danger",
};

export default function SeverityBadge({ severity }: SeverityBadgeProps) {
	return <span className={`badge ${severityClassMap[severity]}`}>{severity}</span>;
}
