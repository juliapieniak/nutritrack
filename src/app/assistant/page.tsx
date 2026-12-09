'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, isToolUIPart, getToolName } from 'ai';
import { Bot, Check, Loader2, Send, Sparkles, Square, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { AssistantUIMessage } from '@/lib/ai/assistant';

const SUGGESTIONS = [
  'How much protein did I eat on average this week?',
  'Suggest a dinner that closes my macros for today',
  "What's planned for tomorrow?",
];

type ToolPart = Extract<AssistantUIMessage['parts'][number], { type: `tool-${string}` }>;

function formatDay(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatRange(input: unknown) {
  const range = input as { from?: string; to?: string } | undefined;
  if (!range?.from || !range?.to) return '';
  return range.from === range.to
    ? formatDay(range.from)
    : `${formatDay(range.from)} – ${formatDay(range.to)}`;
}

/** Human-readable label for a tool call, e.g. "Checked your meals for Dec 1 – Dec 7". */
function toolLabel(part: ToolPart, done: boolean) {
  const verb = done ? 'Checked' : 'Checking';
  switch (getToolName(part)) {
    case 'getGoals':
      return `${verb} your goals`;
    case 'getPlannedMeals':
      return `${verb} your meals for ${formatRange(part.input)}`;
    case 'getDailyTotals':
      return `${verb} your daily totals for ${formatRange(part.input)}`;
    case 'searchRecipes':
      return done ? 'Searched recipes' : 'Searching recipes';
    default:
      return `${verb} your data`;
  }
}

function ToolChip({ part }: { part: ToolPart }) {
  const done = part.state === 'output-available';
  const failed = part.state === 'output-error';
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
      {failed ? (
        <TriangleAlert className="h-3.5 w-3.5 text-amber-600" />
      ) : done ? (
        <Check className="h-3.5 w-3.5 text-green-600" />
      ) : (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      )}
      {failed ? 'Could not read your data' : toolLabel(part, done)}
    </div>
  );
}

/** Renders **bold** from the model as <strong>; everything else stays plain text (no HTML injection). */
function FormattedText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((chunk, i) =>
        chunk.startsWith('**') && chunk.endsWith('**') && chunk.length > 4 ? (
          <strong key={i}>{chunk.slice(2, -2)}</strong>
        ) : (
          chunk
        )
      )}
    </>
  );
}

/** Errors from the route come back as JSON ({ error }); stream errors as plain text. */
function errorText(error: Error) {
  try {
    const parsed = JSON.parse(error.message);
    if (typeof parsed?.error === 'string') return parsed.error;
  } catch {
    // not JSON
  }
  return error.message || 'Something went wrong. Please try again.';
}

export default function AssistantPage() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, stop, error } = useChat<AssistantUIMessage>({
    transport: new DefaultChatTransport({
      api: '/api/ai/chat',
      // Resolved in the browser on every request, so "today" matches the user's time zone.
      body: () => ({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    }),
  });

  const busy = status === 'submitted' || status === 'streaming';

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed });
    setInput('');
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <p className="text-sm text-gray-400">Ask about your meals and goals</p>
        <h1 className="text-4xl font-bold mt-1">Assistant</h1>
      </div>

      <div className="bg-white border border-gray-100 rounded-[28px] p-6 lg:p-8 shadow-sm">
        <div className="space-y-5" aria-live="polite">
          {messages.length === 0 && (
            <div className="flex flex-col items-center text-center py-8">
              <div className="h-16 w-16 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
                <Sparkles className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold mt-4">How can I help?</h2>
              <p className="text-gray-400 mt-1">
                I can read your goals, planned meals and recipes. I can&apos;t change anything.
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                {SUGGESTIONS.map((suggestion) => (
                  <Button
                    key={suggestion}
                    variant="outline"
                    onClick={() => send(suggestion)}
                    className="rounded-2xl border-gray-200 h-auto py-2 px-4 text-sm whitespace-normal"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) =>
            message.role === 'user' ? (
              <div key={message.id} className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl bg-green-600 text-white px-4 py-3 whitespace-pre-wrap">
                  {message.parts.map((part, i) => (part.type === 'text' ? <span key={i}>{part.text}</span> : null))}
                </div>
              </div>
            ) : (
              <div key={message.id} className="flex gap-3">
                <div className="h-9 w-9 shrink-0 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  {message.parts.map((part, i) => {
                    if (part.type === 'text') {
                      return (
                        <p key={i} className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                          <FormattedText text={part.text} />
                        </p>
                      );
                    }
                    if (isToolUIPart(part)) {
                      return (
                        <div key={i}>
                          <ToolChip part={part as ToolPart} />
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            )
          )}

          {status === 'submitted' && (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {errorText(error)}
            </p>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="mt-6 flex items-end gap-3 border-t border-gray-100 pt-6"
        >
          <Textarea
            aria-label="Message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            maxLength={1000}
            placeholder="Ask about your meals, macros or recipes…"
            className="min-h-[56px] max-h-40 rounded-2xl border-gray-200 text-base px-5 py-4 resize-none"
          />
          {busy ? (
            <Button
              type="button"
              onClick={() => stop()}
              aria-label="Stop"
              className="h-14 w-14 rounded-2xl bg-gray-900 hover:bg-black"
            >
              <Square className="h-5 w-5" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send"
              className="h-14 w-14 rounded-2xl bg-purple-600 hover:bg-purple-700"
            >
              <Send className="h-5 w-5" />
            </Button>
          )}
        </form>
        <p className="mt-3 text-xs text-gray-400">
          AI answers can be wrong. Numbers come from your planned meals and goals.
        </p>
      </div>
    </div>
  );
}
