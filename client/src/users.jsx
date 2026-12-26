import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import swal from "sweetalert2";

export default function Users() {


    const [users, setusers] = useState([]);
    const [message, setmessage] = useState("");
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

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

    async function getusers()
    {
        try
        {
            const response = await fetch(`http://localhost:5000/users/`,{
            headers : {"Authorization" : `Bearer ${token}`}
            });

            if(!response.ok)
            {
                setmessage("Unable to fetch users");
                navigate("/login", {replace :true})
                return;
            }

            const users = await response.json();

            setusers(Array.isArray(users) ? users : [users]);
        }
        catch(err)
        {
            setmessage("Unable to fetch users!");
            console.log(err.message);
            return;
        }
    }

    useEffect(() => {
        getusers();
    }, []);

    return (
        <div className="container py-4">
        <div className="d-flex  flex-column justify-content-center align-items-center bg-grey mb-4">
             <nav className="navbar bg-light px-4">
                    <span className="navbar-brand">Users</span>
                    <button
                        type="button"
                        className="btn btn-outline-danger ms-auto"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </nav>
        </div>

        <div>
            {users.map ((user) =>  (
                <div className= "col-md-6 col-lg-4" key={user.id}>
                    <div className="card h-100">
                        <div className="card-body">
                            <h5 className="card-title">{user.name}</h5>
                            <p className="card-text">{user.email}.</p>
                            <button className="btn btn-primary me-2" onClick={() => navigate(`/tasks/user/${user.id}`)}>Tasks</button>
                    </div>
                </div>
                </div>
            ))}
        </div>
        <div>
            <p className="mt-3">{message}</p>
        </div>
</div>
    )
}