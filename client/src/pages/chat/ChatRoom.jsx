import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FileText, Plus, Send, X } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../../components/Avatar";
import { SERVER_URL } from "../../services/api";

function Message({ message, isMine, onImageLoad }) {
    const fileUrl = SERVER_URL + message.attachmentUrl;
    return (
        <li className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
            <div
                className={`max-w-[80%] rounded-2xl p-3 ${
                    isMine ? "bg-primary text-white rounded-br-sm" : "bg-white text-navy shadow-sm rounded-bl-sm"
                }`}
            >
                {message.attachmentType === "image" && (
                    <a href={fileUrl} target="_blank" rel="noreferrer">
                        <img
                            src={fileUrl}
                            alt="Sent in chat"
                            onLoad={onImageLoad}
                            className="rounded-lg max-h-60 mb-1"
                        />
                    </a>
                )}
                {message.attachmentType === "pdf" && (
                    <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-sm font-semibold underline mb-1"
                    >
                        <FileText className="w-5 h-5" /> Open PDF
                    </a>
                )}
                {message.text && (
                    <p dir="auto" className="text-sm whitespace-pre-wrap break-words">
                        {message.text}
                    </p>
                )}
                <p className={`mt-1 text-[11px] ${isMine ? "text-indigo-100" : "text-gray-500"}`}>
                    {new Date(message.createdAt).toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </p>
            </div>
        </li>
    );
}

export default function ChatRoom({ chat, connected, onSend }) {
    const [text, setText] = useState("");
    const [file, setFile] = useState(null);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const listRef = useRef(null);
    const inputRef = useRef(null);

    const scrollDown = () => {
        if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    };
    useEffect(scrollDown, [chat?.messages?.length]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSending(true);
        const problem = await onSend(text.trim(), file);
        setSending(false);
        // Keep the text when something went wrong, so the user can change it
        if (problem) {
            setError(problem);
        } else {
            setText("");
            setFile(null);
        }
        inputRef.current?.focus();
    };

    if (!chat) return <p className="m-auto text-sm text-gray-500">Loading...</p>;
    if (chat.error) {
        return (
            <p role="alert" className="m-auto p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                {chat.error}
            </p>
        );
    }

    const { peer, messages } = chat;
    const canSend = connected && !sending && (text.trim() || file);

    return (
        <>
            <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200">
                <Link to="/chat" aria-label="Back to chats" className="p-1 text-navy md:hidden">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <Avatar person={peer} />
                <div className="min-w-0">
                    <h2 className="text-sm font-bold text-navy truncate">{peer.fullName || peer.username}</h2>
                    <p className="text-xs text-gray-500 truncate">
                        {connected ? peer.majorRole : "Connecting..."}
                    </p>
                </div>
            </div>

            <ul ref={listRef} aria-live="polite" className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                    <li className="text-sm text-gray-500 text-center py-8">Say hi to start the chat.</li>
                )}
                {messages.map((message) => (
                    <Message
                        key={message._id}
                        message={message}
                        isMine={message.senderId !== peer._id}
                        onImageLoad={scrollDown}
                    />
                ))}
            </ul>

            <form onSubmit={handleSubmit} className="bg-white border-t border-gray-200 p-3">
                {error && (
                    <p role="alert" className="mb-2 p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                        {error}
                    </p>
                )}
                {file && (
                    <div className="mb-2 flex items-center justify-between gap-2 bg-gray-100 rounded-lg px-3 py-2">
                        <span className="text-xs text-navy truncate">{file.name}</span>
                        <button type="button" onClick={() => setFile(null)} aria-label="Remove file">
                            <X className="w-4 h-4 text-navy" />
                        </button>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <label className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-primary cursor-pointer hover:bg-gray-100 focus-within:ring-2 ring-primary">
                        <Plus className="w-5 h-5" />
                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,application/pdf"
                            aria-label="Add a photo or PDF"
                            onChange={(e) => {
                                setFile(e.target.files[0] || null);
                                e.target.value = ""; // so the same file can be picked again
                            }}
                            className="sr-only"
                        />
                    </label>
                    <input
                        ref={inputRef}
                        type="text"
                        dir="auto"
                        maxLength={2000}
                        autoComplete="off"
                        aria-label="Message"
                        placeholder="Write a message"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="flex-1 min-w-0 bg-gray-100 rounded-lg px-3 py-2.5 text-sm text-navy"
                    />
                    <button
                        type="submit"
                        disabled={!canSend}
                        aria-label="Send"
                        className="w-10 h-10 shrink-0 rounded-full bg-primary text-white flex items-center justify-center disabled:opacity-40"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </form>
        </>
    );
}
