import { motion } from "framer-motion";
import { Bot } from "lucide-react";
import { Streamdown } from "streamdown";
import "streamdown/styles.css";
import type { Message } from "../types";
import { ConfidenceBadge } from "./ConfidenceBadge";

interface MessageBubbleProps {
      message: Message;
      onCitationClick?: (documentId: string, pageNumber: number) => void;
}

export function MessageBubble({
      message,
      onCitationClick,
}: MessageBubbleProps) {
      if (message.role === "system") {
            return (
                  <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="flex justify-center py-2"
                  >
                        <p className="text-xs text-neutral-400">
                              {message.content}
                        </p>
                  </motion.div>
            );
      }

      if (message.role === "user") {
            return (
                  <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex justify-end py-1.5"
                  >
                        <div className="max-w-[75%] rounded-2xl rounded-br-md bg-neutral-100 px-4 py-2.5">
                              <p className="whitespace-pre-wrap text-sm text-neutral-800">
                                    {message.content}
                              </p>
                        </div>
                  </motion.div>
            );
      }

      // Assistant message - parse inline citations
      const renderContentWithInlineCitations = () => {
            if (!message.citations || message.citations.length === 0) {
                  return <Streamdown>{message.content}</Streamdown>;
            }

            // Parse content and replace [Document Name, p.X] with clickable badges
            const citationPattern = /\[([^\]]+?),\s*p\.(\d+)\]/g;
            const parts: React.ReactNode[] = [];
            let lastIndex = 0;
            let match: RegExpExecArray | null;

            while ((match = citationPattern.exec(message.content)) !== null) {
                  // Add text before citation
                  if (match.index > lastIndex) {
                        parts.push(
                              <Streamdown key={`text-${lastIndex}`}>
                                    {message.content.slice(
                                          lastIndex,
                                          match.index
                                    )}
                              </Streamdown>
                        );
                  }

                  // Find matching citation object
                  const docName = match[1];
                  const pageNum = parseInt(match[2], 10);
                  const citation = message.citations.find(
                        (c) =>
                              c.document_name === docName &&
                              c.page_number === pageNum
                  );

                  // Add clickable citation badge
                  if (citation && onCitationClick) {
                        parts.push(
                              <button
                                    key={`cite-${match.index}`}
                                    type="button"
                                    onClick={() =>
                                          onCitationClick(
                                                citation.document_id,
                                                citation.page_number
                                          )
                                    }
                                    className="mx-1 inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100"
                              >
                                    <span>
                                          {docName}, p.{pageNum}
                                    </span>
                              </button>
                        );
                  } else {
                        // Fallback: just show as text
                        parts.push(
                              <span
                                    key={`cite-${match.index}`}
                                    className="mx-1 text-xs text-neutral-500"
                              >
                                    [{docName}, p.{pageNum}]
                              </span>
                        );
                  }

                  lastIndex = match.index + match[0].length;
            }

            // Add remaining text
            if (lastIndex < message.content.length) {
                  parts.push(
                        <Streamdown key={`text-${lastIndex}`}>
                              {message.content.slice(lastIndex)}
                        </Streamdown>
                  );
            }

            return <>{parts}</>;
      };

      return (
            <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex gap-3 py-1.5"
            >
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-neutral-900">
                        <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="min-w-0 max-w-[80%]">
                        {/* Confidence Badge */}
                        {message.confidence_level && (
                              <div className="mb-2">
                                    <ConfidenceBadge
                                          level={message.confidence_level}
                                    />
                              </div>
                        )}

                        {/* Message Content with Inline Citations */}
                        <div className="prose">
                              {renderContentWithInlineCitations()}
                        </div>
                  </div>
            </motion.div>
      );
}

interface StreamingBubbleProps {
      content: string;
}

export function StreamingBubble({ content }: StreamingBubbleProps) {
      return (
            <div className="flex gap-3 py-1.5">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-neutral-900">
                        <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="min-w-0 max-w-[80%]">
                        {content ? (
                              <div className="prose">
                                    <Streamdown mode="streaming">
                                          {content}
                                    </Streamdown>
                              </div>
                        ) : (
                              <div className="flex items-center gap-1 py-2">
                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-400" />
                                    <span
                                          className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-400"
                                          style={{ animationDelay: "0.15s" }}
                                    />
                                    <span
                                          className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-400"
                                          style={{ animationDelay: "0.3s" }}
                                    />
                              </div>
                        )}
                        <span className="inline-block h-4 w-0.5 animate-pulse bg-neutral-400" />
                  </div>
            </div>
      );
}
