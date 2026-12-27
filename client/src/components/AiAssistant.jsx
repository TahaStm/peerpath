import { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function ChatPanel() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading, open]);

  const send = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || loading) return;

    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setText("");
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", {
        messages: next.map(({ role, content }) => ({ role, content })),
      });
      setMessages([...next, { role: "assistant", content: res.data.reply, mentors: res.data.mentors }]);
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Open PeerPath AI"
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-primary text-white shadow-lg flex items-center justify-center"
      >
        <Bot className="w-6 h-6" />
      </button>
    );
  }

  return (
    <section className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm h-[70vh] max-h-[520px] bg-white rounded-2xl shadow-xl border border-gray-200 flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-4 py-3 bg-navy text-white">
        <h2 className="text-sm font-bold">PeerPath AI</h2>
        <button onClick={() => setOpen(false)} aria-label="Close">
          <X className="w-4 h-4" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-bgLight" aria-live="polite">
        {messages.length === 0 && (
          <p className="text-xs text-gray-500">Ask about Time Credits, booking, or who can teach you a course.</p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            dir="auto"
            className={`max-w-[85%] rounded-xl px-3 py-2 text-sm whitespace-pre-wrap ${
              m.role === "user" ? "ml-auto bg-primary text-white" : "bg-white text-navy border border-gray-100"
            }`}
          >
            {m.content}
            {m.mentors?.map((mentor) => (
              <Link
                key={mentor.id}
                to={`/mentors/${mentor.id}`}
                onClick={() => setOpen(false)}
                className="block mt-2 text-xs font-bold text-primary underline"
              >
                View {mentor.name}
              </Link>
            ))}
          </div>
        ))}
        {loading && <p className="text-xs text-gray-400">Thinking...</p>}
        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="flex gap-2 p-3 border-t border-gray-100">
        <input
          dir="auto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          aria-label="Message"
          placeholder="Type your question"
          className="flex-1 min-w-0 bg-bgLight border border-gray-200 rounded-xl px-3 py-2 text-sm text-navy"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label="Send"
          className="px-3 rounded-xl bg-primary text-white disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
}

export default function AiAssistant() {
  const { user } = useAuth();
  return user ? <ChatPanel key={user._id || user.id} /> : null;
}
