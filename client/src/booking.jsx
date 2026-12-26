import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import swal from "sweetalert2";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const socket = io("http://localhost:5000/");

export default function Booking (){   
    
    const { userid } = useParams();

    const [seats, setseats] = useState([]);
    const [noofbooked, setnoofbooked] = useState(0);
    const [noofseats, setnoofseats] = useState(0);
    const [selectedseats, setselectedseats] = useState([]);
    const [disabledseats, setdisabledseats] = useState([]);
    const [mybookedseats, setmybookedseats] = useState([]);
    const [totalbooked , settotalbooked] = useState(0);
    const navigate  = useNavigate();
    const location  = useLocation();
    const bookedseats = location.state;
    const token  = localStorage.getItem("token");
    let user = null;

    try{
        if(token)
        {
            user = jwtDecode(token);
            console.log("User decoded");
        }
    }
     catch(err)
    {
        console.log("Error decoding token ");
    }

     async function logout() {
        
        const result = await swal.fire({
            title :"Are you sure?",
            text : "You will be logged out of your account!",
            icon: "warning",
            showCancelButton : true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6c757d",
            confirmButtonText : "Yes, Logout",
            cancelButtonText : "cancel"
        });

        if(result.isConfirmed)
        {
            localStorage.removeItem("token");
            toast.success("Logged out successfully")
            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 500);
        }
    }


    async function getbooked() {
        try
        {
            const response = await fetch ("http://localhost:5000/booking" , {
                headers : {"Authorization" : `Bearer ${token}`, "Content-Type" : "application/json"}
            });

            console.log("checking response");

            if(!response.ok)
            {
                console.log("Unable to fetch all booked seats");
                return;
            }

            const data = await response.json();

            console.log("Getting all the seats");
            const bookedseats = data.flatMap((rows) => Array.isArray(rows.seats) ? rows.seats : JSON.parse(rows.seats))

            settotalbooked(bookedseats.length);

            setdisabledseats((previous) => [...previous,...bookedseats]);
        }
        catch(err)
        {
            console.log("Error getting all the booked seats ,", err.message);
            return;
        }
    }

    async function getuserbooked() {
        try
        {
            const response = await fetch (`http://localhost:5000/booking/${userid}`, {
                headers : {"Authorization" : `Bearer ${token}`, "Content-Type" : "application/json"}
            });

            console.log("checking response");

            if(!response.ok)
            {
                console.log("Unable to fetch user's booked seats");
                return;
            }

            const data = await response.json();

            console.log("Getting all the seats");
            const bookedseats = data.flatMap((rows) => Array.isArray(rows.seats) ? rows.seats : JSON.parse(rows.seats))

            setmybookedseats((previous) => [...previous,...bookedseats]);
        }
        catch(err)
        {
            console.log("Error getting all the user's booked seats ,", err.message);
            return;
        }
    }

    async function updateseats(noofseats) {
        try{
            const response = await fetch("http://localhost:5000/seats" , {
            method : "PUT",
            headers: {"Authorization" : `Bearer ${token}`,"Content-Type" : "application/json"},
            body : JSON.stringify({seats: noofseats })
        });
        
        if(!response.ok)
        {
            toast.error("Unabke to update seats");
            console.log("seat updation serror",err);
            return;
        }

        const data = await response.json();

        console.log("Checking data....");

        if(data.message == "Seats updated")
        {
            toast.success("Seats updated");
            console.log("seats updated successfully!");
            deployseats(Number(noofseats));
            return;
        }
        }
        catch(err)
        {
            toast.error("Error updating seats");
            console.log("Error updating seats", err);
            return;
        }
    }

    async function getseats() {
       try{
         const response = await fetch("http://localhost:5000/seats",{
            headers: {"Authorization" : `Bearer ${token}`}
        }
        );

        console.log("Checking response...");

        if(!response.ok)
        {
            toast.error("Unabke to fetchseats!");
            console.log("Seats fetching error...",err);
            return;
        }

        console.log("Checking data....");

        const data = await response.json();

        const total = Number(data.seats);

        setnoofseats(total);
        deployseats(total);
        return;
       }
       catch(err)
       {
            toast.error("Error fetching seats!");
            console.log("Error fetching seats..",err);
            return;
       }
    }

    useEffect(() => {

        getseats();
        getbooked();
        if (user?.role === "user") {
        getuserbooked();
    }

        const interval = setInterval(() => {
        getseats();
        getbooked();
    }, 5000);

    return () => clearInterval(interval);
}, []);


    function deployseats(noofseats) {

        console.log("Generating seats from the given value");
        const newseats = Array.from({length: Number(noofseats)}, (_,i) => {
            const number = (i % 20) + 1;
            const letterindex = Math.floor(i / 20);
            const letters = String.fromCharCode(65 + letterindex);
            return (letters + number);
        });

        console.log("Seats generated..");

        setseats(newseats);
        console.log("Seats appended to seats");
    }


    function selectseat(seatid) {
        if(disabledseats.includes(seatid)) return;

        if(selectedseats.includes(seatid))
        {
            setselectedseats((previous)=> previous.filter ((seat) => seat != (seatid)));
            socket.emit("selectedseat", {
                selectedseat : seatid,
                action: "deselect"
            })
            return;
            
        }
        else
        {
            setselectedseats((previous) => [...previous, seatid]);
            socket.emit("selectedseat", {
                selectedseat: seatid,
                action: "select"
            });
            return;
        }
    }

    useEffect(() => {

        console.log("Checking the state array...");
    if(!bookedseats)
    {
        console.log("Empty state array");
    }
    else
    {
        console.log("Checking the noofbookedseats if any ....");
        if(bookedseats?.noofseatsbooked)
        {
            console.log("Setting the no of seats booked....");
            setnoofbooked(bookedseats.noofseatsbooked);
            console.log("Number of seats booked set ,",noofbooked);
        }

        console.log("Checking for booked seats...");
        if(bookedseats?.action == "booked")
        {
            console.log("The seats are booked...");
            console.log("Deselecting booked seats...");
            setselectedseats((previous) => previous.filter((seat) => !bookedseats.bookedseat.includes(seat)));
            console.log("Disabling booked seats..");
            setmybookedseats((previous) => [...previous,...bookedseats.bookedseats]);
        }
       
        else if(bookedseats?.action == "cancelled")
        {
            console.log("Checking cancelled seats..");
            console.log("The seats are cancelled.....");
            console.log("Deselecting the cancelled seats.....");
            setselectedseats((previous) => previous.filter((seat) => !bookedseats.bookedseats.includes(seat)));
        }
    }
    const bookedlistener = (seats) => {
    if (user?.role !== "admin") return;

    console.log("booked seats received by", socket.id);

    toast.success(`${seats.seats.length} seats booked successfully!`, {
        toastId: "bookingconfirmed"
    });
};
     

        const listener = (seat) => {
            
            console.log("data received by", socket.id);

            if(seat.action == "select")
            {
                console.log("Adding the seat to disabled seats...");
                setdisabledseats((previous) => previous.includes(seat.selectedseat) ? previous : [...previous,seat.selectedseat]);
                console.log("Removing the seat from selected seats...");
                setselectedseats((previous) => previous.includes(seat.selectedseat) ? previous.filter((seats) => seats != seat.selectedseat) : previous);
            }

            if(seat.action == "deselect")
            {
                console.log("Removing the seat from disabled seats...");
                setdisabledseats((previous) => previous.includes(seat.selectedseat) ? previous.filter((seats) => seats != seat.selectedseat) : previous);
            }
        }
        socket.on("sendselectedseat", listener);
        socket.on("bookingconfirmed", bookedlistener);
        return (() => {
            console.log("connection disabled from ", socket.id);
            socket.off("sendselectedseat", listener);
            socket.off("bookingconfirmed", bookedlistener);
        })

    }, []);


    
    
return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900 px-6 py-5 md:px-10">
            <div>
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                    Book Seats
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                    Select your seats and manage your booking
                </p>
            </div>

            <div className="flex items-center gap-3">
                {user?.role === "user" && (
                    <button
                        type="button"
                        onClick={() => navigate(`/profile/user/${userid}`)}
                        className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 font-medium text-slate-200 transition hover:bg-slate-700"
                    >
                        👤 Profile
                    </button>
                )}

                <button
                    type="button"
                    onClick={logout}
                    className="rounded-xl border border-red-500/40 px-4 py-2.5 font-medium text-red-400 transition hover:bg-red-500/10"
                >
                    Logout
                </button>
            </div>
        </header>

        <main className="mx-auto max-w-[1600px] space-y-8 p-4 md:p-8">
            {/* Admin: Add Seats */}
            {user?.role === "admin" && (
                <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-6">
                    <h2 className="mb-4 text-xl font-semibold">
                        Manage Seating
                    </h2>

                    <form
                        className="flex flex-col gap-4 sm:flex-row sm:items-end"
                        onSubmit={(event) => {
                            event.preventDefault();
                            updateseats(noofseats);
                        }}
                    >
                        <div className="w-full sm:max-w-xs">
                            <label
                                htmlFor="seats"
                                className="mb-2 block text-sm font-medium text-slate-300"
                            >
                                Total number of seats
                            </label>

                            <input
                                id="seats"
                                placeholder="Enter the number of seats"
                                type="number"
                                min="1"
                                step="1"
                                value={noofseats}
                                onChange={(event) =>
                                    setnoofseats(event.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                            />
                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-indigo-500 px-6 py-3 font-semibold text-white transition hover:bg-indigo-400"
                        >
                            Add Seats
                        </button>
                    </form>
                </section>
            )}

            {/* Admin sidebar and seat grid */}
            <div
                className={
                    user?.role === "admin"
                        ? "flex flex-col items-start gap-6 lg:flex-row"
                        : "w-full"
                }
            >
                {user?.role === "admin" && (
                    <aside className="w-full shrink-0 rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:sticky lg:top-6 lg:w-64">
                        <h2 className="mb-5 text-xl font-bold">
                            Seat Dashboard
                        </h2>

                        <div className="space-y-4">
                            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                                <p className="text-sm text-slate-400">
                                    Total Seats
                                </p>
                                <p className="mt-2 text-3xl font-bold text-indigo-400">
                                    {noofseats}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                                <p className="text-sm text-slate-400">
                                    Booked Seats
                                </p>
                                <p className="mt-2 text-3xl font-bold text-rose-400">
                                    {totalbooked}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                                <p className="text-sm text-slate-400">
                                    Available Seats
                                </p>
                                <p className="mt-2 text-3xl font-bold text-emerald-400">
                                    {Math.max(0, noofseats - totalbooked)}
                                </p>
                            </div>
                        </div>
                    </aside>
                )}


                <section className="min-w-0 flex-1 rounded-2xl border border-slate-800 bg-slate-900 p-4 md:p-6">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-bold">
                                Available Seats
                            </h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Choose your preferred seats below
                            </p>
                        </div>

                        <span className="rounded-full bg-slate-800 px-3 py-1.5 text-sm text-slate-300">
                            {seats.length} seats
                        </span>
                    </div>

                    <div className="mb-6 flex flex-wrap gap-4 text-sm text-slate-300">
                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded bg-slate-700" />
                            Available
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded bg-indigo-500" />
                            Selected
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded bg-rose-500" />
                            Booked / Unavailable
                        </div>
                    </div>
                    <div className="max-w-full overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 md:p-5">
                        <div className="mx-auto mb-8 max-w-2xl rounded-lg border border-slate-700 bg-slate-800 py-3 text-center text-sm font-semibold tracking-[0.3em] text-slate-300">
                            SCREEN / FRONT
                        </div>

                        <div className="grid w-max grid-cols-[repeat(10,minmax(44px,1fr))] gap-2 sm:grid-cols-[repeat(10,minmax(52px,1fr))] sm:gap-3">
                            {seats.map((seatid) => {
                                const isMine = mybookedseats.includes(seatid);
                                const isDisabled = disabledseats.includes(seatid);
                                const isSelected = selectedseats.includes(seatid);

                                return (
                                    <button
                                        key={seatid}
                                        type="button"
                                        title={seatid}
                                        disabled={
                                            isDisabled ||
                                            isMine ||
                                            user?.role === "admin"
                                        }
                                        onClick={() => selectseat(seatid)}
                                        className={`flex h-11 w-11 items-center justify-center rounded-lg border text-xs font-semibold transition sm:h-12 sm:w-[52px] sm:text-sm ${
                                            isMine || isDisabled
                                                ? "cursor-not-allowed border-rose-500/30 bg-rose-500/15 text-rose-300"
                                                : isSelected
                                                ? "border-indigo-400 bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                                                : user?.role === "admin"
                                                ? "cursor-not-allowed border-slate-700 bg-slate-800 text-slate-400"
                                                : "border-slate-700 bg-slate-800 text-slate-200 hover:border-indigo-400 hover:bg-indigo-500/20"
                                        }`}
                                    >
                                        {seatid}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* User booking summary */}
                    {user?.role === "user" && (
                        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
                            <p className="text-sm text-slate-400">
                                Selected seats
                            </p>

                            <p className="mt-2 break-words font-medium text-indigo-300">
                                {selectedseats.join(", ") || "No seats selected"}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                                <span className="text-sm text-slate-400">
                                    {selectedseats.length} seat(s) selected
                                </span>

                                <button
                                    type="button"
                                    disabled={selectedseats.length === 0}
                                    onClick={() => {
                                        navigate(`/checkout/user/${userid}`, {
                                            state: { data: selectedseats },
                                        });
                                    }}
                                    className="rounded-xl bg-indigo-500 px-6 py-3 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Continue to Booking →
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </main>
    </div>
);

}

