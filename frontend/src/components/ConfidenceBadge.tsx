import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";

interface ConfidenceBadgeProps {
	level: "high" | "medium" | "low" | "none";
}

export function ConfidenceBadge({ level }: ConfidenceBadgeProps) {
	if (level === "high") {
		return (
			<div className="flex items-center gap-1.5 rounded-md bg-green-50 px-2.5 py-1 text-green-700">
				<CheckCircle className="h-3.5 w-3.5" />
				<span className="text-xs font-medium">High Confidence</span>
			</div>
		);
	}

	if (level === "medium") {
		return (
			<div className="flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-amber-700">
				<AlertTriangle className="h-3.5 w-3.5" />
				<span className="text-xs font-medium">
					Medium Confidence - Please Verify
				</span>
			</div>
		);
	}

	if (level === "low") {
		return (
			<div className="flex items-center gap-1.5 rounded-md bg-red-50 px-2.5 py-1 text-red-700">
				<XCircle className="h-3.5 w-3.5" />
				<span className="text-xs font-medium">Low Confidence</span>
			</div>
		);
	}

	return null;
}

