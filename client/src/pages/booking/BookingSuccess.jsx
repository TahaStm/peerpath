import { useNavigate, useParams } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import ReceiptCard from "../../components/ReceiptCard";
import useBooking from "../../hooks/useBooking";
import { formatDate } from "../../utils/dates";

export default function BookingSuccess() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { booking, error } = useBooking(id);

    return (
        <MobileContainer>
            <div className="print:hidden">
                <Header />
            </div>
            <main className="flex-1 px-6 pb-8">
                {error && (
                    <p role="alert" className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                        {error}
                    </p>
                )}
                {!booking && !error && <p className="text-sm text-gray-500 text-center">Loading...</p>}

                {booking && (
                    <>
                        <ReceiptCard
                            title="Booking Success!"
                            subtitle="Your request was sent to the mentor."
                            amountLabel="Credits for this class"
                            amount={booking.creditsCost}
                            details={[
                                ["Ref Number", booking.refNumber],
                                ["Skill", booking.skillName],
                                ["Mentor", booking.mentor?.fullName || booking.mentor?.username || "Deleted user"],
                                [
                                    "Class Time",
                                    booking.slot
                                        ? `${formatDate(booking.slot.date)}, ${booking.slot.startTime}`
                                        : "-",
                                ],
                            ]}
                        />
                        <p className="mt-4 text-xs text-gray-500 text-center">
                            The credit moves to your mentor after the class is completed.
                        </p>
                        <button
                            onClick={() => navigate("/schedule")}
                            className="mt-5 w-full py-3 rounded-full bg-primary hover:bg-primaryDark text-white font-semibold text-sm transition print:hidden"
                        >
                            My Schedule
                        </button>
                        {booking.mentor && (
                            <button
                                onClick={() => navigate(`/chat/${booking.mentor._id}`)}
                                className="mt-2 w-full py-3 text-primary font-semibold text-sm hover:underline print:hidden"
                            >
                                Message your mentor
                            </button>
                        )}
                    </>
                )}
            </main>
        </MobileContainer>
    );
}
