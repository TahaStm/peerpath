import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { MONTHS, addDays, fromDateKey, toDateKey } from "../../utils/dates";

// The Sunday of the week that contains this date
const getWeekStart = (date) => addDays(date, -date.getDay());

// Open this page with /get-time/:mentorId or /get-time/:mentorId?skill=Calculus II
export default function GetTime() {
    const { mentorId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [mentor, setMentor] = useState(null);
    const [slots, setSlots] = useState([]);
    const [status, setStatus] = useState("loading"); // loading, ready, error
    const [error, setError] = useState("");
    const [skill, setSkill] = useState(searchParams.get("skill") || "");
    const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
    const [day, setDay] = useState("");
    const [slotId, setSlotId] = useState("");
    const [note, setNote] = useState("");
    const [saving, setSaving] = useState(false);

    const showDay = (key) => {
        setDay(key);
        setSlotId("");
        setWeekStart(getWeekStart(fromDateKey(key)));
    };

    useEffect(() => {
        let ignore = false; // stops an old request from changing the page
        api.get(`/availability/${mentorId}`)
            .then(({ data }) => {
                if (ignore) return;
                const wanted = new URLSearchParams(window.location.search).get("skill");
                const first = data.slots.find((slot) => !wanted || slot.skillName === wanted);
                setMentor(data.mentor);
                setSlots(data.slots);
                if (first) {
                    setSkill(first.skillName);
                    showDay(first.date);
                }
                setStatus("ready");
            })
            .catch((err) => {
                if (ignore) return;
                setError(err.response?.data?.message || "Could not load this mentor's times.");
                setStatus("error");
            });
        return () => {
            ignore = true;
        };
    }, [mentorId]);

    const skills = [...new Set([skill, ...slots.map((slot) => slot.skillName)])].filter(Boolean);
    const skillSlots = slots.filter((slot) => slot.skillName === skill);
    const freeDays = new Set(skillSlots.map((slot) => slot.date));
    const daySlots = skillSlots.filter((slot) => slot.date === day);
    const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    const isFirstWeek = weekStart <= getWeekStart(new Date());
    const middleOfWeek = week[3];

    const changeSkill = (name) => {
        setSkill(name);
        const first = slots.find((slot) => slot.skillName === name);
        if (first) showDay(first.date);
    };

    const handleConfirm = async () => {
        setError("");
        try {
            setSaving(true);
            const res = await api.post("/bookings", { availabilityId: slotId, note });
            navigate(`/booking-success/${res.data._id}`, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Booking failed. Please try again.");
            // Someone else took this slot, so remove it from the list
            if (err.response?.status === 409) {
                setSlots((list) => list.filter((slot) => slot._id !== slotId));
                setSlotId("");
            }
        } finally {
            setSaving(false);
        }
    };

    if (status !== "ready") {
        return (
            <MobileContainer>
                <Header />
                <main className="flex-1 px-6 py-8 text-center">
                    {status === "loading" ? (
                        <p className="text-sm text-gray-500">Loading times...</p>
                    ) : (
                        <p role="alert" className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                            {error}
                        </p>
                    )}
                </main>
            </MobileContainer>
        );
    }

    const mentorName = mentor.fullName || mentor.username;

    return (
        <MobileContainer>
            <Header />
            <main className="flex-1 px-6 pb-8 space-y-5">
                <section>
                    <h1 className="text-sm font-bold text-navy mb-3">Selected Teacher:</h1>
                    <div className="flex items-center gap-3">
                        {mentor.avatar ? (
                            <img src={mentor.avatar} alt="" className="w-14 h-14 rounded-full object-cover bg-white" />
                        ) : (
                            <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-lg font-bold">
                                {mentorName[0].toUpperCase()}
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-navy truncate">{mentorName}</p>
                            <p className="text-xs text-gray-500 truncate">{mentor.majorRole}</p>
                        </div>
                        <p className="flex items-center gap-1 text-sm font-semibold text-navy">
                            {mentor.ratingCount > 0 ? mentor.ratingAvg.toFixed(1) : "New"}
                            <Star className="w-4 h-4 text-fab fill-fab" aria-hidden="true" />
                        </p>
                    </div>
                </section>

                <p className="text-sm text-navy">
                    <span className="font-bold">Your credits:</span> {user?.timeCredits ?? 0}
                    <span className="text-gray-500"> (this class costs 1)</span>
                </p>

                {slots.length === 0 ? (
                    <p className="text-sm text-gray-500 bg-white p-5 rounded-xl border border-dashed text-center">
                        This mentor has no free times right now.
                    </p>
                ) : (
                    <>
                        <div>
                            <label htmlFor="skill" className="text-sm font-bold text-navy">Selected Skill:</label>
                            <select
                                id="skill"
                                value={skill}
                                onChange={(e) => changeSkill(e.target.value)}
                                className="mt-2 w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm text-navy"
                            >
                                {skills.map((name) => (
                                    <option key={name} value={name}>{name}</option>
                                ))}
                            </select>
                        </div>

                        <section className="bg-white rounded-xl border border-gray-100 shadow-md p-4">
                            <h2 className="text-lg font-bold text-navy">Get Time</h2>
                            <p className="text-xs text-gray-500 mt-1">
                                Choose a day and time slot that works best for your schedule.
                            </p>

                            <div className="flex items-center justify-between mt-4">
                                <p className="text-sm font-semibold text-navy" aria-live="polite">
                                    {MONTHS[middleOfWeek.getMonth()]} {middleOfWeek.getFullYear()}
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setWeekStart(addDays(weekStart, -7))}
                                        disabled={isFirstWeek}
                                        aria-label="Previous week"
                                        className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-primary disabled:opacity-30"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setWeekStart(addDays(weekStart, 7))}
                                        aria-label="Next week"
                                        className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-primary"
                                    >
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-7 gap-1.5 mt-3">
                                {week.map((date) => {
                                    const key = toDateKey(date);
                                    const isSelected = key === day;
                                    return (
                                        <button
                                            key={key}
                                            onClick={() => showDay(key)}
                                            disabled={!freeDays.has(key)}
                                            aria-pressed={isSelected}
                                            className={`py-2 rounded-lg text-center transition disabled:bg-transparent disabled:text-gray-300 ${
                                                isSelected ? "bg-primary text-white" : "bg-gray-100 text-navy"
                                            }`}
                                        >
                                            <span className="block text-[10px]">
                                                {date.toLocaleDateString("en-US", { weekday: "short" })}
                                            </span>
                                            {" "}
                                            <span className="block text-sm font-bold">{date.getDate()}</span>
                                            <span className="sr-only"> {MONTHS[date.getMonth()]}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <h3 className="text-sm font-semibold text-navy mt-5">Time</h3>
                            {daySlots.length === 0 ? (
                                <p className="text-xs text-gray-500 mt-2">No free times on this day.</p>
                            ) : (
                                <div className="grid grid-cols-2 gap-2 mt-2">
                                    {daySlots.map((slot) => (
                                        <button
                                            key={slot._id}
                                            onClick={() => setSlotId(slot._id)}
                                            aria-pressed={slot._id === slotId}
                                            className={`py-2 rounded-lg border text-xs font-semibold transition ${
                                                slot._id === slotId
                                                    ? "border-primary bg-primary/10 text-primary"
                                                    : "border-gray-200 text-navy hover:border-primary"
                                            }`}
                                        >
                                            {slot.startTime} - {slot.endTime}
                                            <span className="block font-normal text-gray-600 mt-0.5">
                                                {slot.location}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>

                        <div>
                            <label htmlFor="note" className="text-xs font-semibold text-navy">
                                Note for your mentor
                            </label>
                            <textarea
                                id="note"
                                rows={3}
                                maxLength={500}
                                placeholder="e.g. I want to learn derivatives"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                className="mt-1.5 w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-navy"
                            />
                        </div>

                        {error && (
                            <div role="alert" className="p-3 text-xs text-red-700 bg-red-50 rounded-lg border border-red-200">
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleConfirm}
                            disabled={!slotId || saving}
                            className="w-full py-3 rounded-full bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition disabled:opacity-60"
                        >
                            {saving ? "Booking..." : "Confirm"}
                        </button>
                    </>
                )}
            </main>
        </MobileContainer>
    );
}
