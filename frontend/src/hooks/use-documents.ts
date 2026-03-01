import { useCallback, useEffect, useState } from "react";
import * as api from "../lib/api";
import type { Document } from "../types";

export function useDocuments(conversationId: string | null) {
      const [documents, setDocuments] = useState<Document[]>([]);
      const [selectedDocumentId, setSelectedDocumentId] = useState<
            string | null
      >(null);
      const [uploading, setUploading] = useState(false);
      const [error, setError] = useState<string | null>(null);

      const refresh = useCallback(async () => {
            if (!conversationId) {
                  setDocuments([]);
                  setSelectedDocumentId(null);
                  return;
            }
            try {
                  setError(null);
                  const docs = await api.fetchDocuments(conversationId);
                  setDocuments(docs);
                  // Auto-select the first document if none selected
                  if (docs.length > 0 && !selectedDocumentId) {
                        setSelectedDocumentId(docs[0].id);
                  }
                  // Clear selection if selected document was deleted
                  if (
                        selectedDocumentId &&
                        !docs.some((d) => d.id === selectedDocumentId)
                  ) {
                        setSelectedDocumentId(
                              docs.length > 0 ? docs[0].id : null
                        );
                  }
            } catch (err) {
                  setError(
                        err instanceof Error
                              ? err.message
                              : "Failed to load documents"
                  );
            }
      }, [conversationId, selectedDocumentId]);

      useEffect(() => {
            refresh();
      }, [refresh]);

      const upload = useCallback(
            async (file: File) => {
                  if (!conversationId) return null;
                  try {
                        setUploading(true);
                        setError(null);
                        const doc = await api.uploadDocument(
                              conversationId,
                              file
                        );
                        setDocuments((prev) => [...prev, doc]);
                        // Auto-select the newly uploaded document
                        setSelectedDocumentId(doc.id);
                        return doc;
                  } catch (err) {
                        setError(
                              err instanceof Error
                                    ? err.message
                                    : "Failed to upload document"
                        );
                        return null;
                  } finally {
                        setUploading(false);
                  }
            },
            [conversationId]
      );

      const selectDocument = useCallback((documentId: string) => {
            setSelectedDocumentId(documentId);
      }, []);

      const deleteDocument = useCallback(
            async (documentId: string) => {
                  try {
                        setError(null);
                        await api.deleteDocument(documentId);

                        // Remove from local state and handle selection in one update
                        setDocuments((prev) => {
                              const remaining = prev.filter(
                                    (d) => d.id !== documentId
                              );

                              // If the deleted document was selected, select another one
                              if (selectedDocumentId === documentId) {
                                    setSelectedDocumentId(
                                          remaining.length > 0
                                                ? remaining[0].id
                                                : null
                                    );
                              }

                              return remaining;
                        });
                  } catch (err) {
                        setError(
                              err instanceof Error
                                    ? err.message
                                    : "Failed to delete document"
                        );
                  }
            },
            [selectedDocumentId]
      );

      const selectedDocument =
            documents.find((d) => d.id === selectedDocumentId) || null;

      return {
            documents,
            selectedDocument,
            selectedDocumentId,
            uploading,
            error,
            upload,
            refresh,
            selectDocument,
            deleteDocument,
      };
}
