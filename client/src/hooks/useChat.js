import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import api, { SERVER_URL } from "../services/api";

// Live chat: keeps the conversation list and the open chat up to date
export default function useChat(peerId) {
    const { token } = useAuth();
    const socketRef = useRef(null);
    const [connected, setConnected] = useState(false);
    const [connectCount, setConnectCount] = useState(0); // goes up on every (re)connect
    const [conversations, setConversations] = useState(null); // null = still loading
    const [chat, setChat] = useState(null); // { peerId, peer, messages } or { peerId, error }

    const loadConversations = useCallback(
        () =>
            api
                .get("/chat/conversations")
                .then((res) => setConversations(res.data))
                .catch(() => setConversations((list) => list || [])),
        []
    );

    const addMessage = useCallback(
        (message) => {
            setChat((current) => {
                const isOpen =
                    current?.messages && [message.senderId, message.receiverId].includes(current.peerId);
                // The sender gets the message twice (reply and event), so check the id
                if (!isOpen || current.messages.some((item) => item._id === message._id)) return current;
                return { ...current, messages: [...current.messages, message] };
            });
            loadConversations();
        },
        [loadConversations]
    );

    useEffect(() => {
        const socket = io(SERVER_URL, { auth: { token } });
        socketRef.current = socket;
        socket.on("connect", () => {
            setConnected(true);
            setConnectCount((count) => count + 1);
        });
        socket.on("disconnect", () => setConnected(false));
        socket.on("receive_message", addMessage);
        return () => socket.disconnect();
    }, [token, addMessage]);

    useEffect(() => {
        loadConversations();
    }, [loadConversations, connectCount]);

    // Also runs after a reconnect, to get the messages we missed
    useEffect(() => {
        if (!peerId) return;
        let ignore = false;
        socketRef.current?.emit("room_join", { peerId });
        api.get(`/chat/${peerId}`)
            .then((res) => !ignore && setChat({ peerId, ...res.data }))
            .catch((err) => {
                if (ignore) return;
                setChat({ peerId, error: err.response?.data?.message || "Could not load this chat." });
            });
        return () => {
            ignore = true;
        };
    }, [peerId, connectCount]);

    // Returns "" when the message was sent, or the reason why it was not
    const sendMessage = async (text, file) => {
        try {
            let attachmentUrl = "";
            if (file) {
                const form = new FormData();
                form.append("file", file);
                const res = await api.post("/chat/upload", form, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                attachmentUrl = res.data.attachmentUrl;
            }
            const reply = await socketRef.current
                .timeout(10000)
                .emitWithAck("message_send", { receiverId: peerId, text, attachmentUrl });
            if (!reply.ok) return reply.message;
            addMessage(reply.message);
            return "";
        } catch (err) {
            return err.response?.data?.message || "The message could not be sent. Please try again.";
        }
    };

    // While a new chat is loading, "chat" still holds the old one
    return { connected, conversations, chat: chat?.peerId === peerId ? chat : null, sendMessage };
}
