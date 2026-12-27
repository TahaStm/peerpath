import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";

export default function ProfileSetup2() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const mySkills = user?.mySkills || [];
    const neededSkills = user?.neededSkills || [];

    return (
        <MobileContainer>
            <Header />
            <main className="flex-1 px-6 pb-8 flex flex-col justify-between">
                <div>
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={() => navigate("/profile-setup-1")}
                            aria-label="Go Back"
                            className="w-9 h-9 rounded-xl border border-primary/30 flex items-center justify-center text-primary"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div>
                            <p className="text-sm font-bold text-navy">Profile Set Up</p>
                            <p className="text-xs text-gray-500">Add your details 2 of 2</p>
                        </div>
                    </div>

                    {/* My Skills */}
                    <section className="mb-6">
                        <h2 className="text-sm font-bold text-navy mb-3">My Skills:</h2>
                        {mySkills.length === 0 ? (
                            <p className="text-xs text-gray-500 bg-white p-3 rounded-xl border border-dashed">
                                No skills added yet. Add courses you passed with an A-grade!
                            </p>
                        ) : (
                            <div className="space-y-2.5">
                                {mySkills.map((skill, idx) => (
                                    <div
                                        key={idx}
                                        className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3"
                                    >
                                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                                            <Sparkles className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-navy">{skill.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Level {skill.level}/20
                        </span>
                                                {skill.info && (
                                                    <span className="text-[11px] text-gray-500 truncate max-w-[160px]">
                            {skill.info}
                          </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Skills Needed */}
                    <section className="mb-6">
                        <h2 className="text-sm font-bold text-navy mb-3">Skills Needed:</h2>
                        {neededSkills.length === 0 ? (
                            <p className="text-xs text-gray-500 bg-white p-3 rounded-xl border border-dashed">
                                No needed skills added yet.
                            </p>
                        ) : (
                            <div className="space-y-2.5">
                                {neededSkills.map((skill, idx) => (
                                    <div
                                        key={idx}
                                        className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3"
                                    >
                                        <div className="w-10 h-10 rounded-lg bg-sky-50 text-accent flex items-center justify-center">
                                            <BookOpen className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-navy">{skill.name}</p>
                                            {skill.info && (
                                                <p className="text-[11px] text-gray-500 mt-0.5">{skill.info}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                {/* ۳ دکمه بنفش پایین صفحه مطابق فیگما */}
                <div className="space-y-3 mt-4">
                    <button
                        onClick={() => navigate("/add-needed-skill")}
                        className="w-full py-3 rounded-full bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition"
                    >
                        Add Needed skill
                    </button>
                    <button
                        onClick={() => navigate("/add-my-skill")}
                        className="w-full py-3 rounded-full bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition"
                    >
                        Add My skill
                    </button>
                    <button
                        onClick={() => navigate("/add-time")}
                        className="w-full py-3 rounded-full bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition"
                    >
                        Add Time
                    </button>
                </div>
            </main>
        </MobileContainer>
    );
}
