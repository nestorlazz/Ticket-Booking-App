
import "bootstrap/dist/css/bootstrap.min.css";
import { useRef } from "react";
import { useEffect, useState } from "react";
import {  useNavigate, useParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import swal from "sweetalert2";

export default function Tasks() {

    const { userid } = useParams();

    const [tasks, settasks] = useState([]);
    const [message, setmessage] = useState("");
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const ismounted = useRef(false);
    const ismountedid = useRef(null);
    const shownReminders = useRef(new Set());
    let user = null;

    try {
        if (token) {
            user = jwtDecode(token);
            console.log("user decoded", user);
        }
    } catch (err) {
        console.error("Error decoding token", err);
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

    async function getnotifications() {
        try {
            const response = await fetch(
                `http://localhost:5000/notifications/${userid}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                setmessage("No notifications");
                return;
            }

            const notifications = await response.json();
            const currenttime = Date.now();

            for (const notification of notifications) {
                const endtime = new Date(notification.endtime).getTime();

                if (!Number.isFinite(endtime)) {
                    continue;
                }

                const timediff = endtime - currenttime;
                const minutesleft = Math.ceil(timediff / 60000);
                const reminderkey = `${notification.id}-${minutesleft}`;


                if (currenttime >= endtime && !shownReminders.current.has(reminderkey)) {
                    shownReminders.current.add(reminderkey);
                    toast.error(`Reminder: ${notification.title} — TIME'S UP!`);
                    await updatenotification(notification.id);
                    continue;
                }

                if (minutesleft > 0 && minutesleft % 2 === 0 && !shownReminders.current.has(reminderkey)) {
                    shownReminders.current.add(reminderkey);
                    toast.warn(
                        `Reminder: ${notification.title}\n` +
                        `Time remaining: ${minutesleft} minutes`
                    );
                }
            }
        } catch (err) {
            setmessage("Unable to fetch notifications!");
            console.error(err);
        }
        finally{
            if(ismounted.current)
            {
                const now  = new Date();

                const remainingtime = now.getSeconds() * 1000 + now.getMilliseconds();

                const delay = 60000 - remainingtime;

                ismountedid.current = setTimeout(getnotifications, delay);
            }
        }
    }

    useEffect(() => {

        ismounted.current = true;

        getnotifications();

        return () =>{
            ismounted.current = false;
            if(ismountedid.current != null){
            clearTimeout(ismountedid.current);
            }  
        } 
    }, []);

    async function updatenotification(id) {
        try {
            const response = await fetch(
                `http://localhost:5000/notifications/${id}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                setmessage("Unable to update notification");
                return;
            }

            const data = await response.json();

            if (data === "Notified successfully") {
                await deletenotification(id);
            }
        } catch (err) {
            setmessage("Unable to update notification!");
            console.error(err);
        }
    }

    async function deletenotification(id) {
        try {
            const response = await fetch(
                `http://localhost:5000/notifications/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                setmessage("Unable to delete notification");
                return;
            }

            const data = await response.json();

            if (data !== "Notification deleted successfully") {
                setmessage("Notification was not deleted");
            }
        } catch (err) {
            setmessage("Unable to delete notification!");
            console.error(err);
        }
    }

    async function gettasks() {
        try {
            const response = await fetch(`http://localhost:5000/tasks/user/${userid}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 404) {
                navigate("/login", {replace : true});
                return;
            }

            if (!response.ok) {
                setmessage("Unable to fetch tasks");
                return;
            }

            const data = await response.json();
            console.log("Raw task from API:", data[0]);
            console.log(
                "Browser timezone:",
                Intl.DateTimeFormat().resolvedOptions().timeZone
            );

            settasks(data);
        } catch (err) {
            setmessage("Unable to fetch tasks!");
            logout();
            console.error(err);
        }
    }

    useEffect(() => {
        gettasks();
    }, [userid]);

    async function deletetask(taskid) {
        try {
            const response = await fetch(
                `http://localhost:5000/tasks/${userid}/${taskid}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 401) {
                logout();
                return;
            }

            if (!response.ok) {
                setmessage("Unable to delete task");
                return;
            }

            const data = await response.json();

            if (data.message === "Task deleted") {
                settasks((newtasks) =>
                    newtasks.filter((task) => task.id !== taskid)
                );
                setmessage("Task deleted successfully");
            }
        } catch (err) {
            setmessage("Unable to delete task!");
            console.error(err);
        }
    }

    return (
        <div className="container py-4">
            <div className="d-flex flex-column align-items-center bg-grey mb-4">
                {tasks.length === 0 && (
                    <p className="mt-3">Add your first task</p>
                )}

                <nav className="navbar bg-light px-4">
                    <span className="navbar-brand">My Tasks</span>
                    <button
                        type="button"
                        className="btn btn-outline-danger ms-auto"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </nav>

                {user?.role == "admin" && 
                (
                    <>
                    <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => navigate(`/addtask/${userid}`)}
                >
                    Add Task
                </button>
                    </>
                )}
            </div>

            <div>
                <p className="mt-3">{message}</p>
            </div>

            <div className="row g-3">
                {tasks.map((task) => (
                    <div className="col-md-6 col-lg-4" key={task.id}>
                        <div className="card h-100">
                            <div className="card-body">
                                <h5 className="card-title">{task.title}</h5>
                                <p className="card-text">
                                    {task.description}
                                </p>

                                <p className="card-text">
                                    <strong>Start Time: </strong>
                                    {new Date(task.starttime).toLocaleString(
                                        "en-IN",
                                        {
                                            timeZone: "Asia/Kolkata",
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: false
                                        }
                                    )}
                                </p>

                                <p className="card-text">
                                    <strong>End Time: </strong>
                                    {new Date(task.endtime).toLocaleString(
                                        "en-IN",
                                        {
                                            timeZone: "Asia/Kolkata",
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: false
                                        }
                                    )}
                                </p>

                                { user?.role == "admin" && 
                                    (
                                        <>
                                                                        <button
                                    type="button"
                                    className="btn btn-primary me-2"
                                    onClick={() =>
                                        navigate(`/updatetask/${userid}/${task.id}`)
                                    }
                                >
                                    Update Task
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={() => deletetask(task.id)}
                                >
                                    Delete Task
                                </button>
                                        </>
                                    )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
