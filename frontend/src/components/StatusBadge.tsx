type Status = "open" | "investigating" | "resolved" | "closed";

type StatusBadgeProps = {
	status: Status;
};

const statusClassMap: Record<Status, string> = {
	open: "badge-danger",
	investigating: "badge-warning",
	resolved: "badge-success",
	closed: "badge-muted",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
	return <span className={`badge ${statusClassMap[status]}`}>{status}</span>;
}
