import express from "express";
import { createbooking, updatebookingstatus, deletebooking, getbookings, getbooking, getallbookings } from "../database.js";

export const bookingrouter = express.Router();

bookingrouter.get("/", async(req,res,next) => {
    try
    {
        const userid  = req.user.id;
        console.log("Getting the bookings ");
        const bookings =  await getallbookings(userid);
        console.log("Sending the response to the user...");
        res.status(200).json(bookings);
    }
    catch(err)
    {
        next(err);
    }
});


bookingrouter.get("/:userid", async(req,res,next) => {
    try
    {
        const keyid = req.user.id;
        const userid = req.params.userid;
        console.log("Checking the userkey ....");
        if(keyid != userid)
        {
            return res.status(403).json({message : "User id mismatch"});
        }
        console.log("Getting the bookings of the user");
        const bookings =  await getbookings(userid);
        console.log("Sending the response to the user...");
        res.status(200).json(bookings);
    }
    catch(err)
    {
        next(err);
    }
});

bookingrouter.get("/:id/:userid", async(req,res,next) => {
    try
    {
        const keyid = req.user.id;
        const userid = req.params.userid;
        const id = req.params.id;
        console.log("Checking the userkey ....");
        if(keyid != userid)
        {
            return res.status(403).json({message : "User id mismatch"});
        }
        console.log("Getting the booking of the user using booking id ....");
        const booking =  await getbooking(id, userid);
        console.log("Sending the response to the user...");
        res.status(200).json(booking);
    }
    catch(err)
    {
        next(err);
    }
});



bookingrouter.post("/:userid", async(req,res,next) => {
    try
    {
        const userid = req.params.userid;
        const keyid = req.user.id;
        console.log("Checking the userkey ....");
        if(keyid != userid)
        {
            return res.status(403).json({message : "User id mismatch"});
        }
        const { seats, price } = req.body;
        console.log("creating a booking for the user....",userid);
        const bookingid = await createbooking(userid, seats, price);
        console.log("Rssponding the user after the booking...");
        res.status(200).json({message : "Booking created", bookingid});
    }
    catch(err)
    {
        next(err);
    }
});

bookingrouter.put("/:id/:userid", async(req,res,next) => {
    try
    {
        const userid = req.params.userid;
        const id = req.params.id
        const keyid = req.user.id;
        console.log("Checking the userkey ....");
        if(keyid != userid)
        {
            return res.status(403).json({message : "User id mismatch"});
        }
        console.log("Updating the users booking",id);
        await updatebookingstatus(id, userid);
        console.log("Responding to the user...",userid);
        res.status(200).json({message : "Booking status updated"});
    }
    catch(err)
    {
        next(err);
    }
});

bookingrouter.delete("/:id/:userid", async(req,res,next) => {
    try
    {
        const userid = req.params.userid;
        const id = req.params.id;
        const keyid = req.user.id;
        console.log("Checking the userkey ....");
        if(keyid != userid)
        {
            return res.status(403).json({message : "User id mismatch"});
        }
        console.log("Deleting the booking", id);
        await deletebooking(id, userid);
        console.log("Responding to the user", userid);
        res.status(200).json({message : "Booking deleted"});
    }
    catch(err)
    {
        next(err);
    }
});