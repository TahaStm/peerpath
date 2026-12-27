import { useEffect, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { MONTHS, formatDate, toDateKey } from "../../utils/dates";

const STATUS_STYLES = {
    pending: "bg-amber-100 text-amber-900",
    accepted: "bg-emerald-100 text-emerald-900",
    completed: "bg-indigo-100 text-indigo-900",
    rejected: "bg-red-100 text-red-900",
    expired: "bg-gray-200 text-gray-700",
};

const getName = (person) => person?.fullName || person?.username || "Deleted user";

function ClassCard({ booking, isMentor, busy, onComplete }) {
    const { slot } = booking;
    const status = booking.isExpired ? "expired" : booking.status;
    const isActive = status === "accepted";
    const peer = isMentor ? booking.learner : booking.mentor;

    return (
        <li
            className={`rounded-2xl p-4 text-navy ${
                isActive ? "bg-gradient-to-br from-sky-300 to-teal-300" : "bg-white border border-gray-200"
            }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="text-base font-semibold truncate">{booking.skillName}</h3>
                    <p className="text-xs mt-0.5">
                        {isMentor ? "You teach" : "You learn from"}{" "}
                        {getName(peer)}
                    </p>
                </div>
                <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${STATUS_STYLES[status]}`}>
                    {status}
                </span>
            </div>

            {slot && (
                <>
                    <p className="text-xs mt-3">{formatDate(slot.date)}, {slot.location}</p>
                    <div className="flex items-center justify-between mt-2">
                        <p className="text-base font-semibold">
                            {slot.startTime} <span className="block text-[11px] font-normal">Start</span>
                        </p>
                        <span className="px-3 py-1 rounded-full bg-navy/80 text-white text-[11px]">
                            {slot.duration} min
                        </span>
                        <p className="text-base font-semibold text-right">
                            {slot.endTime} <span className="block text-[11px] font-normal">End</span>
                        </p>
                    </div>
                </>
            )}

            {peer && (status === "pending" || isActive) && (
                <Link
                    to={`/chat/${peer._id}`}
                    className="mt-3 block w-full py-2.5 rounded-full border border-navy text-navy text-xs font-semibold text-center"
                >
                    Message
                </Link>
            )}
            {isMentor && isActive && (
                <button
                    onClick={onComplete}
                    disabled={busy}
                    className="mt-3 w-full py-2.5 rounded-full bg-navy text-white text-xs font-semibold disabled:opacity-60"
                >
                    Complete class
                </button>
            )}
            {status === "completed" && (
                <Link
                    to={`/class-completed/${booking._id}`}
                    className="mt-3 block w-full py-2.5 rounded-full bg-primary hover:bg-primaryDark text-white text-xs font-semibold text-center transition"
                >
                    {!isMentor && !booking.ratingGiven ? "Rate this class" : "See receipt"}
                </Link>
            )}
        </li>
    );
}

export default function MySchedule() {
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [status, setStatus] = useState("loading"); // loading, ready, error
    const [error, setError] = useState("");
    const [onlyToday, setOnlyToday] = useState(false);
    const [busyId, setBusyId] = useState("");

    useEffect(() => {
        let ignore = false;
        // Credits can change after a class, so load the user again too
        Promise.all([api.get("/bookings/my-schedule"), api.get("/users/me")])
            .then(([schedule, me]) => {
                if (ignore) return;
                setBookings(schedule.data);
                updateUser(me.data);
                setStatus("ready");
            })
            .catch((err) => {
                if (ignore) return;
                setError(err.response?.data?.message || "Could not load your schedule.");
                setStatus("error");
            });
        return () => {
            ignore = true;
        };
        // updateUser is a new function on every render, so it must not be in this list
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const isMentor = (booking) => booking.mentor?._id === user?._id;

    const answer = async (id, newStatus) => {
        setError("");
        setBusyId(id);
        try {
            const res = await api.patch(`/bookings/${id}/status`, { status: newStatus });
            setBookings((list) => list.map((item) => (item._id === id ? res.data : item)));
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setBusyId("");
        }
    };

    const complete = async (id) => {
        if (!window.confirm("Is this class finished? The credit moves now and this can't be undone.")) return;
        setError("");
        setBusyId(id);
        try {
            await api.post(`/bookings/${id}/complete`);
            navigate(`/class-completed/${id}`);
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
            setBusyId("");
        }
    };

    const now = new Date();
    const today = toDateKey(now);
    const isRequest = (item) => isMentor(item) && item.status === "pending" && !item.isExpired;
    const requests = bookings.filter(isRequest);
    const classes = bookings
        .filter((item) => !isRequest(item))
        .filter((item) => !onlyToday || item.slot?.date === today);
    // Open classes first, old ones at the bottom
    const isOpen = (item) => item.status === "accepted" || (item.status === "pending" && !item.isExpired);
    const sorted = [...classes.filter(isOpen), ...classes.filter((item) => !isOpen(item)).reverse()];

    return (
        <MobileContainer>
            <Header />
            <main className="flex-1 px-5 pb-8 space-y-6">
                <h1 className="sr-only">My Schedule</h1>

                <section className="bg-[#7F9CD6] rounded-2xl p-4 text-navy">
                    <div className="flex items-center gap-2">
                        {[
                            [false, "All"],
                            [true, "Today"],
                        ].map(([value, label]) => (
                            <button
                                key={label}
                                onClick={() => setOnlyToday(value)}
                                aria-pressed={onlyToday === value}
                                className={`px-4 py-2 rounded-full text-xs font-semibold border border-navy ${
                                    onlyToday === value ? "bg-navy text-white" : "text-navy"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                        <Link
                            to="/add-time"
                            aria-label="Add a free time"
                            className="ml-auto w-9 h-9 rounded-full bg-white flex items-center justify-center"
                        >
                            <Plus className="w-5 h-5" />
                        </Link>
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                        <div>
                            <p className="text-sm font-semibold">
                                {now.toLocaleDateString("en-US", { weekday: "long" })}
                            </p>
                            <p className="text-4xl font-bold uppercase">
                                {now.getDate()} {MONTHS[now.getMonth()].slice(0, 3)}
                            </p>
                        </div>
                        <div className="border-l border-navy pl-5">
                            <p className="text-2xl font-bold">{user?.timeCredits ?? 0}</p>
                            <p className="text-xs">Your credits</p>
                        </div>
                    </div>
                </section>

                {error && (
                    <p role="alert" className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                        {error}
                    </p>
                )}
                {status === "loading" && <p className="text-sm text-gray-500 text-center">Loading...</p>}

                {requests.length > 0 && (
                    <section>
                        <h2 className="text-sm font-bold text-navy mb-3">New requests</h2>
                        <ul className="space-y-7">
                            {requests.map((item) => (
                                <li
                                    key={item._id}
                                    className="relative rounded-2xl p-4 pb-7 bg-gradient-to-br from-sky-300 to-teal-300 text-navy"
                                >
                                    <div className="flex justify-between gap-3">
                                        <p className="font-semibold text-sm">{getName(item.learner)}</p>
                                        <p className="text-xs text-right">
                                            {formatDate(item.slot.date)}, {item.slot.startTime}
                                        </p>
                                    </div>
                                    <p className="text-xs mt-1">{item.skillName}</p>
                                    {item.note && <p className="mt-3 text-base break-words">{item.note}</p>}
                                    <button
                                        onClick={() => answer(item._id, "rejected")}
                                        disabled={busyId === item._id}
                                        aria-label={`Reject ${getName(item.learner)}`}
                                        className="absolute -bottom-4 left-3 w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow disabled:opacity-60"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => answer(item._id, "accepted")}
                                        disabled={busyId === item._id}
                                        aria-label={`Accept ${getName(item.learner)}`}
                                        className="absolute -bottom-4 right-3 w-10 h-10 rounded-full bg-green-700 text-white flex items-center justify-center shadow disabled:opacity-60"
                                    >
                                        <Check className="w-5 h-5" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {status === "ready" && (
                    <section className="pt-2">
                        <h2 className="text-sm font-bold text-navy mb-3">
                            {onlyToday ? "Today's classes" : "My classes"}
                        </h2>
                        {sorted.length === 0 ? (
                            <div className="bg-white p-5 rounded-xl border border-dashed text-center">
                                <p className="text-sm text-gray-600">No classes here yet.</p>
                                <Link to="/" className="inline-block mt-2 text-sm text-primary font-semibold hover:underline">
                                    Find a mentor
                                </Link>
                            </div>
                        ) : (
                            <ul className="space-y-3">
                                {sorted.map((item) => (
                                    <ClassCard
                                        key={item._id}
                                        booking={item}
                                        isMentor={isMentor(item)}
                                        busy={busyId === item._id}
                                        onComplete={() => complete(item._id)}
                                    />
                                ))}
                            </ul>
                        )}
                    </section>
                )}
            </main>
        </MobileContainer>
    );
}
