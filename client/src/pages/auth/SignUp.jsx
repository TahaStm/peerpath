import { useState } from "react";
import { Mail, User, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import api from "../../services/api";

export default function SignUp() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", username: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!form.email.toLowerCase().endsWith(".edu")) {
            setError("Please use a valid university (.edu) email address.");
            return;
        }
        try {
            setLoading(true);
            await api.post("/auth/register", form);
            navigate("/verify-email", { state: { username: form.username, email: form.email } });
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <MobileContainer>
            <Header />
            <main className="flex-1 px-6 pt-4 pb-8 flex flex-col justify-between">
                <div>
                    <p className="text-center text-xs font-semibold text-navy tracking-wide">
                        Trade Time, Grow Minds.
                    </p>
                    <h1 className="mt-4 text-3xl font-extrabold text-navy leading-tight">
                        Discover more <br />
                        than <span className="text-accentDark">5000+</span> <br />
                        <span className="text-accentDark border-b-4 border-accent pb-1 inline-block">
              Skills
            </span>
                    </h1>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                        {error && (
                            <div role="alert" className="p-3 text-xs text-red-600 bg-red-50 rounded-lg border border-red-200">
                                {error}
                            </div>
                        )}

                        <div className="flex items-center gap-3 border-b border-gray-300 py-2">
                            <Mail className="w-5 h-5 text-navy shrink-0" />
                            <input
                                type="email"
                                required
                                aria-label="University Email"
                                placeholder="university email (.edu)"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                className="w-full bg-transparent outline-none text-sm text-navy placeholder:text-gray-500"
                            />
                        </div>

                        <div className="flex items-center gap-3 border-b border-gray-300 py-2">
                            <User className="w-5 h-5 text-navy shrink-0" />
                            <input
                                type="text"
                                required
                                aria-label="Username"
                                placeholder="userName"
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                className="w-full bg-transparent outline-none text-sm text-navy placeholder:text-gray-500"
                            />
                        </div>

                        <div className="flex items-center gap-3 border-b border-gray-300 py-2">
                            <Lock className="w-5 h-5 text-navy shrink-0" />
                            <input
                                type="password"
                                required
                                minLength={6}
                                aria-label="Password"
                                placeholder="Password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                className="w-full bg-transparent outline-none text-sm text-navy placeholder:text-gray-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-6 py-3 rounded-lg bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition disabled:opacity-60"
                        >
                            {loading ? "Creating Account..." : "SignUp"}
                        </button>
                    </form>

                    <p className="text-center text-xs text-gray-500 mt-4">
                        Already have an account?{" "}
                        <Link to="/login" className="text-primary font-semibold hover:underline">
                            Login
                        </Link>
                    </p>
                </div>
            </main>

            <footer className="bg-navy text-white px-6 py-5">
                <p className="font-bold text-sm">PeerPath Campus Network</p>
                <p className="text-[11px] text-gray-300 mt-1">
                    Verified student-to-student skill exchange powered by Time Credits.
                </p>
            </footer>
        </MobileContainer>
    );
}
