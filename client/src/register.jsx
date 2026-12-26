import "bootstrap/dist/css/bootstrap.min.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";


export default function Register() {

    const navigate = useNavigate();

    const [email, setemail] = useState("");
    const[name, setname] = useState("");
    const [password, setpassword] = useState("");
    const [phone , setphone] = useState("");
    const [message, setmessage] = useState("");

    async function submitregister(event) {
        setmessage("");
        event.preventDefault();
        
        try
        {
            const response = await fetch("http://localhost:5000/register",
            {
                method : "POST",
                headers: { "Content-Type" : "application/json" },
                body : JSON.stringify({
                    name : name,
                    email :email,
                    password :password,
                    phone :phone
                })
            }
        );

        
        const data = await response.json();

        if(data.message == "User already available")
        {
            setmessage("User already available !");
            return;
        } 

        if(!response.ok)
        {
            setmessage("Registration failed");
            return;
        }

        if (data.message == "User Created")
        {
            toast.success("Reigistration successfull !");
            setTimeout(() => {
                navigate("/login");
            }, 500);
            
            return;
        }

        }
        catch(err)
        {
            setmessage("Registration failed");
            console.log(err.message)
            return;
        }
    }


return (
    <div className="flex min-h-screen items-center justify-center bg-violet-300 px-4 py-8 text-white">
        <div className="w-full max-w-md rounded-xl border border-gray-800 bg-gray-800 p-6 shadow-xl sm:p-8">
            <div className="mb-7 text-center">
                <h1 className="text-3xl font-bold tracking-tight">
                    Create Account
                </h1>
                <p className="mt-2 text-sm text-gray-400">
                    Register to get started
                </p>
            </div>

            <form onSubmit={submitregister}>
                <div className="mb-5">
                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-200">
                        Name
                    </label>
                    <input
                        id="name"
                        placeholder="Enter your name"
                        type="text"
                        className="w-full rounded-lg border border-gray-700 bg-black px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                        value={name}
                        onChange={(event) => setname(event.target.value)}
                    />
                </div>

                <div className="mb-5">
                    <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-200">
                        Email
                    </label>
                    <input
                        id="email"
                        placeholder="Enter your email"
                        type="email"
                        className="w-full rounded-lg border border-gray-700 bg-black px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                        value={email}
                        onChange={(event) => setemail(event.target.value)}
                    />
                </div>

                <div className="mb-5">
                    <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-200">
                        Password
                    </label>
                    <input
                        id="password"
                        placeholder="Enter your password"
                        type="password"
                        className="w-full rounded-lg border border-gray-700 bg-black px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                        value={password}
                        onChange={(event) => setpassword(event.target.value)}
                    />
                </div>

                <div className="mb-5">
                    <label htmlFor="phone" className="mb-2 block text-sm font-medium text-gray-200">
                        Phone
                    </label>
                    <input
                        id="phone"
                        placeholder="Enter your phone number"
                        type="tel"
                        className="w-full rounded-lg border border-gray-700 bg-black px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                        value={phone}
                        onChange={(event) => setphone(event.target.value)}
                    />
                </div>

                {message && (
                    <p className="mb-4 text-sm text-red-400" role="alert">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    Create Account
                </button>

                <div className="my-6 border-t border-gray-800" />

                <p className="text-center text-sm text-gray-400">
                    Already have an account?{" "}
                    <button
                        type="button"
                        className="font-semibold text-blue-400 hover:text-blue-300"
                        onClick={() => navigate("/login")}
                    >
                        Login
                    </button>
                </p>
            </form>
        </div>
    </div>
);

}