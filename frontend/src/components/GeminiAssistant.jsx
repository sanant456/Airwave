import { useId, useRef, useState } from "react";
import {
  Sparkles,
  Send,
  Loader2,
  AlertTriangle,
  Bot,
  User,
  Paperclip,
  RotateCcw
} from "lucide-react";
import { sendChatMessage } from "../services/api";

const SUGGESTED_PROMPTS = [
  "Is it safe to exercise outdoors right now?",
  "How should I protect children and older adults today?",
  "What indoor air steps matter most at this AQI?",
  "Explain model estimates vs official CPCB readings."
];

export default function GeminiAssistant({ aqiData }) {
  const inputId = useId();
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Ask me anything about the current air quality, outdoor safety, indoor filtration, or sustainable habits. I automatically use the selected city's live AQI measurements when available."
    }
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [lastFailedPrompt, setLastFailedPrompt] = useState("");
  const threadRef = useRef(null);
  const sendingRef = useRef(false);

  async function submitPrompt(promptText, { isRetry = false } = {}) {
    const trimmed = promptText.trim();
    if (!trimmed || sendingRef.current) return;

    sendingRef.current = true;

    if (!isRetry) {
      const userMsg = {
        id: `user-${Date.now()}`,
        role: "user",
        text: trimmed
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
    }

    setError("");
    setLastFailedPrompt("");
    setIsSending(true);

    requestAnimationFrame(() => {
      if (threadRef.current) {
        threadRef.current.scrollTop = threadRef.current.scrollHeight;
      }
    });

    try {
      const data = await sendChatMessage(trimmed, aqiData);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          text: data.reply || "I could not generate a response.",
          poweredBy: data.poweredBy || "Gemini"
        }
      ]);
    } catch (err) {
      setError(err.message || "AI assistant is temporarily unavailable.");
      setLastFailedPrompt(trimmed);
    } finally {
      sendingRef.current = false;
      setIsSending(false);
      requestAnimationFrame(() => {
        if (threadRef.current) {
          threadRef.current.scrollTop = threadRef.current.scrollHeight;
        }
      });
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    submitPrompt(input);
  }

  function handleReset() {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        text: "Conversation cleared. Ask a question about the current air quality readings."
      }
    ]);
    setError("");
    setLastFailedPrompt("");
  }

  return (
    <section
      id="assistant"
      className="card assistant-card"
      aria-labelledby="assistant-heading"
    >
      <div className="assistant-header">
        <div className="assistant-title-group">
          <span className="assistant-icon" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <div>
            <h2 id="assistant-heading">Gemini Air Quality Assistant</h2>
            <p className="section-subtitle">
              Context-aware guidance powered by Gemini
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleReset}
          title="Clear conversation"
          aria-label="Clear conversation"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="context-bar">
        <Paperclip size={14} aria-hidden="true" />
        {aqiData ? (
          <span>
            Attached context:{" "}
            <strong>
              {aqiData.location} • US AQI {aqiData.aqi} ({aqiData.category})
            </strong>
          </span>
        ) : (
          <span>
            No city AQI attached yet — select a city for measurement-backed
            answers.
          </span>
        )}
      </div>

      <div className="prompt-chips" aria-label="Suggested questions">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="prompt-chip"
            onClick={() => submitPrompt(prompt)}
            disabled={isSending}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div
        className="chat-thread"
        ref={threadRef}
        aria-live="polite"
        aria-label="Assistant messages"
      >
        {messages.map((msg) => (
          <article
            key={msg.id}
            className={`chat-bubble chat-bubble--${msg.role}`}
          >
            <div className="chat-avatar" aria-hidden="true">
              {msg.role === "assistant" ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className="chat-body">
              <div className="chat-meta">
                <span>
                  {msg.role === "assistant"
                    ? `AirAware AI (${msg.poweredBy || "Gemini"})`
                    : "You"}
                </span>
              </div>
              <div className="chat-text">
                {msg.text.split("\n").map((line, i) =>
                  line.trim() ? <p key={i}>{line}</p> : null
                )}
              </div>
            </div>
          </article>
        ))}

        {isSending && (
          <div className="chat-bubble chat-bubble--assistant chat-bubble--typing">
            <div className="chat-avatar" aria-hidden="true">
              <Bot size={16} />
            </div>
            <div className="chat-body">
              <div className="chat-typing">
                <Loader2 size={15} className="spin" aria-hidden="true" />
                <span>Analyzing current AQI context…</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="inline-banner inline-banner--error" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <span>{error}</span>
          {lastFailedPrompt && (
            <button
              type="button"
              className="inline-retry"
              onClick={() => submitPrompt(lastFailedPrompt, { isRetry: true })}
            >
              Retry
            </button>
          )}
        </div>
      )}

      <form className="chat-form" onSubmit={handleFormSubmit}>
        <label htmlFor={inputId} className="visually-hidden">
          Ask AirAware AI a question
        </label>
        <input
          id={inputId}
          type="text"
          className="chat-input"
          placeholder="Ask about outdoor exercise, masks, indoor air, or pollutants…"
          maxLength={1500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isSending}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSending || !input.trim()}
          aria-label="Send message"
        >
          {isSending ? (
            <Loader2 size={16} className="spin" aria-hidden="true" />
          ) : (
            <Send size={16} aria-hidden="true" />
          )}
          <span className="send-label">Send</span>
        </button>
      </form>
    </section>
  );
}
