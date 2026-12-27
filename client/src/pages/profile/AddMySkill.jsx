import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const SKILLS_OPTIONS = [
    "Intro to Python (CS101)",
    "Data Structures",
    "Calculus II",
    "Graphic Design",
    "Web Development (React)",
    "English Academic Writing",
];

export default function AddMySkill() {
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const [name, setName] = useState(SKILLS_OPTIONS[0]);
    const [level, setLevel] = useState(18);
    const [info, setInfo] = useState("");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const updatedSkills = [...(user?.mySkills || []), { name, level: Number(level), info }];
            const res = await api.put("/users/me", { mySkills: updatedSkills });
            updateUser(res.data);
            navigate("/profile-setup-2");
        } catch {
            alert("Failed to add skill.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <MobileContainer>
            <Header />
            <main className="flex-1 px-6 pb-8">
                <div className="flex items-center gap-3 mb-6">
                    <button
                        onClick={() => navigate("/profile-setup-2")}
                        aria-label="Go Back"
                        className="w-9 h-9 rounded-xl border border-primary/30 flex items-center justify-center text-primary"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <p className="text-sm font-bold text-navy">Add to My Skills</p>
                        <p className="text-xs text-gray-500">Add your details 2 of 2</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="text-xs font-semibold text-navy">Skills List</label>
                        <select
                            aria-label="Select Skill"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1.5 w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm text-navy outline-none"
                        >
                            {SKILLS_OPTIONS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-navy">Your Level (max 20)</label>
                        <input
                            type="number"
                            min={1}
                            max={20}
                            required
                            aria-label="Your Level out of 20"
                            value={level}
                            onChange={(e) => setLevel(e.target.value)}
                            className="mt-1.5 w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-navy outline-none"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-navy">Additional Information</label>
                        <textarea
                            rows={4}
                            aria-label="Additional Information"
                            placeholder="About your experience or grade in this course..."
                            value={info}
                            onChange={(e) => setInfo(e.target.value)}
                            className="mt-1.5 w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-navy outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-3 rounded-full bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition"
                    >
                        {saving ? "Adding..." : "Add to My skills"}
                    </button>
                </form>
            </main>
        </MobileContainer>
    );
}
