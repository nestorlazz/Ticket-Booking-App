import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { customerrouter } from "./api/customer.js";
import { productrouter  } from "./api/product.js";
import { quotationrouter } from "./api/quotations.js";
import { invoicerouter } from "./api/invoices.js";
import { registerrouter } from "./api/register.js"
import { loginrouter } from "./api/login.js";
import { taskrouter } from "./api/tasks.js";
import { userrouter } from "./api/users.js";
import { paymentrouter } from "./api/stripepayment.js";
import { bookingrouter } from "./api/booking.js";
import { seatsrouter } from "./api/seats.js";
import jwt from "jsonwebtoken";
import "./api/addnotification.js";
import { notificationrouter } from "./api/notifications.js";

const server = express();
const port  = 5000;
const httpserver = http.createServer(server);
const socketio = new Server(httpserver, {
  cors : {
    origin : "http://localhost:5173",
    methods: ["GET","POST","PUT", "DELETE"]
  }
});

socketio.on("connection", (socket) => {
  console.log("Connection established from " , socket.id);


  socket.on("bookingconfirmed", (seats) => {
    console.log("Bookedseat seats", seats);
    console.log("Checking the booked seats....");

    console.log("broadcasting the seats");

    socket.broadcast.emit("bookingconfirmed", seats);
  });
  socket.on("selectedseat" ,(seat) => {
    console.log("Selected seat", seat);

    console.log("Checking the seats booked....");
   
    console.log("broadcasting the seat....");
    socket.broadcast.emit("sendselectedseat", seat);
  });

   socket.on("disconnect", () => {
      console.log("Connection disconnected", socket.id);
    });

})

server.use(cors());
server.use (express.json());

server.use("/customers",authJWT, customerrouter);
server.use("/products",authJWT, productrouter);
server.use("/quotations",authJWT, quotationrouter);
server.use("/invoices",authJWT, invoicerouter);
server.use("/tasks", authJWT, taskrouter);
server.use("/notifications", authJWT, notificationrouter);
server.use("/users", authJWT, userrouter);
server.use("/payment", authJWT, paymentrouter);
server.use("/booking", authJWT, bookingrouter);
server.use("/seats", authJWT, seatsrouter);
server.use("/register", registerrouter);
server.use("/login", loginrouter);


server.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    message: "Something went wrong on the server"
  });
});

httpserver.listen(port, () => {
    console.log(`Server is running on port:${port} 👌`);
});

export default function authJWT (req, res, next) {
 try
 {
   if(!req.header('Authorization'))
  {
    res.status(401).send("Unauthorized Access");
    return ;
  }

  const tokenstring = req.header('Authorization');
  const [scheme, token] = tokenstring.split(" ");
  if (scheme != "Bearer" || !token)
  {
    res.status(401).send("Invalid token");
    return ;
  }
  const user = jwt.verify(token, process.env.JSON_SECRET);
  
  req.user = user;
  next();
 }
 catch(err)
 {
  console.error("JWT error name:", err.name);
  console.error("JWT error message:", err.message);
  res.status(401).send("Invalid Access");
  return ;
}
}




