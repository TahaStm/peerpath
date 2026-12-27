import { useEffect, useState } from "react";
import { ArrowLeft, Star, Calendar, CheckCircle2, Sparkles } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import api from "../../services/api";

export default function MentorProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [mentor, setMentor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        api
            .get(`/mentors/${id}`)
            .then((res) => setMentor(res.data))
            .catch(() => setError("Mentor profile not found."))
            .finally(() => setLoading(false));
    }, [id]);

    const goToBooking = (skillName) => {
        const query = skillName ? `?skill=${encodeURIComponent(skillName)}` : "";
        navigate(`/get-time/${id}${query}`);
    };

    return (
        <MobileContainer wide>
            <Header />
            <main className="flex-1 px-5 md:px-8 pb-10">
                <button
                    onClick={() => navigate("/")}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-primary mb-5 hover:underline"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Mentors
                </button>

                {loading ? (
                    <div className="h-64 bg-white rounded-2xl animate-pulse" />
                ) : error || !mentor ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-sm text-red-600">
                        {error || "Mentor not found."}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Left Card: Identity */}
                        <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center">
                            <img
                                src={
                                    mentor.avatar ||
                                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.username}`
                                }
                                alt={mentor.fullName || mentor.username}
                                className="w-24 h-24 rounded-full object-cover border-4 border-indigo-50 shadow-sm"
                            />

                            <h1 className="text-xl font-extrabold text-navy mt-4">
                                {mentor.fullName || mentor.username}
                            </h1>
                            <p className="text-xs text-gray-500 mt-1">
                                {mentor.majorRole || "University Student"}
                            </p>

                            <div className="flex items-center gap-2 mt-3">
                                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-bold">
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                    {mentor.ratingAvg ? mentor.ratingAvg.toFixed(1) : "New"} ({mentor.ratingCount || 0})
                                </span>
                                {mentor.isVerified && (
                                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> .edu Verified
                                    </span>
                                )}
                            </div>

                            <button
                                onClick={() => goToBooking(mentor.mySkills?.[0]?.name)}
                                className="w-full mt-6 py-3 rounded-xl bg-primary hover:bg-primaryDark text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                            >
                                <Calendar className="w-4 h-4" />
                                Book a Session
                            </button>
                        </section>

                        {/* Right Card: Bio, Chart & Skills */}
                        <section className="md:col-span-2 space-y-5">
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h2 className="text-sm font-bold text-navy mb-2">About</h2>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {mentor.bio || "No bio provided yet."}
                                </p>
                            </div>

                            {/* Skill Proficiency Chart */}
                            {(mentor.mySkills || []).length > 0 && (
                                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                    <h2 className="text-sm font-bold text-navy mb-4">Skill Proficiency Chart</h2>
                                    <div className="space-y-3">
                                        {mentor.mySkills.map((skill, idx) => {
                                            const pct = Math.min(100, Math.round((skill.level / 20) * 100));
                                            return (
                                                <div key={idx}>
                                                    <div className="flex justify-between text-xs font-semibold text-navy mb-1">
                                                        <span>{skill.name}</span>
                                                        <span className="text-primary">{skill.level} / 20</span>
                                                    </div>
                                                    <div className="w-full h-2.5 bg-indigo-50 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h2 className="text-sm font-bold text-navy mb-4">Skills Taught</h2>
                                <div className="space-y-3">
                                    {(mentor.mySkills || []).map((skill, idx) => (
                                        <div
                                            key={idx}
                                            className="p-4 rounded-xl bg-bgLight border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <Sparkles className="w-4 h-4 text-primary" />
                                                    <span className="text-sm font-bold text-navy">{skill.name}</span>
                                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                                                        Level {skill.level}/20
                                                    </span>
                                                </div>
                                                {skill.info && (
                                                    <p className="text-xs text-gray-500 mt-1.5">{skill.info}</p>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => goToBooking(skill.name)}
                                                className="shrink-0 px-4 py-2 rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-white text-xs font-bold transition"
                                            >
                                                Pick Time
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </MobileContainer>
    );
}
