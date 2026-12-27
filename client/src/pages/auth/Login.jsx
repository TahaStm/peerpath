import { useState } from "react";
import { User, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ identifier: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            setLoading(true);
            const res = await api.post("/auth/login", form);
            login(res.data.user, res.data.token);
            if (res.data.user.role === "admin") {
                navigate("/admin");
            } else if (!res.data.user.fullName) {
                navigate("/profile-setup-1");
            } else {
                navigate("/");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Invalid credentials.");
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
                            <User className="w-5 h-5 text-navy shrink-0" />
                            <input
                                type="text"
                                required
                                aria-label="Username or Email"
                                placeholder="username or email"
                                value={form.identifier}
                                onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                                className="w-full bg-transparent outline-none text-sm text-navy placeholder:text-gray-500"
                            />
                        </div>

                        <div className="flex items-center gap-3 border-b border-gray-300 py-2">
                            <Lock className="w-5 h-5 text-navy shrink-0" />
                            <input
                                type="password"
                                required
                                aria-label="Password"
                                placeholder="password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                className="w-full bg-transparent outline-none text-sm text-navy placeholder:text-gray-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            aria-label="Login"
                            className="w-full mt-6 py-3 rounded-lg bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition disabled:opacity-60"
                        >
                            {loading ? "Signing in..." : "Login"}
                        </button>
                    </form>

                    <p className="text-center text-xs text-gray-500 mt-4">
                        New to PeerPath?{" "}
                        <Link to="/signup" className="text-primary font-semibold hover:underline">
                            Create an account
                        </Link>
                    </p>
                </div>
            </main>

            <footer className="bg-navy text-white px-6 py-5">
                <p className="font-bold text-sm">PeerPath Campus Network</p>
                <p className="text-[11px] text-gray-300 mt-1">
                    Session tokens stay active for 14 days for campus convenience.
                </p>
            </footer>
        </MobileContainer>
    );
}
