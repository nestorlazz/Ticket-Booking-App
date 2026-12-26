import express from "express";
import { deletenotification, getnotifications, updatenotification } from "../database.js";

export const notificationrouter = express.Router();

notificationrouter.get("/:keyuserid", async(req,res,next) => {
    try
    {
        const userid = Number(req.user.id);
        const keyuserid = Number(req.params.keyuserid);
        console.log("checking whether the user and key are same...");
        if(userid !== keyuserid)
        {
            return res.status(403).json({Message : "User ID mismatch"});
        }
        console.log("fetching notifications");
        const notifications = await getnotifications(userid);

        res.status(200).json(notifications);
    }
    catch(err)
    {
        next(err);
    }
});

notificationrouter.put("/:id", async (req,res,next) => {
    try
    {
        const id  = req.params.id;
        const userid = req.user.id;

        await updatenotification(id, userid);
        res.status(200).json("Notified successfully");
    }
    catch(err)
    {
        next(err);
    }
});

notificationrouter.delete("/:id", async (req,res,next) => {
    try
    {
        const id  = req.params.id;
        const userid = req.user.id;

        await deletenotification(id, userid);
        res.status(200).json("Notification deleted successfully");
    }
    catch(err)
    {
        next(err);
    }
});