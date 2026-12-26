
import { useState } from "react";
import { useEffect } from "react";
import { replace, useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000/");

export default function Cancel() {

    const [seats, setseats] = useState([]);
    const { userid, bookingid } = useParams();
    const navigate = useNavigate();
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

                setseats(data);
                return data;
            } catch (error) {
                console.error("Booking deletion error:", error);
                throw error;
            }
        }

        async function deleteBooking(seats) {
            try {
                const response = await fetch(
                    `http://localhost:5000/booking/${bookingid}/${userid}`,
                    {
                        method: "DELETE",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to delete booking");
                }

                if(!seats || seats.length == 0)
                {
                    return[];
                }

                const bookedseats = seats.flatMap((row) => Array.isArray(row.seats) ? row.seats : JSON.parse(row.seats));

                bookedseats.forEach((seat) => {
                    socket.emit("selectedseat" , {
                        selectedseat : seat,
                        action: "deselect"
                    });
                });

                setseats(bookedseats);

                return bookedseats;
            } catch (error) {
                console.error("Booking deletion error:", error);
            }
        }

        getbooking().then((data) => deleteBooking(data)).catch((error) => console.error("CAncellation error",error));
    }, [bookingid, userid, token]);

   
return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
        <main className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black/30">
            <div className="px-6 py-10 text-center sm:px-10">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-amber-400/30 bg-amber-500/10">
                    <svg
                        className="h-10 w-10 text-amber-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                    </svg>
                </div>

                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">
                    Payment Not Completed
                </p>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Payment Cancelled
                </h1>

                <p className="mt-4 leading-7 text-slate-400">
                    Your payment was cancelled. You can return to your booking
                    and select seats again if needed.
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

                    <p className="mb-3 text-sm text-slate-400">
                        Seats from this booking
                    </p>

                    <div className="flex flex-wrap gap-2">
                        {seats.length > 0 ? (
                            seats.flatMap((row) =>
                                Array.isArray(row.seats)
                                    ? row.seats
                                    : typeof row.seats === "string"
                                    ? JSON.parse(row.seats)
                                    : []
                            ).map((seat) => (
                                <span
                                    key={seat}
                                    className="rounded-lg border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-sm font-semibold text-amber-300"
                                >
                                    {seat}
                                </span>
                            ))
                        ) : (
                            <span className="text-sm text-slate-500">
                                No seats to display
                            </span>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate(`/booking/user/${userid}`, {
                            state: {
                                bookedseats: seats,
                                action: "cancelled",
                                replace: "/"
                            }
                        })
                    }
                    className="mt-8 w-full rounded-xl bg-indigo-500 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-400"
                >
                    Return to Booking →
                </button>

                <p className="mt-4 text-xs text-slate-500">
                    No successful payment was completed on this screen.
                </p>
            </div>
        </main>
    </div>
);

}
