import { useCallback, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { ChatSidebar } from "./components/ChatSidebar";
import { ChatWindow } from "./components/ChatWindow";
import { DocumentViewer } from "./components/DocumentViewer";
import { Button } from "./components/ui/button";
import {
      Tooltip,
      TooltipContent,
      TooltipProvider,
      TooltipTrigger,
} from "./components/ui/tooltip";
import { useConversations } from "./hooks/use-conversations";
import { useDocuments } from "./hooks/use-documents";
import { useMessages } from "./hooks/use-messages";

export default function App() {
      const {
            conversations,
            selectedId,
            loading: conversationsLoading,
            create,
            select,
            remove,
            refresh: refreshConversations,
      } = useConversations();

      const {
            messages,
            loading: messagesLoading,
            error: messagesError,
            streaming,
            streamingContent,
            send,
      } = useMessages(selectedId);

      const {
            documents,
            selectedDocument,
            selectedDocumentId,
            uploading,
            upload,
            selectDocument,
            deleteDocument,
      } = useDocuments(selectedId);

      const handleSend = useCallback(
            async (content: string) => {
                  await send(content);
                  refreshConversations();
            },
            [send, refreshConversations]
      );

      const handleUpload = useCallback(
            async (file: File) => {
                  const doc = await upload(file);
                  if (doc) {
                        refreshConversations();
                  }
            },
            [upload, refreshConversations]
      );

      const handleDelete = useCallback(
            async (documentId: string) => {
                  await deleteDocument(documentId);
                  refreshConversations();
            },
            [deleteDocument, refreshConversations]
      );

      const handleCreate = useCallback(async () => {
            await create();
      }, [create]);

      const [targetPage, setTargetPage] = useState<number | null>(null);
      const [swapped, setSwapped] = useState(false);
      const [documentViewerWidth, setDocumentViewerWidth] = useState(400); // Default width

      const handleCitationClick = useCallback(
            (documentId: string, pageNumber: number) => {
                  // Select the document and jump to the page
                  selectDocument(documentId);
                  setTargetPage(pageNumber);
            },
            [selectDocument]
      );

      const handleSwap = useCallback(() => {
            setDocumentViewerWidth((prevDocWidth) => {
                  // Calculate the current chat width
                  const SIDEBAR_WIDTH = 240;
                  const windowWidth = window.innerWidth;
                  const currentChatWidth =
                        windowWidth - SIDEBAR_WIDTH - prevDocWidth;

                  // Return the chat's current width as the new document width
                  return currentChatWidth;
            });
            setSwapped((prev) => !prev);
      }, []);

      return (
            <TooltipProvider delayDuration={200}>
                  <div className="flex h-screen bg-neutral-50">
                        <ChatSidebar
                              conversations={conversations}
                              selectedId={selectedId}
                              loading={conversationsLoading}
                              onSelect={select}
                              onCreate={handleCreate}
                              onDelete={remove}
                        />

                        {/* Main content area - use CSS order to swap without changing DOM */}
                        <div
                              className="flex h-full flex-1 flex-col"
                              style={{
                                    order: swapped ? 2 : 1,
                                    minHeight: 0,
                              }}
                        >
                              <ChatWindow
                                    messages={messages}
                                    loading={messagesLoading}
                                    error={messagesError}
                                    streaming={streaming}
                                    streamingContent={streamingContent}
                                    hasDocument={documents.length > 0}
                                    conversationId={selectedId}
                                    onSend={handleSend}
                                    onUpload={handleUpload}
                                    onCitationClick={handleCitationClick}
                              />
                        </div>
                        <div
                              className="relative flex-shrink-0"
                              style={{ order: swapped ? 1 : 2 }}
                        >
                              <DocumentViewer
                                    documents={documents}
                                    selectedDocument={selectedDocument}
                                    selectedDocumentId={selectedDocumentId}
                                    uploading={uploading}
                                    onSelectDocument={selectDocument}
                                    onUpload={handleUpload}
                                    onDelete={handleDelete}
                                    targetPage={targetPage}
                                    width={documentViewerWidth}
                                    onWidthChange={setDocumentViewerWidth}
                                    isSwapped={swapped}
                              />
                              {/* Swap button - position changes based on swap state */}
                              <div
                                    className={`absolute top-1/2 z-20 -translate-y-1/2 ${
                                          swapped
                                                ? "right-0 translate-x-1/2"
                                                : "left-0 -translate-x-1/2"
                                    }`}
                              >
                                    <Tooltip>
                                          <TooltipTrigger asChild>
                                                <Button
                                                      variant="outline"
                                                      size="icon"
                                                      onClick={handleSwap}
                                                      className="h-8 w-8 rounded-full border-2 border-neutral-300 bg-white shadow-lg transition-all hover:scale-110 hover:border-neutral-400 hover:bg-neutral-50"
                                                >
                                                      <ArrowLeftRight className="h-4 w-4 text-neutral-600" />
                                                </Button>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                                <p>
                                                      Swap chat and document
                                                      positions
                                                </p>
                                          </TooltipContent>
                                    </Tooltip>
                              </div>
                        </div>
                  </div>
            </TooltipProvider>
      );
}
