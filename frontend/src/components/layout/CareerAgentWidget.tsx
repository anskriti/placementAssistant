"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Maximize2,
  Minus,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  SquarePen,
  X,
} from "lucide-react";

import {
  ApiClientError,
  agentService,
  type AgentConversationMessage,
} from "@/services/api";
import { cn } from "@/lib/utils";

type PanelState = "closed" | "open" | "minimized";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  intent?: string;
  toolUsed?: string;
  createdAt: number;
}

interface FailedRequest {
  message: string;
  conversationId?: string;
  conversationHistory: AgentConversationMessage[];
}

const MAX_MESSAGE_LENGTH = 5000;
const MAX_HISTORY_MESSAGES = 12;

const TOOL_LABELS: Record<string, string> = {
  skill_planner: "Skill Planner",
  mock_interview: "Mock Interview",
  application_tracker: "Application Tracker",
};

const STARTER_PROMPTS = [
  "Summarize my tracked applications",
  "Give me mock interview questions for a Frontend Developer",
  "Build a skill plan for a Backend Developer who knows Python and SQL",
];

function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatMessageTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(timestamp);
  } catch {
    return "";
  }
}

function getFriendlyErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.code === "REQUEST_TIMEOUT") {
      return "The Career Agent took too long to respond. Please try again.";
    }
    if (error.code === "BACKEND_NOT_CONFIGURED") {
      return "The backend service is not configured yet. Please check your environment settings.";
    }
    if (error.code === "AUTH_SESSION_ERROR" || error.status === 401) {
      return "Your session may have expired. Please sign in again and retry.";
    }
    if (error.code === "NETWORK_ERROR") {
      return "Unable to reach the Career Agent right now. Check your connection and try again.";
    }
    return error.message || "Something went wrong while contacting the Career Agent.";
  }

  return "Something went wrong while contacting the Career Agent. Please try again.";
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-forest">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function AssistantMessageContent({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);

  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-ink break-words">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();

        if (!line) {
          return <div key={index} className="h-1" aria-hidden="true" />;
        }

        const bulletMatch = /^[-*•]\s+(.*)$/.exec(line);
        if (bulletMatch) {
          return (
            <div key={index} className="flex items-start gap-2 pl-0.5">
              <span
                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-sage"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                {renderInlineFormatting(bulletMatch[1])}
              </span>
            </div>
          );
        }

        const numberedMatch = /^(\d+[.)])\s+(.*)$/.exec(line);
        if (numberedMatch) {
          return (
            <div key={index} className="flex items-start gap-2 pl-0.5">
              <span className="shrink-0 font-medium text-forest">
                {numberedMatch[1]}
              </span>
              <span className="min-w-0 flex-1">
                {renderInlineFormatting(numberedMatch[2])}
              </span>
            </div>
          );
        }

        return (
          <p key={index} className="whitespace-pre-wrap">
            {renderInlineFormatting(rawLine)}
          </p>
        );
      })}
    </div>
  );
}

export function CareerAgentWidget() {
  const [panelState, setPanelState] = useState<PanelState>("closed");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [failedRequest, setFailedRequest] = useState<FailedRequest | null>(null);
  const [hasUnreadWhileMinimized, setHasUnreadWhileMinimized] = useState(false);

  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const panelStateRef = useRef<PanelState>("closed");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    panelStateRef.current = panelState;
  }, [panelState]);

  const scrollToLatest = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  useEffect(() => {
    if (panelState === "open") {
      scrollToLatest(messages.length <= 1 ? "auto" : "smooth");
    }
  }, [messages, isSending, errorMessage, panelState, scrollToLatest]);

  useEffect(() => {
    if (panelState === "open") {
      const timer = window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [panelState]);

  // Keep textarea height comfortably sized up to a few lines.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input, panelState]);

  const openPanel = useCallback(() => {
    setHasUnreadWhileMinimized(false);
    setPanelState("open");
  }, []);

  const minimizePanel = useCallback(() => {
    setPanelState("minimized");
  }, []);

  const closePanel = useCallback(() => {
    setPanelState("closed");
    setHasUnreadWhileMinimized(false);
    window.setTimeout(() => {
      launcherRef.current?.focus();
    }, 40);
  }, []);

  const startNewChat = useCallback(() => {
    if (inFlightRef.current) return;
    setMessages([]);
    setConversationId(null);
    setInput("");
    setErrorMessage(null);
    setFailedRequest(null);
    setHasUnreadWhileMinimized(false);
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 20);
  }, []);

  const executeChatRequest = useCallback(
    async (
      text: string,
      activeConversationId: string | undefined,
      conversationHistory: AgentConversationMessage[]
    ) => {
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      setIsSending(true);
      setErrorMessage(null);
      setFailedRequest(null);

      try {
        const result = await agentService.chat({
          message: text,
          conversation_id: activeConversationId,
          conversation_history: conversationHistory,
        });

        if (!mountedRef.current) return;

        if (result.conversation_id) {
          setConversationId(result.conversation_id);
        }

        const assistantMessage: ChatMessage = {
          id: createMessageId(),
          role: "assistant",
          content: result.response,
          intent: result.intent,
          toolUsed: result.tool_used,
          createdAt: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        if (panelStateRef.current !== "open") {
          setHasUnreadWhileMinimized(true);
        }
      } catch (error) {
        if (!mountedRef.current) return;
        setErrorMessage(getFriendlyErrorMessage(error));
        setFailedRequest({
          message: text,
          conversationId: activeConversationId,
          conversationHistory,
        });
      } finally {
        inFlightRef.current = false;
        if (mountedRef.current) {
          setIsSending(false);
        }
      }
    },
    []
  );

  const sendMessage = useCallback(
    (rawText?: string) => {
      const text = (rawText ?? input).trim();
      if (!text || inFlightRef.current) return;
      if (text.length > MAX_MESSAGE_LENGTH) {
        setErrorMessage(
          `Please keep your message under ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`
        );
        return;
      }

      const userMessage: ChatMessage = {
        id: createMessageId(),
        role: "user",
        content: text,
        createdAt: Date.now(),
      };

      const conversationHistory: AgentConversationMessage[] = [
        ...messages,
        userMessage,
      ]
        .slice(-MAX_HISTORY_MESSAGES)
        .map(({ role, content }) => ({ role, content }));

      setMessages((prev) => [...prev, userMessage]);
      if (rawText === undefined) {
        setInput("");
      }

      void executeChatRequest(
        text,
        conversationId ?? undefined,
        conversationHistory
      );
    },
    [input, messages, conversationId, executeChatRequest]
  );

  const handleRetry = useCallback(() => {
    if (!failedRequest || inFlightRef.current) return;
    void executeChatRequest(
      failedRequest.message,
      conversationId ?? failedRequest.conversationId,
      failedRequest.conversationHistory
    );
  }, [failedRequest, conversationId, executeChatRequest]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closePanel();
    }
  };

  const canSend = input.trim().length > 0 && !isSending;

  return (
    <>
      {/* Launcher button (closed state) */}
      <AnimatePresence>
        {panelState === "closed" && (
          <motion.button
            ref={launcherRef}
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={openPanel}
            aria-label="Open KARMAKHETRA AI Career Agent"
            aria-expanded={false}
            aria-controls="career-agent-panel"
            className="fixed right-4 bottom-4 z-40 inline-flex h-13 items-center gap-2.5 rounded-full border border-forest-soft/80 bg-forest px-4 text-ivory shadow-[var(--shadow-floating)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-forest-deep focus-olive cursor-pointer sm:right-6 sm:bottom-6 sm:px-5"
          >
            <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-forest-soft text-eucalyptus">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {hasUnreadWhileMinimized && (
                <span
                  className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-bronze"
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="hidden text-sm font-medium tracking-tight sm:inline">
              Career Agent
            </span>
            <span className="sr-only sm:hidden">Career Agent</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Minimized floating bar */}
      <AnimatePresence>
        {panelState === "minimized" && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-2xl border border-forest-soft/80 bg-forest px-3.5 py-2.5 text-ivory shadow-[var(--shadow-floating)] sm:right-6 sm:bottom-6"
            role="region"
            aria-label="Minimized KARMAKHETRA AI Career Agent"
          >
            <button
              type="button"
              onClick={openPanel}
              className="flex min-w-0 items-center gap-2.5 rounded-xl pr-2 text-left focus-olive cursor-pointer"
              aria-label="Restore Career Agent chat"
            >
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-eucalyptus">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {hasUnreadWhileMinimized && (
                  <span
                    className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-forest bg-bronze"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold tracking-tight text-ivory">
                  Career Agent
                </span>
                <span className="block truncate text-[10.5px] text-eucalyptus">
                  {isSending
                    ? "Thinking..."
                    : hasUnreadWhileMinimized
                      ? "New reply available"
                      : messages.length > 0
                        ? `${messages.length} message${messages.length === 1 ? "" : "s"}`
                        : "Ready to help"}
                </span>
              </span>
            </button>

            <div className="flex items-center gap-1 border-l border-ivory/15 pl-2">
              <button
                type="button"
                onClick={openPanel}
                aria-label="Expand Career Agent"
                title="Expand"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-eucalyptus transition-colors hover:bg-forest-soft hover:text-ivory focus-olive cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close Career Agent"
                title="Close"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-eucalyptus transition-colors hover:bg-forest-soft hover:text-ivory focus-olive cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Open chat panel */}
      <AnimatePresence>
        {panelState === "open" && (
          <motion.div
            id="career-agent-panel"
            role="dialog"
            aria-modal="false"
            aria-label="KARMAKHETRA AI Career Agent"
            onKeyDown={handlePanelKeyDown}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 z-40 flex h-[min(78dvh,620px)] flex-col overflow-hidden rounded-3xl border border-olive-border bg-ivory-soft shadow-[var(--shadow-floating)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[min(620px,calc(100dvh-5rem))] sm:w-[404px]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-forest-soft bg-forest px-4 py-3 text-ivory">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-eucalyptus ring-1 ring-eucalyptus/20">
                  <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold tracking-tight text-ivory">
                    Career Agent
                  </h2>
                  <p className="truncate text-[11px] text-eucalyptus/90">
                    {isSending ? "Thinking..." : "KARMAKHETRA AI Assistant"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={startNewChat}
                  disabled={isSending}
                  aria-label="New chat"
                  title="New chat"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-eucalyptus transition-colors hover:bg-forest-soft hover:text-ivory focus-olive cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <SquarePen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">New</span>
                </button>
                <button
                  type="button"
                  onClick={minimizePanel}
                  aria-label="Minimize Career Agent"
                  title="Minimize"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-eucalyptus transition-colors hover:bg-forest-soft hover:text-ivory focus-olive cursor-pointer"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={closePanel}
                  aria-label="Close Career Agent"
                  title="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-eucalyptus transition-colors hover:bg-forest-soft hover:text-ivory focus-olive cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages area */}
            <div
              role="log"
              aria-live="polite"
              aria-label="Career Agent conversation"
              className="flex-1 space-y-3.5 overflow-y-auto bg-ivory/65 px-4 py-4"
            >
              {/* Welcome introduction */}
              {messages.length === 0 && !isSending && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-olive-border/85 bg-surface p-4 shadow-[var(--shadow-card)]">
                    <div className="flex items-center gap-2 text-forest">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-eucalyptus-soft text-forest">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <p className="text-sm font-semibold tracking-tight">
                        Welcome to your AI Career Agent
                      </p>
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
                      I can help you plan skill roadmaps, generate mock interview
                      questions, review your tracked applications, and answer
                      placement preparation questions.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                      Try asking
                    </p>
                    <div className="flex flex-col gap-2">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => sendMessage(prompt)}
                          disabled={isSending}
                          className="rounded-xl border border-olive-border/85 bg-surface/90 px-3.5 py-2.5 text-left text-[12.5px] font-medium leading-snug text-forest transition-all hover:border-sage hover:bg-eucalyptus-soft/55 focus-olive cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Message list */}
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const toolLabel =
                  !isUser && msg.toolUsed && msg.toolUsed !== "none"
                    ? TOOL_LABELS[msg.toolUsed] ?? msg.toolUsed.replaceAll("_", " ")
                    : null;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "flex flex-col",
                      isUser ? "items-end" : "items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5",
                        isUser
                          ? "rounded-br-md bg-forest text-ivory shadow-sm"
                          : "rounded-bl-md border border-olive-border/85 bg-surface text-ink shadow-[var(--shadow-card)]"
                      )}
                    >
                      {toolLabel && (
                        <div className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-eucalyptus bg-eucalyptus-soft px-2 py-0.5 text-[10px] font-medium text-forest">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          <span>Used {toolLabel}</span>
                        </div>
                      )}

                      {isUser ? (
                        <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed">
                          {msg.content}
                        </p>
                      ) : (
                        <AssistantMessageContent content={msg.content} />
                      )}
                    </div>
                    <span className="mt-1 px-1 text-[10px] text-ink-subtle">
                      {isUser ? "You" : "Career Agent"} ·{" "}
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  </motion.div>
                );
              })}

              {/* Typing / loading indicator */}
              {isSending && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-start"
                  role="status"
                  aria-label="Career Agent is thinking"
                >
                  <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-md border border-olive-border/85 bg-surface px-4 py-3 shadow-[var(--shadow-card)]">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sage [animation-delay:-0.2s] motion-reduce:animate-none" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sage [animation-delay:-0.1s] motion-reduce:animate-none" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sage motion-reduce:animate-none" />
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      Thinking...
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Friendly error state with retry */}
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  role="alert"
                  className="rounded-2xl border border-[#E2C6C0] bg-status-missing-bg p-3 text-status-missing"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium leading-relaxed">
                        {errorMessage}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        {failedRequest && (
                          <button
                            type="button"
                            onClick={handleRetry}
                            disabled={isSending}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9B4AC] bg-surface px-2.5 py-1 text-[11px] font-medium text-status-missing transition-colors hover:bg-ivory-soft focus-olive cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            Retry
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMessage(null);
                            setFailedRequest(null);
                          }}
                          className="rounded-lg px-2 py-1 text-[11px] font-medium text-status-missing/80 transition-colors hover:text-status-missing focus-olive cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <div className="shrink-0 border-t border-olive-border/80 bg-surface px-3.5 pt-3 pb-3">
              <div className="flex items-end gap-2 rounded-2xl border border-olive-border bg-ivory-soft/75 p-1.5 pl-3 transition-colors focus-within:border-sage focus-within:bg-surface">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Ask about careers, interviews, or skills..."
                  aria-label="Message to KARMAKHETRA AI Career Agent"
                  className="max-h-28 min-h-[36px] flex-1 resize-none bg-transparent py-2 text-[13.5px] leading-snug text-ink placeholder:text-ink-subtle focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => sendMessage()}
                  disabled={!canSend}
                  aria-label="Send message"
                  title="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-ivory transition-all duration-150 hover:bg-forest-deep focus-olive cursor-pointer disabled:cursor-not-allowed disabled:bg-olive-pale disabled:text-ink-subtle"
                >
                  <SendHorizontal className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between px-1">
                <p className="hidden text-[10.5px] text-ink-subtle sm:block">
                  Enter to send · Shift+Enter for new line
                </p>
                {input.length > 4500 ? (
                  <p className="ml-auto text-[10.5px] text-bronze-dark">
                    {input.length}/{MAX_MESSAGE_LENGTH}
                  </p>
                ) : (
                  <span className="ml-auto text-[10px] text-ink-subtle">
                    Powered by Gemini
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
