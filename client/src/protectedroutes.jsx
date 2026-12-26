import { Outlet, Navigate} from "react-router-dom";

export default function Protectedroutes() {

    const token = localStorage.getItem('token');
    
    if(!token)
    {
        return <Navigate to="/login"></Navigate>;
        
    }

    return <Outlet/>;
}