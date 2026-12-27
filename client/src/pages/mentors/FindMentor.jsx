import { useEffect, useState } from "react";
import { Search, Star, Sparkles, SlidersHorizontal, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import api from "../../services/api";

export default function FindMentor() {
    const navigate = useNavigate();
    const [mentors, setMentors] = useState([]);
    const [q, setQ] = useState("");
    const [minRating, setMinRating] = useState("");
    const [sort, setSort] = useState("rating");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchMentors = async (searchQuery = q, ratingFilter = minRating, sortBy = sort) => {
        try {
            setLoading(true);
            setError("");
            const params = {};
            if (searchQuery.trim()) params.q = searchQuery.trim();
            if (ratingFilter) params.minRating = ratingFilter;
            if (sortBy) params.sort = sortBy;

            const res = await api.get("/mentors", { params });
            setMentors(res.data);
        } catch {
            setError("Could not load mentors. Make sure the server is running.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMentors();
    }, [minRating, sort]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchMentors(q, minRating, sort);
    };

    return (
        <MobileContainer wide>
            <Header />

            <main className="flex-1 px-5 md:px-8 pb-10">
                {/* Hero & Search Bar */}
                <section className="mt-2 mb-6 bg-white rounded-2xl p-5 md:p-7 shadow-sm border border-gray-100">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider">
                        PeerPath Campus Network
                    </p>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-navy mt-1">
                        Find a <span className="text-accent">Peer Mentor</span>
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500 mt-1">
                        Search by course, skill, or student name and book a session using your Time Credits.
                    </p>

                    <form onSubmit={handleSearch} className="mt-5 flex flex-col md:flex-row gap-3">
                        <div className="flex-1 flex items-center gap-2 bg-bgLight border border-gray-200 rounded-xl px-3.5 py-2.5">
                            <Search className="w-4 h-4 text-gray-500 shrink-0" />
                            <input
                                type="text"
                                aria-label="Search mentors or skills"
                                placeholder="Search Python, Calculus, React, or mentor name..."
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                className="w-full bg-transparent text-sm text-navy outline-none"
                            />
                        </div>

                        <div className="flex gap-2">
                            <select
                                aria-label="Minimum Rating"
                                value={minRating}
                                onChange={(e) => setMinRating(e.target.value)}
                                className="bg-bgLight border border-gray-200 rounded-xl px-3 py-2.5 text-xs md:text-sm text-navy outline-none"
                            >
                                <option value="">Any Rating</option>
                                <option value="4">4.0+ Stars</option>
                                <option value="4.5">4.5+ Stars</option>
                            </select>

                            <select
                                aria-label="Sort Mentors"
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                                className="bg-bgLight border border-gray-200 rounded-xl px-3 py-2.5 text-xs md:text-sm text-navy outline-none"
                            >
                                <option value="rating">Top Rated</option>
                                <option value="newest">Newest</option>
                            </select>

                            <button
                                type="submit"
                                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primaryDark text-white text-sm font-semibold transition"
                            >
                                Search
                            </button>
                        </div>
                    </form>
                </section>

                {/* Results */}
                {error && (
                    <div role="alert" className="p-4 mb-5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-48 bg-white rounded-2xl animate-pulse border border-gray-100" />
                        ))}
                    </div>
                ) : mentors.length === 0 ? (
                    <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-gray-200">
                        <SlidersHorizontal className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-sm font-bold text-navy">No mentors found</p>
                        <p className="text-xs text-gray-500 mt-1">
                            Try clearing your filters or searching another course name.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {mentors.map((mentor) => (
                            <article
                                key={mentor._id}
                                onClick={() => navigate(`/mentors/${mentor._id}`)}
                                className="cursor-pointer bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-primary/30 transition flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={
                                                mentor.avatar ||
                                                `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.username}`
                                            }
                                            alt={mentor.fullName || mentor.username}
                                            className="w-12 h-12 rounded-full object-cover border border-gray-200"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <h2 className="text-sm font-bold text-navy truncate">
                                                {mentor.fullName || mentor.username}
                                            </h2>
                                            <p className="text-xs text-gray-500 truncate">
                                                {mentor.majorRole || "University Student"}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-full text-xs font-bold">
                                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                            {mentor.ratingAvg ? mentor.ratingAvg.toFixed(1) : "New"}
                                        </div>
                                    </div>

                                    {mentor.bio && (
                                        <p className="text-xs text-gray-500 mt-3 line-clamp-2 leading-relaxed">
                                            {mentor.bio}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-1.5 mt-4">
                                        {(mentor.mySkills || []).slice(0, 3).map((skill, i) => (
                                            <span
                                                key={i}
                                                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-primary"
                                            >
                        <Sparkles className="w-3 h-3" />
                                                {skill.name} ({skill.level}/20)
                      </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
                                    <span className="text-[11px] text-gray-500">1 Time Credit / session</span>
                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                    View Profile <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>
        </MobileContainer>
    );
}
