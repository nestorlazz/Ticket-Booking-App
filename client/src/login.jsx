import "bootstrap/dist/css/bootstrap.min.css";
import { jwtDecode } from "jwt-decode";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";


export default function Login() {

    const navigate = useNavigate();
    
    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");
    const [message, setmessage] = useState("");

    async function submitlogin(event) {
        setmessage("");
        event.preventDefault();
        
        try
        {
            const response = await fetch("http://localhost:5000/login",
            {
                method : "POST",
                headers: { "Content-Type" : "application/json" },
                body : JSON.stringify({
                    email :email,
                    password :password
                })
            }
        );

        
        const data = await response.json();

        if(data.message == "Invalid credentials")
        {
            setmessage("Invalid Credentials");
            return;
        }

        if(data.message == "User not found")
        {
            setmessage("User not found");
            return;
        } 

        if(!response.ok)
        {
            setmessage("Login failed 1");
            return;
        }

        toast.success("Logged in succesfully");

        localStorage.setItem('token', data.token);

        const user = jwtDecode(data.token);

        setTimeout(() => {
            navigate(`/booking/user/${user.id}`);
        });
        return;
        }
        catch(err)
        {
            setmessage("Login failed");
            console.log(err.message)
            return;
        }
    }


return (
    <div className="flex min-h-screen items-center justify-center bg-violet-300 px-4 py-8 text-white">
        <div className="w-full max-w-md rounded-xl border border-gray-800 bg-gray-800 p-6 shadow-xl sm:p-8">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight">
                    Welcome Back
                </h1>
                <p className="mt-2 text-sm text-cyan-400">
                    Sign in to continue to your account
                </p>
            </div>

            <form onSubmit={submitlogin}>
                <div className="mb-5">
                    <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-medium text-gray-200"
                    >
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
                    <label
                        htmlFor="password"
                        className="mb-2 block text-sm font-medium text-gray-200"
                    >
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

                {message && (
                    <p className="mb-4 text-sm text-red-400" role="alert">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    Login
                </button>

                <div className="my-6 border-t border-gray-800" />

                <p className="mb-3 text-center text-sm text-gray-400">
                    New user?
                </p>

                <button
                    type="button"
                    className="w-full rounded-lg border border-gray-700 px-4 py-3 font-semibold text-white transition hover:border-gray-500 hover:bg-gray-900"
                    onClick={() => navigate("/register")}
                >
                    Create an account
                </button>
            </form>
        </div>
    </div>
);

}