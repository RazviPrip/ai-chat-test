import { ExternalLink, FileText } from "lucide-react";
import type { Citation } from "../types";

interface CitationListProps {
	citations: Citation[];
	onCitationClick: (documentId: string, pageNumber: number) => void;
}

export function CitationList({
	citations,
	onCitationClick,
}: CitationListProps) {
	if (citations.length === 0) return null;

	return (
		<div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
			<div className="mb-2 flex items-center gap-1.5">
				<FileText className="h-3.5 w-3.5 text-neutral-500" />
				<span className="text-xs font-semibold text-neutral-600">
					Sources ({citations.length})
				</span>
			</div>

			<div className="space-y-1.5">
				{citations.map((citation, idx) => (
					<button
						key={idx}
						type="button"
						onClick={() =>
							onCitationClick(
								citation.document_id,
								citation.page_number
							)
						}
						className="group flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors hover:bg-neutral-100"
					>
						<span className="flex-1 text-xs text-neutral-700">
							{citation.document_name}, p.{citation.page_number}
						</span>
						<ExternalLink className="h-3 w-3 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100" />
					</button>
				))}
			</div>
		</div>
	);
}

