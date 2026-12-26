
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000/");


export default function Success() {
    const { userid, bookingid } = useParams();
    const navigate = useNavigate();
    const[bookedseats, setbookedseats] = useState([]);
    const noofbooked = bookedseats.length;
    const token = localStorage.getItem("token");

    useEffect(() => {
         async function getbooking () {
            try {
                const response = await fetch(
                    `http://localhost:5000/booking/${bookingid}/${userid}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );
                console.log("Checking response....");
                if (!response.ok) {
                    throw new Error("Failed to delete booking");
                }

                const data = await response.json();

                console.log("Setting seats....");

                return data;
            } catch (error) {
                console.error("Booking deletion error:", error);
                throw error;
            }
        }

        async function updatebooking(seats) {
            try {
                const response = await fetch(
                    `http://localhost:5000/booking/${bookingid}/${userid}`,
                    {
                        method: "PUT",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to update booking");
                }

                const bookedseats = seats.flatMap((row) => Array.isArray(row.seats) ? row.seats : JSON.parse(row.seats));

                setbookedseats(bookedseats);

                socket.emit("bookingconfirmed", {
                    userid,
                    seats: bookedseats
                });
            } catch (error) {
                console.error("Booking update error:", error);
            }
        }

        getbooking().then((data) => updatebooking(data)).catch((error) => console.error("Cancellation error", error));
    }, [bookingid, userid, token]);


return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
        <main className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black/30">
            <div className="px-6 py-10 text-center sm:px-10">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10">
                    <svg
                        className="h-10 w-10 text-emerald-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="m5 12 4 4L19 6" />
                    </svg>
                </div>

                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
                    Payment Confirmed
                </p>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Payment Successful!
                </h1>

                <p className="mt-4 leading-7 text-slate-400">
                    Your payment has been confirmed. Your booking is ready.
                </p>

                <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950 p-5 text-left">
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-slate-400">
                            Booking reference
                        </span>
                        <span className="break-all text-sm font-semibold text-slate-200">
                            {bookingid}
                        </span>
                    </div>

                    <div className="my-4 border-t border-slate-800" />

                    <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-slate-400">
                            Seats booked
                        </span>
                        <span className="text-xl font-bold text-emerald-400">
                            {noofbooked}
                        </span>
                    </div>

                    {bookedseats.length > 0 && (
                        <div className="mt-4">
                            <p className="mb-3 text-sm text-slate-400">
                                Your seats
                            </p>

                            <div className="flex flex-wrap gap-2">
                                {bookedseats.map((seat) => (
                                    <span
                                        key={seat}
                                        className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-300"
                                    >
                                        {seat}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate(`/booking/user/${userid}`, {
                            state: {
                                bookedseats: bookedseats,
                                action: "booked",
                                noofseatsbooked: noofbooked,
                                replace: "/"
                            }
                        })
                    }
                    className="mt-8 w-full rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                    Go to Booking →
                </button>

                <p className="mt-4 text-xs text-slate-500">
                    Thank you for your booking.
                </p>
            </div>
        </main>
    </div>
);

}
