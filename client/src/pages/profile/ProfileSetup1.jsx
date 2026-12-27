import { useState } from "react";
import { ArrowLeft, ArrowRight, User, Briefcase, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function ProfileSetup1() {
    const navigate = useNavigate();
    const { user, updateUser, logout } = useAuth();
    const [form, setForm] = useState({
        fullName: user?.fullName || "",
        majorRole: user?.majorRole || "",
        bio: user?.bio || "",
        avatar: user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=PeerPath",
    });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const res = await api.put("/users/me", form);
            updateUser(res.data);
            navigate("/profile-setup-2");
        } catch {
            alert("Could not save profile. Make sure you are logged in.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm("Are you sure you want to permanently delete your account? This action cannot be undone.")) {
            return;
        }
        try {
            setDeleting(true);
            await api.delete("/users/me");
            logout?.();
            navigate("/signup");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete account.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <MobileContainer>
            <Header />
            <main className="flex-1 px-6 pb-8">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate(-1)}
                            aria-label="Go Back"
                            className="w-9 h-9 rounded-xl border border-primary/30 flex items-center justify-center text-primary"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div>
                            <p className="text-sm font-bold text-navy">Profile Set Up</p>
                            <p className="text-xs text-gray-500">Add your details 1 of 2</p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate("/profile-setup-2")}
                        aria-label="Next Step"
                        className="w-9 h-9 rounded-xl border border-primary/30 flex items-center justify-center text-primary"
                    >
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>

                <h1 className="text-xl font-bold text-navy text-center mb-4">Add Your Details</h1>

                <div className="flex flex-col items-center mb-6">
                    <img
                        src={form.avatar}
                        alt="Profile avatar"
                        className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                    />
                    <button
                        type="button"
                        onClick={() =>
                            setForm({
                                ...form,
                                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`,
                            })
                        }
                        className="mt-3 px-5 py-2 rounded-full bg-primary text-white text-xs font-semibold hover:bg-primaryDark"
                    >
                        Change Picture
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-xs font-semibold text-navy">Full Name*</label>
                        <div className="mt-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
                            <User className="w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                required
                                aria-label="Full Name"
                                placeholder="e.g. Negar Ahmadi"
                                value={form.fullName}
                                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                className="w-full text-sm outline-none text-navy"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-navy">Major / Role*</label>
                        <div className="mt-1 flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
                            <Briefcase className="w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                required
                                aria-label="Major or Role"
                                placeholder="e.g. Computer Engineering Student"
                                value={form.majorRole}
                                onChange={(e) => setForm({ ...form, majorRole: e.target.value })}
                                className="w-full text-sm outline-none text-navy"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-navy">Bio*</label>
                        <textarea
                            required
                            rows={3}
                            aria-label="Bio"
                            placeholder="Tell peers about courses you can teach or need help with..."
                            value={form.bio}
                            onChange={(e) => setForm({ ...form, bio: e.target.value })}
                            className="mt-1 w-full bg-white border border-gray-200 rounded-xl p-3 text-sm outline-none text-navy"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-3 rounded-full bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition"
                    >
                        {saving ? "Saving..." : "Confirm"}
                    </button>
                </form>

                <div className="mt-6 pt-5 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={handleDeleteAccount}
                        disabled={deleting}
                        className="w-full py-2.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 text-xs font-semibold flex items-center justify-center gap-2 transition"
                    >
                        <Trash2 className="w-4 h-4" />
                        {deleting ? "Deleting..." : "Delete Account"}
                    </button>
                </div>
            </main>
        </MobileContainer>
    );
}
