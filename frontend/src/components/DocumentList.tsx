import { FileText, Loader2, Plus, Trash2 } from "lucide-react";
import { useCallback, useRef } from "react";
import type { Document } from "../types";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";

interface DocumentListProps {
      documents: Document[];
      selectedDocumentId: string | null;
      uploading: boolean;
      onSelect: (documentId: string) => void;
      onUpload: (file: File) => void;
      onDelete?: (documentId: string) => void;
}

export function DocumentList({
      documents,
      selectedDocumentId,
      uploading,
      onSelect,
      onUpload,
      onDelete,
}: DocumentListProps) {
      const fileInputRef = useRef<HTMLInputElement>(null);

      const handleFileChange = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => {
                  const file = e.target.files?.[0];
                  if (file) {
                        onUpload(file);
                  }
                  if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                  }
            },
            [onUpload]
      );

      const handleUploadClick = useCallback(() => {
            fileInputRef.current?.click();
      }, []);

      return (
            <div className="flex h-full flex-col bg-neutral-50">
                  <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                              Documents ({documents.length})
                        </span>
                        <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={handleUploadClick}
                              disabled={uploading}
                              title="Upload document"
                        >
                              {uploading ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                    <Plus className="h-3.5 w-3.5" />
                              )}
                        </Button>
                  </div>

                  <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleFileChange}
                  />

                  <ScrollArea className="flex-1">
                        {documents.length === 0 ? (
                              <div className="flex h-full items-center justify-center px-4 py-6 text-center">
                                    <div>
                                          <FileText className="mx-auto mb-2 h-6 w-6 text-neutral-300" />
                                          <p className="text-xs text-neutral-400">
                                                No documents yet
                                          </p>
                                          <p className="mt-1 text-xs text-neutral-400">
                                                Click + to upload
                                          </p>
                                    </div>
                              </div>
                        ) : (
                              <div className="space-y-1 p-2">
                                    {documents.map((doc) => (
                                          <div
                                                key={doc.id}
                                                className={`group flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 transition-colors ${
                                                      selectedDocumentId ===
                                                      doc.id
                                                            ? "bg-white shadow-sm ring-1 ring-neutral-200"
                                                            : "hover:bg-neutral-100"
                                                }`}
                                          >
                                                <button
                                                      type="button"
                                                      onClick={() =>
                                                            onSelect(doc.id)
                                                      }
                                                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                                >
                                                      <FileText
                                                            className={`h-3.5 w-3.5 flex-shrink-0 ${
                                                                  selectedDocumentId ===
                                                                  doc.id
                                                                        ? "text-neutral-700"
                                                                        : "text-neutral-400"
                                                            }`}
                                                      />
                                                      <div className="min-w-0 flex-1">
                                                            <p
                                                                  className={`truncate text-xs font-medium ${
                                                                        selectedDocumentId ===
                                                                        doc.id
                                                                              ? "text-neutral-900"
                                                                              : "text-neutral-700"
                                                                  }`}
                                                                  title={
                                                                        doc.filename
                                                                  }
                                                            >
                                                                  {doc.filename}
                                                            </p>
                                                      </div>
                                                      <span className="flex-shrink-0 text-xs text-neutral-400">
                                                            {doc.page_count}p
                                                      </span>
                                                </button>
                                                {onDelete && (
                                                      <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  onDelete(
                                                                        doc.id
                                                                  );
                                                            }}
                                                            className="flex-shrink-0 rounded p-1 text-neutral-400 opacity-0 transition-opacity hover:bg-neutral-200 hover:text-neutral-600 group-hover:opacity-100"
                                                            title="Delete document"
                                                      >
                                                            <Trash2 className="h-3 w-3" />
                                                      </button>
                                                )}
                                          </div>
                                    ))}
                              </div>
                        )}
                  </ScrollArea>
            </div>
      );
}
