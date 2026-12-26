import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import swal from "sweetalert2";

export default function Profile() {
    const { userid } = useParams();
    const token = localStorage.getItem("token");
    const navigate = useNavigate();
    const [profile, setprofile]= useState([]);
    const [mybookedseats, setmybookedseats] = useState([]);
    let user = null;
    
    try{
        if(token)
        {
            user = jwtDecode(token);
            console.log("User decoded");
        }
    }
    catch(error)
    {
        console.log("Error decoding user,", error.message);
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

    async function getprofile() {
       try{
         const response  =  await fetch("http://localhost:5000/users", {
            headers : {"Authorization" : `Bearer ${token}`, "Content-Type" : "application/json"}
        });

        console.log("Checking response...");
        if(!response.ok)
        {
            toast.error("Unable to get your profile");
            console.log("Unable to get user profile...");
            return;
        }

        const data = await response.json();
        console.log("Checking data....");

        if(data.message == "User not found")
        {
            toast.error("Unable to get your profile....");
            console.log("Unable to get profile....");
            return;
        }

        setprofile(data);
        return;
       }
       catch(err)
       {
        toast.error("Unable to get your profile....");
        console.log("Error finding the user profile...", err.message);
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

            setmybookedseats(bookedseats);
        }
        catch(err)
        {
            console.log("Error getting all the user's booked seats ,", err.message);
            return;
        }
    }

    useEffect(() => {
        getprofile();
        getuserbooked();
    }, []);


   
return (
    <div className="min-h-screen bg-violet-100 px-4 py-6 text-gray-900 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-5xl">
            <header className="mb-8 flex items-center justify-between rounded-2xl bg-gray-950 px-5 py-5 text-white shadow-lg sm:px-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        My Profile
                    </h1>
                    <p className="mt-1 text-sm text-violet-300">
                        Your account and booking details
                    </p>
                </div>

                <button
                    type="button"
                    className="rounded-lg border border-red-400/50 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500 hover:text-white"
                    onClick={logout}
                >
                    Logout
                </button>
            </header>
            <section className="mb-8 overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-md">
                <div className="bg-violet-800 px-6 py-4 text-white">
                    <h2 className="text-lg font-semibold">
                        Personal Information
                    </h2>
                </div>

                <div className="grid gap-5 p-6 sm:grid-cols-2">
                    <div className="rounded-xl bg-violet-50 p-4">
                        <p className="mb-1 text-sm font-medium text-violet-700">
                            Full Name
                        </p>
                        <p className="break-words text-base font-semibold text-gray-900">
                            {profile.name || "—"}
                        </p>
                    </div>

                    <div className="rounded-xl bg-violet-50 p-4">
                        <p className="mb-1 text-sm font-medium text-violet-700">
                            Email Address
                        </p>
                        <p className="break-words text-base font-semibold text-gray-900">
                            {profile.email || "—"}
                        </p>
                    </div>

                    <div className="rounded-xl bg-violet-50 p-4 sm:col-span-2">
                        <p className="mb-1 text-sm font-medium text-violet-700">
                            Phone Number
                        </p>
                        <p className="text-base font-semibold text-gray-900">
                            {profile.phone || "—"}
                        </p>
                    </div>
                </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-md">
                <div className="flex items-center justify-between bg-violet-800 px-6 py-4 text-white">
                    <h2 className="text-lg font-semibold">
                        Booked Seats
                    </h2>

                    <span className="rounded-full bg-violet-600 px-3 py-1 text-sm font-semibold">
                        {mybookedseats.length} seats
                    </span>
                </div>

                <div className="p-6">
                    {mybookedseats.length > 0 ? (
                        <div className="mb-6 flex flex-wrap gap-3">
                            {mybookedseats.map((seat, index) => (
                                <span
                                    key={`${seat}-${index}`}
                                    className="rounded-lg border border-violet-200 bg-violet-100 px-4 py-3 font-semibold text-violet-900 shadow-sm"
                                >
                                    {seat}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-xl bg-violet-50 px-4 py-6 mb-5 text-center text-gray-600">
                            You haven't booked any seats yet.
                        </p>
                    )}

                    <button
                        type="button"
                        className="mt-6 w-full rounded-lg bg-violet-700 px-5 py-3 font-semibold text-white transition hover:bg-violet-800 sm:w-auto"
                        onClick={() => navigate(`/booking/user/${userid}`)}
                    >
                        Back to Booking
                    </button>
                </div>
            </section>
        </div>
    </div>
);

}