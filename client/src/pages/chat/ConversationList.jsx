import { useState } from "react";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../../components/Avatar";
import { toDateKey } from "../../utils/dates";

const getPreview = ({ text, attachmentType }) =>
    text || (attachmentType === "pdf" ? "PDF file" : "Photo");

const formatWhen = (value) => {
    const date = new Date(value);
    return toDateKey(date) === toDateKey(new Date())
        ? date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
        : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export default function ConversationList({ conversations, openId }) {
    const [search, setSearch] = useState("");
    const visible = (conversations || []).filter(({ peer }) =>
        `${peer.fullName} ${peer.username}`.toLowerCase().includes(search.trim().toLowerCase())
    );

    return (
        <>
            <h1 className="text-lg font-bold text-navy">Chats</h1>
            <div className="mt-3 flex items-center gap-2 bg-gray-100 rounded-lg px-3">
                <Search className="w-4 h-4 text-gray-500 shrink-0" aria-hidden="true" />
                <input
                    type="search"
                    aria-label="Search chats"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-transparent py-2.5 text-sm text-navy outline-none"
                />
            </div>

            {!conversations && <p className="mt-6 text-sm text-gray-500 text-center">Loading...</p>}
            {conversations && visible.length === 0 && (
                <p className="mt-6 text-sm text-gray-500 text-center">
                    {search
                        ? "Nobody found with this name."
                        : "No chats yet. Open My Schedule and press Message on a class."}
                </p>
            )}

            <ul className="mt-3 -mx-2 flex-1 min-h-0 overflow-y-auto">
                {visible.map(({ peer, lastMessage }) => (
                    <li key={peer._id}>
                        <Link
                            to={`/chat/${peer._id}`}
                            aria-current={peer._id === openId ? "page" : undefined}
                            className={`flex items-center gap-3 p-2 rounded-xl ${
                                peer._id === openId ? "bg-primary/10" : "hover:bg-gray-50"
                            }`}
                        >
                            <Avatar person={peer} />
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between gap-2">
                                    <p className="text-sm font-semibold text-navy truncate">
                                        {peer.fullName || peer.username}
                                    </p>
                                    <span className="text-xs text-gray-500 shrink-0">
                                        {formatWhen(lastMessage.createdAt)}
                                    </span>
                                </div>
                                <p dir="auto" className="text-xs text-gray-500 truncate mt-0.5">
                                    {getPreview(lastMessage)}
                                </p>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}
