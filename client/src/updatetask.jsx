import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import swal from "sweetalert2";

export default function Updatetask() {

    const { userid } = useParams();
    const { id } = useParams();

    const navigate = useNavigate();

    const [title, settitle] = useState("");
    const[description, setdescription] = useState("");
    const [starttime, setstarttime] = useState("");
    const[endtime, setendtime] = useState("");
    const [message, setmessage] = useState("");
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

    async function gettask(id){
        try
        {
            const response = await fetch(`http://localhost:5000/tasks/${userid}/${id}`,{
            headers : {"Authorization" : `Bearer ${token}`}
            });

            if(!response.ok)
            {
                setmessage("Unable to fetch task");
                return;
            }

            const data = await response.json();

            if(data.message == "Task not found")
            {
                setmessage("Task not found");
                return;
            }

            settitle(data.title);
            setdescription(data.description || "");
            setstarttime(new Date(data.starttime).toLocaleString("sv-SE", {
            timeZone: "Asia/Kolkata"
            }).replace(" ", "T").slice(0, 16));

            setendtime(new Date(data.endtime).toLocaleString("sv-SE", {
            timeZone: "Asia/Kolkata"
            }).replace(" ", "T").slice(0, 16));
        }
        catch(err)
        {
            setmessage("Unable to fetch task!");
            console.log(err.message);
            return;
        }
    }

    useEffect(() => {
        gettask(id);
    }, [id])

    async function submittask(event) {
        setmessage("");
        event.preventDefault();
        
        try
        {
            const response = await fetch(`http://localhost:5000/tasks/${userid}/${id}`,
            {
                method : "PUT",
                headers: { "Authorization" : `Bearer ${token}`,"Content-Type" : "application/json" },
                body : JSON.stringify({
                    title : title,
                    description : description,
                    starttime: new Date(starttime).toISOString(),
                    endtime: new Date(endtime).toISOString()
                })
            }
        );

        
        const data = await response.json();

        if(!response.ok)
        {
            setmessage("Unable to update task !");
            return;
        }

        if (data.message == "Task updated")
        {
            setmessage("Task updated successfully");
            //navigate("/tasks");
            return;
        }

        }
        catch(err)
        {
            setmessage("Unable to update task !");
            console.log(err.message)
            return;
        }
    }

return(
    <div className="d-flex vh-100 justify-content-center align-items-center bg-grey">
        <div className="p-3 bg-white w-25">
             <nav className="navbar bg-light px-4">
                    <span className="navbar-brand">Update Task</span>
                    <button
                        type="button"
                        className="btn btn-outline-danger ms-auto"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </nav>
            <form onSubmit={submittask}>
                <div className="mb-3 ">
                    <label htmlFor="title">Title</label>
                    <input placeholder="Enter task title" type = "text" className="form-control" value = {title} onChange={(event) => settitle(event.target.value)} required></input>
                </div>
                <div className="mb-3 ">
                    <label htmlFor="description">Description</label>
                    <input placeholder="Enter task description (optional)" type = "text" className="form-control" value = {description} onChange={(event) => setdescription(event.target.value)}></input>
                </div>
                <div className="mb-3 ">
                    <label htmlFor="starttime">Start Time</label>
                    <input  type = "datetime-local" className="form-control" value = {starttime} onChange={(event) => setstarttime(event.target.value)} required></input>
                </div>
                <div className="mb-3 ">
                    <label htmlFor="endtime">End Time</label>
                    <input  type = "datetime-local" min = {starttime} className="form-control" value = {endtime} onChange={(event) => setendtime(event.target.value)} required></input>
                </div>
                <button className="btn btn-success">Update Task</button>
                <button className="btn btn-primary me-2 m-2" onClick={() => navigate(`/tasks/user/${userid}`)}>Go to Tasks</button>
                <p className="mt-3">{message}</p>
            </form>
        </div>
    </div>

);
}