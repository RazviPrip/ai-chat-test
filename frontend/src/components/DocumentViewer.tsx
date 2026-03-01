import { ChevronLeft, ChevronRight, FileText, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Document as PDFDocument, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { getDocumentUrl } from "../lib/api";
import type { Document } from "../types";
import { Button } from "./ui/button";
import { DocumentList } from "./DocumentList";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
).toString();

const MIN_WIDTH = 280;
const MAX_WIDTH = 700;
const DEFAULT_WIDTH = 400;

interface DocumentViewerProps {
      documents: Document[];
      selectedDocument: Document | null;
      selectedDocumentId: string | null;
      uploading: boolean;
      onSelectDocument: (documentId: string) => void;
      onUpload: (file: File) => void;
      onDelete?: (documentId: string) => void;
      targetPage?: number | null;
      width?: number;
      onWidthChange?: (width: number) => void;
      isSwapped?: boolean;
}

export function DocumentViewer({
      documents,
      selectedDocument,
      selectedDocumentId,
      uploading,
      onSelectDocument,
      onUpload,
      onDelete,
      targetPage,
      width: controlledWidth,
      onWidthChange,
      isSwapped = false,
}: DocumentViewerProps) {
      const [numPages, setNumPages] = useState<number>(0);
      const [currentPage, setCurrentPage] = useState(1);
      const [pdfLoading, setPdfLoading] = useState(true);
      const [pdfError, setPdfError] = useState<string | null>(null);
      const [internalWidth, setInternalWidth] = useState(DEFAULT_WIDTH);
      const [dragging, setDragging] = useState(false);
      const containerRef = useRef<HTMLDivElement>(null);

      // Use controlled width if provided, otherwise use internal state
      const width = controlledWidth ?? internalWidth;
      const setWidth = onWidthChange ?? setInternalWidth;

      const handleMouseDown = useCallback(
            (e: React.MouseEvent) => {
                  e.preventDefault();
                  setDragging(true);

                  const startX = e.clientX;
                  const startWidth = width;

                  const handleMouseMove = (moveEvent: MouseEvent) => {
                        // When swapped, dragging right should increase width (opposite of default)
                        const delta = isSwapped
                              ? moveEvent.clientX - startX
                              : startX - moveEvent.clientX;
                        const newWidth = Math.min(
                              MAX_WIDTH,
                              Math.max(MIN_WIDTH, startWidth + delta)
                        );
                        setWidth(newWidth);
                  };

                  const handleMouseUp = () => {
                        setDragging(false);
                        window.removeEventListener(
                              "mousemove",
                              handleMouseMove
                        );
                        window.removeEventListener("mouseup", handleMouseUp);
                  };

                  window.addEventListener("mousemove", handleMouseMove);
                  window.addEventListener("mouseup", handleMouseUp);
            },
            [width, isSwapped, setWidth]
      );

      const pdfPageWidth = width - 48; // account for px-4 padding on each side

      // Reset to page 1 when document changes
      useEffect(() => {
            setCurrentPage(1);
            setPdfLoading(true);
            setPdfError(null);
      }, [selectedDocument?.id]);

      // Jump to target page when citation is clicked
      useEffect(() => {
            if (targetPage && targetPage > 0 && targetPage <= numPages) {
                  setCurrentPage(targetPage);
            }
      }, [targetPage, numPages]);

      const pdfUrl = selectedDocument
            ? getDocumentUrl(selectedDocument.id)
            : null;

      return (
            <div
                  ref={containerRef}
                  style={{ width }}
                  className={`relative flex h-full flex-shrink-0 flex-col ${
                        isSwapped ? "border-r" : "border-l"
                  } border-neutral-200`}
            >
                  {/* Resize handle - on left when not swapped, on right when swapped */}
                  <div
                        className={`absolute top-0 ${
                              isSwapped ? "right-0" : "left-0"
                        } z-10 h-full w-1.5 cursor-col-resize transition-colors hover:bg-neutral-300 ${
                              dragging ? "bg-neutral-400" : ""
                        }`}
                        onMouseDown={handleMouseDown}
                  />

                  {/* PDF Viewer */}
                  {!selectedDocument ? (
                        <div className="flex flex-1 flex-col items-center justify-center bg-neutral-50">
                              <p className="text-sm text-neutral-400">
                                    {documents.length === 0
                                          ? "No documents uploaded"
                                          : "Select a document to view"}
                              </p>
                        </div>
                  ) : (
                        <div className="flex flex-1 flex-col overflow-hidden bg-white">
                              {/* Header */}
                              <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
                                    <div className="min-w-0">
                                          <p className="truncate text-sm font-medium text-neutral-800">
                                                {selectedDocument.filename}
                                          </p>
                                          <p className="text-xs text-neutral-400">
                                                {selectedDocument.page_count}{" "}
                                                page
                                                {selectedDocument.page_count !==
                                                1
                                                      ? "s"
                                                      : ""}
                                          </p>
                                    </div>
                              </div>

                              {/* PDF content */}
                              <div className="flex-1 overflow-y-auto p-4">
                                    {pdfError && (
                                          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                                {pdfError}
                                          </div>
                                    )}

                                    <PDFDocument
                                          file={pdfUrl}
                                          onLoadSuccess={({
                                                numPages: pages,
                                          }) => {
                                                setNumPages(pages);
                                                setPdfLoading(false);
                                                setPdfError(null);
                                          }}
                                          onLoadError={(error) => {
                                                setPdfError(
                                                      `Failed to load PDF: ${error.message}`
                                                );
                                                setPdfLoading(false);
                                          }}
                                          loading={
                                                <div className="flex items-center justify-center py-12">
                                                      <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
                                                </div>
                                          }
                                    >
                                          {!pdfLoading && !pdfError && (
                                                <Page
                                                      pageNumber={currentPage}
                                                      width={pdfPageWidth}
                                                      loading={
                                                            <div className="flex items-center justify-center py-12">
                                                                  <Loader2 className="h-5 w-5 animate-spin text-neutral-300" />
                                                            </div>
                                                      }
                                                />
                                          )}
                                    </PDFDocument>
                              </div>

                              {/* Page navigation */}
                              {numPages > 0 && (
                                    <div className="flex items-center justify-center gap-3 border-t border-neutral-100 px-4 py-2.5">
                                          <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                disabled={currentPage <= 1}
                                                onClick={() =>
                                                      setCurrentPage((p) =>
                                                            Math.max(1, p - 1)
                                                      )
                                                }
                                          >
                                                <ChevronLeft className="h-4 w-4" />
                                          </Button>
                                          <span className="text-xs text-neutral-500">
                                                Page {currentPage} of {numPages}
                                          </span>
                                          <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                disabled={
                                                      currentPage >= numPages
                                                }
                                                onClick={() =>
                                                      setCurrentPage((p) =>
                                                            Math.min(
                                                                  numPages,
                                                                  p + 1
                                                            )
                                                      )
                                                }
                                          >
                                                <ChevronRight className="h-4 w-4" />
                                          </Button>
                                    </div>
                              )}
                        </div>
                  )}

                  {/* Document List at Bottom */}
                  <div className="h-48 flex-shrink-0 border-t border-neutral-200">
                        <DocumentList
                              documents={documents}
                              selectedDocumentId={selectedDocumentId}
                              uploading={uploading}
                              onSelect={onSelectDocument}
                              onUpload={onUpload}
                              onDelete={onDelete}
                        />
                  </div>
            </div>
      );
}
