
import { useLocation, useNavigate, useParams } from "react-router-dom";
import swal from "sweetalert2";
import { toast } from "react-toastify";
import { useState } from "react";

export default function Checkout() {
    const { userid } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [bookingid, setbookingid] = useState(0);
    const token = localStorage.getItem("token");

    const selectedseats = location.state?.data || [];
    const noofseats = selectedseats.length;
    const price = 190;
    const amount = price * noofseats;

    async function logout() {
        const result = await swal.fire({
            title: "Are you sure?",
            text: "You will be logged out of your account!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, Logout",
            cancelButtonText: "cancel"
        });

        if (result.isConfirmed) {
            localStorage.removeItem("token");
            toast.success("Logged out successfully");
            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 500);
        }
    }

    async function createbooking() {
        try {
            const response = await fetch(
                `http://localhost:5000/booking/${userid}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        seats: selectedseats,
                        price: amount
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Booking creation failed");
            }

            setbookingid(data.bookingid);
            return data.bookingid;
        } catch (err) {
            toast.error(err.message);
            console.error("Booking error:", err);
            return null;
        }
    }

    async function proceedpayment() {
        try {
            if (noofseats == 0) {
                toast.error("Please select seats first");
                return;
            }

            const id = await createbooking();

            if (!id) return;

            const response = await fetch(
                `http://localhost:5000/payment/${userid}/${id}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        seats: selectedseats,
                        amount: amount * 100,
                        noofseats
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Payment session creation failed");
            }

            if (!data.url) {
                throw new Error("Stripe did not return a session URL");
            }

            window.location.href = data.url;
        } catch (err) {
            toast.error(err.message);
            console.log("Payment error:", err);
        }
    }

    async function cancelpayment() {
        const result = await swal.fire({
            title: "Are you sure?",
            text: "You want to cancel the booking!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, Cancel Booking",
            cancelButtonText: "Back to checkout"
        });

        if (result.isConfirmed) {
            const response = fetch(
                `http://localhost/5000/booking//${bookingid}${userid}`,
                {
                    methods: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            console.log("Checking response...");

            if (!response) {
                toast.error("Unable to process booking kindly excuse!");
                return;
            }

            const data = await response.json();

            if (data.message == "Booking deleted!") {
                toast.error("Booking cancelled!");
                setTimeout(() => {
                    navigate(`/booking/user/${userid}`, { replace: true });
                }, 500);
            }
        }
    }


return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 md:px-8">
        <div className="mx-auto max-w-5xl">
            <header className="mb-10 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 px-5 py-5 md:px-8">
                <div>
                    <h1 className="text-2xl font-bold md:text-3xl">
                        Checkout
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Review your seats before payment
                    </p>
                </div>

                <button
                    type="button"
                    onClick={logout}
                    className="rounded-xl border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                >
                    Logout
                </button>
            </header>

            <main className="mx-auto max-w-2xl">
                <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl shadow-black/20">
                    <div className="border-b border-slate-800 px-6 py-6 md:px-8">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-2xl">
                            🎟️
                        </div>

                        <h2 className="text-xl font-bold md:text-2xl">
                            Review Your Booking
                        </h2>

                        <p className="mt-2 text-sm text-slate-400">
                            Check your selected seats and total amount.
                        </p>
                    </div>

                    <div className="space-y-6 p-6 md:p-8">
                        <div>
                            <p className="mb-3 text-sm font-medium text-slate-400">
                                Selected Seats
                            </p>

                            <div className="flex flex-wrap gap-2">
                                {selectedseats.length > 0 ? (
                                    selectedseats.map((seat) => (
                                        <span
                                            key={seat}
                                            className="rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3 py-2 text-sm font-semibold text-indigo-300"
                                        >
                                            {seat}
                                        </span>
                                    ))
                                ) : (
                                    <p className="text-sm text-slate-500">
                                        No seats selected
                                    </p>
                                )}
                            </div>

                            <p className="mt-3 text-sm text-slate-400">
                                {noofseats} seat(s) selected
                            </p>
                        </div>

                        <div className="border-t border-slate-800" />

                        <div className="space-y-4">
                            <div className="flex justify-between gap-4 text-slate-300">
                                <span>Price per seat</span>
                                <span>₹{price}</span>
                            </div>

                            <div className="flex justify-between gap-4 text-slate-300">
                                <span>Number of seats</span>
                                <span>{noofseats}</span>
                            </div>

                            <div className="border-t border-dashed border-slate-700 pt-4">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-lg font-semibold">
                                        Total Amount
                                    </span>
                                    <span className="text-2xl font-bold text-indigo-400">
                                        ₹{amount}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 pt-2">
                            <button
                                type="button"
                                onClick={proceedpayment}
                                disabled={noofseats === 0}
                                className="w-full rounded-xl bg-indigo-500 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Proceed to Payment →
                            </button>

                            <button
                                type="button"
                                onClick={cancelpayment}
                                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 font-medium text-slate-300 transition hover:bg-slate-700"
                            >
                                Cancel Payment
                            </button>
                        </div>

                        <p className="text-center text-xs text-slate-500">
                            You will continue to the payment provider to complete your booking.
                        </p>
                    </div>
                </section>
            </main>
        </div>
    </div>
);
    
}
