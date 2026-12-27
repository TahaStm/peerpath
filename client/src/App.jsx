import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import SignUp from "./pages/auth/SignUp";
import VerifyEmail from "./pages/auth/VerifyEmail";
import Login from "./pages/auth/Login";
import ProfileSetup1 from "./pages/profile/ProfileSetup1";
import ProfileSetup2 from "./pages/profile/ProfileSetup2";
import AddMySkill from "./pages/profile/AddMySkill";
import AddNeededSkill from "./pages/profile/AddNeededSkill";
import AddTime from "./pages/booking/AddTime";
import GetTime from "./pages/booking/GetTime";
import BookingSuccess from "./pages/booking/BookingSuccess";
import ClassCompleted from "./pages/booking/ClassCompleted";
import MySchedule from "./pages/booking/MySchedule";
import Chat from "./pages/chat/Chat";
import FindMentor from "./pages/mentors/FindMentor";
import MentorProfile from "./pages/mentors/MentorProfile";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AiAssistant from "./components/AiAssistant";
export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<FindMentor />} />
                    <Route path="/mentors/:id" element={<MentorProfile />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/verify-email/:token?" element={<VerifyEmail />} />
                    <Route path="/login" element={<Login />} />

                    {/* Authenticated Student Routes */}
                    <Route
                        path="/profile-setup-1"
                        element={
                            <ProtectedRoute>
                                <ProfileSetup1 />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile-setup-2"
                        element={
                            <ProtectedRoute>
                                <ProfileSetup2 />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/add-my-skill"
                        element={
                            <ProtectedRoute>
                                <AddMySkill />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/add-needed-skill"
                        element={
                            <ProtectedRoute>
                                <AddNeededSkill />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/add-time"
                        element={
                            <ProtectedRoute>
                                <AddTime />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/get-time/:mentorId"
                        element={
                            <ProtectedRoute>
                                <GetTime />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/schedule"
                        element={
                            <ProtectedRoute>
                                <MySchedule />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/booking-success/:id"
                        element={
                            <ProtectedRoute>
                                <BookingSuccess />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/class-completed/:id"
                        element={
                            <ProtectedRoute>
                                <ClassCompleted />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/chat/:peerId?"
                        element={
                            <ProtectedRoute>
                                <Chat />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Only Route */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute adminOnly>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <AiAssistant />
            </BrowserRouter>
        </AuthProvider>
    );
}
