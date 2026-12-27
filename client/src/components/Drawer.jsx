import { X, MessageSquare, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Drawer({ isOpen, onClose }) {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    if (!isOpen) return null;

    const goTo = (path) => {
        navigate(path);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
            <div className="w-72 max-w-[85vw] bg-bgLight h-full shadow-2xl flex flex-col justify-between p-6 relative">
                <div>
                    <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                        <span className="font-bold text-lg text-primary">PeerPath</span>
                        <button
                            onClick={onClose}
                            aria-label="Close navigation menu"
                            className="p-1.5 rounded-full hover:bg-gray-200 text-navy"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="mt-6 flex flex-col gap-1">
                        <button
                            onClick={() => goTo("/profile-setup-1")}
                            className="text-left py-3 px-2 border-b border-gray-100 text-navy font-medium hover:text-primary"
                        >
                            My Profile
                        </button>
                        <button
                            onClick={() => goTo("/schedule")}
                            className="text-left py-3 px-2 border-b border-gray-100 text-navy font-medium hover:text-primary"
                        >
                            My Schedule
                        </button>
                        <button
                            onClick={() => goTo("/")}
                            className="text-left py-3 px-2 border-b border-gray-100 text-navy font-medium hover:text-primary"
                        >
                            Main Page
                        </button>
                        {user?.role === "admin" && (
                            <button
                                onClick={() => goTo("/admin")}
                                className="text-left py-3 px-2 border-b border-gray-100 text-primary font-semibold"
                            >
                                Admin Dashboard
                            </button>
                        )}
                    </nav>
                </div>

                <div className="flex items-center justify-between pt-4">
                    {user ? (
                        <button
                            onClick={() => {
                                logout();
                                goTo("/login");
                            }}
                            aria-label="Logout"
                            className="flex items-center gap-2 text-sm text-red-600 font-medium hover:underline"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    ) : (
                        <button
                            onClick={() => goTo("/login")}
                            className="text-sm text-primary font-semibold hover:underline"
                        >
                            Login / SignUp
                        </button>
                    )}

                    {/* دکمه شناور نارنجی چت مطابق فیگما */}
                    <button
                        onClick={() => goTo("/chat")}
                        aria-label="Open Chat"
                        className="w-12 h-12 rounded-full bg-fab text-white flex items-center justify-center shadow-lg hover:opacity-90 transition"
                    >
                        <MessageSquare className="w-5 h-5 fill-white" />
                    </button>
                </div>
            </div>
        </div>
    );
}
