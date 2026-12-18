import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, MessageSquare, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import type { ChatMessage } from '../types/recipe';
import { tryLocalRecipeReply } from '../utils/localRecipeAssistant';

interface TastyChatProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onNavigateToRecipe: (slug: string) => void;
}

const STARTER_PROMPTS = [
  'Which vegetarian recipes are on TASTORA?',
  'What can I cook in under 30 minutes?',
  'How do I make Paneer Butter Masala?',
  'Why does resting pancake batter make them fluffier?',
];

function createSessionId(): string {
  return `tasty-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function renderInlineMarkdown(
  text: string,
  onNavigateToRecipe: (slug: string) => void
): ReactNode[] {
  const tokenRegex = /(\[[^\]]+\]\(\/recipe\/[a-z0-9-]+\)|\*\*[^*]+\*\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\(\/recipe\/([a-z0-9-]+)\)$/);
    if (linkMatch) {
      const [, label, slug] = linkMatch;
      return (
        <button
          key={idx}
          type="button"
          onClick={() => onNavigateToRecipe(slug)}
          className="underline decoration-[#702C3C]/60 font-semibold text-[#702C3C] hover:text-[#58202D] transition-colors inline text-left"
        >
          {label}
        </button>
      );
    }

    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={idx} className="font-semibold">
          {boldMatch[1]}
        </strong>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

function MessageContent({
  content,
  isUser,
  onNavigateToRecipe,
}: {
  content: string;
  isUser: boolean;
  onNavigateToRecipe: (slug: string) => void;
}) {
  if (isUser) {
    return <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>;
  }

  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-[#342A29]">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={i} className="h-1" />;
        }
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
        if (isBullet) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-[#702C3C] mt-0.5" aria-hidden="true">
                ·
              </span>
              <span>{renderInlineMarkdown(trimmed.slice(2), onNavigateToRecipe)}</span>
            </div>
          );
        }
        const numberedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-[#702C3C] font-medium tabular-nums shrink-0">
                {numberedMatch[1]}
              </span>
              <span>{renderInlineMarkdown(numberedMatch[2], onNavigateToRecipe)}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineMarkdown(line, onNavigateToRecipe)}</p>;
      })}
    </div>
  );
}

export function TastyChat({ isOpen, onToggle, onNavigateToRecipe }: TastyChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingForFirstChunk, setIsWaitingForFirstChunk] = useState(false);
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isWaitingForFirstChunk]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleNewChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setIsLoading(false);
    setIsWaitingForFirstChunk(false);
    setMessages([]);
    setInput('');
    setLastFailedPrompt(null);
    setSessionId(createSessionId());
  };

  const mapErrorType = (code?: string): ChatMessage['errorType'] => {
    if (code === 'MISSING_API_KEY') return 'MISSING_API_KEY';
    if (code === 'RATE_LIMIT') return 'RATE_LIMIT';
    if (code === 'AUTH_ERROR') return 'AUTH_ERROR';
    return 'GENERAL';
  };

  const sendMessage = async (textToSend: string, isRetry = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed || inFlightRef.current) return;

    const validHistory = messages.filter((m) => !m.isError);
    const historyForRequest = validHistory.slice(-4).map((m) => ({
      role: m.role,
      content: m.content.slice(0, 600),
      isLocal: m.isLocal,
    }));

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    } else {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        return last?.isError ? prev.slice(0, -1) : prev;
      });
    }

    setLastFailedPrompt(null);

    // 1. Instant local recipe lookup (0ms latency, no Gemini API call)
    const instantReply = tryLocalRecipeReply(trimmed, validHistory.length > 0);
    if (instantReply) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-local-${Date.now()}`,
          role: 'assistant',
          content: instantReply,
          timestamp: Date.now(),
          isLocal: true,
        },
      ]);
      return;
    }

    // 2. Fast streamed Gemini Flash response
    inFlightRef.current = true;
    setIsLoading(true);
    setIsWaitingForFirstChunk(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const assistantMsgId = `a-${Date.now()}`;
    let hasInsertedBubble = false;

    const appendDelta = (deltaText: string) => {
      if (!deltaText) return;
      if (!hasInsertedBubble) {
        hasInsertedBubble = true;
        setIsWaitingForFirstChunk(false);
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: 'assistant',
            content: deltaText,
            timestamp: Date.now(),
          },
        ]);
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, content: m.content + deltaText } : m
          )
        );
      }
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        body: JSON.stringify({
          message: trimmed,
          sessionId,
          history: historyForRequest,
          stream: true,
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const errorMessage =
          data?.message ||
          'TASTY encountered an error reaching the server. Please try again.';
        setLastFailedPrompt(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: errorMessage,
            timestamp: Date.now(),
            isError: true,
            errorType: mapErrorType(data?.error),
          },
        ]);
        return;
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const processEventBlock = (block: string) => {
          const lines = block.split('\n');
          let eventName = 'message';
          const dataLines: string[] = [];

          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trim());
            }
          }

          if (dataLines.length === 0) return;
          const rawData = dataLines.join('\n');

          try {
            const parsed = JSON.parse(rawData);
            if (eventName === 'chunk' && typeof parsed.text === 'string') {
              appendDelta(parsed.text);
            } else if (eventName === 'done') {
              if (parsed.sessionId && typeof parsed.sessionId === 'string') {
                setSessionId(parsed.sessionId);
              }
            } else if (eventName === 'error') {
              setLastFailedPrompt(trimmed);
              setMessages((prev) => [
                ...prev,
                {
                  id: `err-${Date.now()}`,
                  role: 'assistant',
                  content:
                    parsed.message ||
                    'Streaming was interrupted. Please try again.',
                  timestamp: Date.now(),
                  isError: true,
                  errorType: mapErrorType(parsed.error),
                },
              ]);
            }
          } catch {
            // Ignore malformed SSE fragment
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let separatorIndex = buffer.indexOf('\n\n');
          while (separatorIndex !== -1) {
            const eventBlock = buffer.slice(0, separatorIndex);
            buffer = buffer.slice(separatorIndex + 2);
            if (eventBlock.trim()) {
              processEventBlock(eventBlock);
            }
            separatorIndex = buffer.indexOf('\n\n');
          }
        }

        if (buffer.trim()) {
          processEventBlock(buffer);
        }
      } else {
        // Fallback JSON path
        const data = await response.json().catch(() => null);
        if (data?.sessionId && typeof data.sessionId === 'string') {
          setSessionId(data.sessionId);
        }
        if (data?.reply) {
          appendDelta(data.reply);
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setLastFailedPrompt(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'Unable to connect to the TASTY server. Please check your connection and try again.',
          timestamp: Date.now(),
          isError: true,
          errorType: 'NETWORK',
        },
      ]);
    } finally {
      inFlightRef.current = false;
      abortRef.current = null;
      setIsLoading(false);
      setIsWaitingForFirstChunk(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Floating TASTY Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open TASTY AI Cooking Companion"
          className="fixed bottom-5 right-5 z-40 px-4 py-3 sm:px-5 sm:py-3.5 bg-[#702C3C] text-[#FAF6F0] border border-[#E8D4B7]/60 shadow-[0_12px_32px_rgba(52,42,41,0.28)] hover:bg-[#58202D] transition-all duration-150 inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#702C3C]"
        >
          <MessageSquare className="w-4 h-4 text-[#E8D4B7]" />
          <span className="text-sm font-medium tracking-wide whitespace-nowrap">
            TASTY AI
          </span>
        </button>
      )}

      {/* TASTY Chat Drawer / Panel */}
      {isOpen && (
        <section
          aria-label="TASTY AI Cooking Companion"
          className="fixed bottom-0 right-0 sm:bottom-5 sm:right-5 z-50 w-full sm:w-[420px] h-[85vh] sm:h-[600px] max-h-[90vh] bg-[#FAF6F0] border border-[#342A29]/20 shadow-[0_20px_50px_rgba(52,42,41,0.28)] flex flex-col"
        >
          {/* Chat Header */}
          <div className="bg-[#702C3C] text-[#FAF6F0] px-5 py-4 flex items-center justify-between gap-3 border-b border-[#E8D4B7]/25 shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#E8D4B7]" />
                <h2 className="font-serif text-lg font-medium tracking-wide text-[#FAF6F0]">
                  TASTY
                </h2>
              </div>
              <p className="text-xs text-[#E8D4B7] mt-0.5">
                Your TASTORA AI Cooking Companion
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleNewChat}
                title="Start a new conversation"
                className="px-2.5 py-1.5 text-xs font-medium text-[#E8D4B7] border border-[#E8D4B7]/35 hover:bg-[#58202D] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>New Chat</span>
              </button>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Close TASTY chat"
                className="w-8 h-8 flex items-center justify-center text-[#FAF6F0]/85 hover:text-[#E8D4B7] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF6F0]">
            {messages.length === 0 ? (
              <div className="space-y-5 pt-2">
                <div className="bg-[#F2EAE0] border border-[#342A29]/10 p-4">
                  <p className="font-serif text-base font-medium text-[#342A29]">
                    Welcome to the TASTORA Kitchen.
                  </p>
                  <p className="mt-1.5 text-xs text-[#6C5D5B] leading-relaxed">
                    Ask me about any of our 24 curated recipes, vegetarian or quick under-30-minute meals, cooking ideas for ingredients in your pantry, or any general question.
                  </p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#6C5D5B] font-medium mb-2.5">
                    Try asking TASTY
                  </p>
                  <div className="space-y-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isLoading}
                        onClick={() => sendMessage(prompt)}
                        className="w-full text-left px-3.5 py-2.5 text-xs text-[#342A29] bg-white/80 border border-[#342A29]/12 hover:border-[#702C3C] hover:text-[#702C3C] disabled:opacity-50 transition-colors"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[86%] px-4 py-3 ${
                        isUser
                          ? 'bg-[#702C3C] text-[#FAF6F0]'
                          : msg.isError
                            ? 'bg-[#F6E8E8] border border-[#702C3C]/35 text-[#342A29]'
                            : 'bg-[#F2EAE0] border border-[#342A29]/10 text-[#342A29]'
                      }`}
                    >
                      {msg.isError ? (
                        <div className="space-y-2.5">
                          <div className="flex items-start gap-2 text-xs text-[#702C3C] font-medium">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{msg.content}</span>
                          </div>
                          {lastFailedPrompt && msg.errorType !== 'MISSING_API_KEY' && (
                            <button
                              type="button"
                              onClick={() => sendMessage(lastFailedPrompt, true)}
                              className="px-3 py-1.5 text-xs font-medium bg-[#702C3C] text-[#FAF6F0] hover:bg-[#58202D] transition-colors"
                            >
                              Retry
                            </button>
                          )}
                        </div>
                      ) : (
                        <MessageContent
                          content={msg.content}
                          isUser={isUser}
                          onNavigateToRecipe={(slug) => {
                            onNavigateToRecipe(slug);
                            if (window.innerWidth < 640) {
                              onToggle(false);
                            }
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isWaitingForFirstChunk && (
              <div className="flex justify-start" aria-live="polite">
                <div className="bg-[#F2EAE0] border border-[#342A29]/10 px-4 py-3 flex items-center gap-2 text-xs text-[#6C5D5B]">
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 bg-[#702C3C] rounded-full animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 bg-[#702C3C] rounded-full animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 bg-[#702C3C] rounded-full animate-bounce" />
                  </span>
                  <span className="italic">TASTY is typing...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3.5 border-t border-[#342A29]/12 bg-[#F2EAE0] flex items-center gap-2.5 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask TASTY about recipes or anything..."
              aria-label="Message TASTY AI"
              disabled={isLoading}
              className="flex-1 px-3.5 py-2.5 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29] placeholder:text-[#6C5D5B]/75 focus:outline-none focus:border-[#702C3C] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message to TASTY"
              className="w-10 h-10 flex items-center justify-center bg-[#702C3C] text-[#FAF6F0] hover:bg-[#58202D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
