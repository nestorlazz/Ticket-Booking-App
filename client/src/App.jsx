
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./Dashboard.jsx";
import Products from "./products.jsx";
import Customers from "./customers.jsx";
import Quotations from "./quotations.jsx";
import Invoices from "./invoices.jsx";
import Login from "./login.jsx";
import Register from "./register.jsx";
import Protectedroutes from "./protectedroutes.jsx";
import Addtask from "./addtask.jsx";
import Updatetask from "./updatetask.jsx";
import Tasks from "./tasks.jsx";
import Users from "./users.jsx";
import Booking from "./booking.jsx";
import Checkout from "./checkout.jsx";
import Cancel from "./cancel.jsx";
import Success from "./success.jsx";
import Profile from "./profile.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        < Route element= {<Protectedroutes />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/quotations" element={<Quotations />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/addtask/:userid" element={<Addtask />} />
            <Route path="/updatetask/:userid/:id" element={<Updatetask />} />
            <Route path="/tasks/user/:userid" element={<Tasks />} />
            <Route path="/users" element={<Users />} />
            <Route path="/booking/user/:userid" element={<Booking />} />
            <Route path="/checkout/user/:userid" element={<Checkout />} />
            <Route path="/success/user/:userid/:bookingid" element={<Success />} />
            <Route path="/cancel/user/:userid/:bookingid" element={<Cancel />} />
            <Route path="/profile/user/:userid" element={<Profile />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}

export default App;
