import { Badge } from "@/components/ui/Badge";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const map: Record<string, { variant: "success" | "warning" | "error" | "info" | "default"; label: string }> = {
    ACTIVE: { variant: "success", label: "Active" },
    CLOSED: { variant: "default", label: "Closed" },
    DRAFT: { variant: "warning", label: "Draft" },
    POSTED: { variant: "success", label: "Posted" },
    PENDING: { variant: "warning", label: "Pending" },
    RECEIVED: { variant: "success", label: "Received" },
    "In Progress": { variant: "info", label: "In Progress" },
    "Ready for review": { variant: "success", label: "Ready for review" },
    "Needs attention": { variant: "error", label: "Needs attention" },
  };

  const config = map[status] ?? { variant: "default" as const, label: status };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
