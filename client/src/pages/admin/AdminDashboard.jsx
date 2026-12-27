import { useEffect, useState } from "react";
import {
    Users,
    Clock,
    GraduationCap,
    Trash2,
    ShieldCheck,
    AlertTriangle,
    BookCheck,
    Coins,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [dangerChats, setDangerChats] = useState([]);
    const [tab, setTab] = useState("pending"); // "pending" | "all" | "danger"
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = async (activeTab = tab) => {
        try {
            setLoading(true);
            setError("");
            const statsRes = await api.get("/admin/stats");
            setStats(statsRes.data);

            if (activeTab === "danger") {
                const dangerRes = await api.get("/admin/danger-chats");
                setDangerChats(dangerRes.data);
            } else {
                const usersRes = await api.get(
                    activeTab === "pending" ? "/admin/users?pending=true" : "/admin/users"
                );
                setUsers(usersRes.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Admin access required.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && user.role !== "admin") {
            navigate("/");
            return;
        }
        loadData(tab);
    }, [tab, user]);

    const handleApprove = async (id) => {
        try {
            await api.patch(`/admin/users/${id}/approve`);
            loadData(tab);
        } catch {
            alert("Failed to approve user.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to remove this user?")) return;
        try {
            await api.delete(`/admin/users/${id}`);
            loadData(tab);
        } catch {
            alert("Failed to delete user.");
        }
    };

    const statCards = stats
        ? [
            { label: "Total Students", value: stats.totalUsers, icon: Users, color: "text-primary bg-indigo-50" },
            { label: "Pending Approval", value: stats.pendingApproval, icon: Clock, color: "text-amber-700 bg-amber-50" },
            { label: "Completed Classes", value: stats.completedClasses ?? 0, icon: BookCheck, color: "text-emerald-700 bg-emerald-50" },
            { label: "Moved Credits", value: stats.movedCredits ?? 0, icon: Coins, color: "text-accent bg-sky-50" },
            { label: "Active Mentors", value: stats.totalMentors, icon: GraduationCap, color: "text-violet-600 bg-violet-50" },
            { label: "Danger Chats", value: stats.dangerChatsCount ?? 0, icon: AlertTriangle, color: "text-red-600 bg-red-50" },
        ]
        : [];

    return (
        <MobileContainer wide>
            <Header />
            <main className="flex-1 px-5 md:px-8 pb-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2 mb-6">
                    <div>
                        <p className="text-xs font-semibold text-primary uppercase tracking-wider flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" /> Admin Control Panel
                        </p>
                        <h1 className="text-2xl font-extrabold text-navy mt-1">PeerPath Dashboard</h1>
                    </div>

                    <div className="inline-flex bg-white p-1 rounded-xl border border-gray-200 self-start">
                        <button
                            onClick={() => setTab("pending")}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                tab === "pending" ? "bg-primary text-white" : "text-gray-500 hover:text-navy"
                            }`}
                        >
                            Pending Users
                        </button>
                        <button
                            onClick={() => setTab("all")}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                tab === "all" ? "bg-primary text-white" : "text-gray-500 hover:text-navy"
                            }`}
                        >
                            All Students
                        </button>
                        <button
                            onClick={() => setTab("danger")}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                                tab === "danger" ? "bg-red-600 text-white" : "text-red-600 hover:bg-red-50"
                            }`}
                        >
                            <AlertTriangle className="w-3.5 h-3.5" /> Danger Chats
                        </button>
                    </div>
                </div>

                {error && (
                    <div role="alert" className="p-4 mb-6 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
                        {error}
                    </div>
                )}

                {/* Stats Grid */}
                {stats && (
                    <section className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                        {statCards.map((card) => {
                            const Icon = card.icon;
                            return (
                                <div
                                    key={card.label}
                                    className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3"
                                >
                                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 font-medium">{card.label}</p>
                                        <p className="text-xl font-extrabold text-navy">{card.value}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                )}

                {/* Content Table */}
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-navy">
                            {tab === "danger"
                                ? "Flagged / Danger Chats"
                                : tab === "pending"
                                    ? "Pending Approval Queue"
                                    : "Registered Students"}
                        </h2>
                        <span className="text-xs text-gray-500">
              {tab === "danger" ? `${dangerChats.length} flagged` : `${users.length} users`}
            </span>
                    </div>

                    {loading ? (
                        <div className="p-8 text-center text-xs text-gray-500">Loading...</div>
                    ) : tab === "danger" ? (
                        dangerChats.length === 0 ? (
                            <div className="p-10 text-center text-xs text-gray-500">
                                No flagged messages detected. Platform is safe!
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-red-50/60 text-red-700 uppercase text-[11px]">
                                    <tr>
                                        <th className="px-5 py-3">Sender</th>
                                        <th className="px-5 py-3">Receiver</th>
                                        <th className="px-5 py-3">Message</th>
                                        <th className="px-5 py-3">Flag Reason</th>
                                        <th className="px-5 py-3">Date</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                    {dangerChats.map((msg) => (
                                        <tr key={msg._id} className="hover:bg-red-50/30">
                                            <td className="px-5 py-3.5 font-bold text-navy">
                                                {msg.senderId?.fullName || msg.senderId?.username || "Unknown"}
                                            </td>
                                            <td className="px-5 py-3.5 text-gray-600">
                                                {msg.receiverId?.fullName || msg.receiverId?.username || "Unknown"}
                                            </td>
                                            <td className="px-5 py-3.5 text-gray-700 max-w-xs truncate">{msg.text}</td>
                                            <td className="px-5 py-3.5">
                          <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-bold text-[10px]">
                            {msg.flagReason || "Policy violation"}
                          </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-gray-500">
                                                {new Date(msg.createdAt).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )
                    ) : users.length === 0 ? (
                        <div className="p-10 text-center text-xs text-gray-500">
                            {tab === "pending" ? "No pending users to approve." : "No students found."}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-bgLight text-gray-500 uppercase text-[11px]">
                                <tr>
                                    <th className="px-5 py-3">Student</th>
                                    <th className="px-5 py-3">Email</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Skills</th>
                                    <th className="px-5 py-3 text-right">Actions</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                {users.map((u) => (
                                    <tr key={u._id} className="hover:bg-gray-50/70">
                                        <td className="px-5 py-3.5">
                                            <p className="font-bold text-navy">{u.fullName || u.username}</p>
                                            <p className="text-[11px] text-gray-500">{u.majorRole || "—"}</p>
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-600">{u.email}</td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex flex-wrap gap-1">
                          <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                              }`}
                          >
                            {u.isVerified ? "Verified" : "Unverified"}
                          </span>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                        u.isAdminApproved ? "bg-indigo-50 text-primary" : "bg-amber-50 text-amber-700"
                                                    }`}
                                                >
                            {u.isAdminApproved ? "Approved" : "Pending"}
                          </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-500">{u.mySkills?.length || 0} taught</td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                {!u.isAdminApproved && (
                                                    <button
                                                        onClick={() => handleApprove(u._id)}
                                                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition"
                                                    >
                                                        Approve
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(u._id)}
                                                    aria-label="Delete user"
                                                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </MobileContainer>
    );
}
