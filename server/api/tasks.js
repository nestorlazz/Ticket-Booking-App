import express from "express";
import { gettasks, createtask, updatetask, deletetask, gettask } from "../database.js";

export const taskrouter = express.Router();

taskrouter.get("/user/:userid", async(req,res,next) => {
    try
    {
        const userid = req.params.userid;
        const tasks = await gettasks(userid);
        res.status(200).json(tasks);
    }
    catch(err)
    {
        next(err);
    }  
});

taskrouter.get("/:userid/:taskid", async (req,res,next) => {
    try
    {
        const taskid = req.params.taskid;
        const userid = req.params.userid;
        const task = await gettask(taskid, userid);

        if(!task)
        {
            return res.status(404).json({message : "Task not found"})
        }

        res.status(200).json(task);
    }
    catch(err)
    {
        next(err);
    }
})

taskrouter.post("/:userid", async(req,res,next) => {
    try
    {
        if(req.user.role != "admin")
        {
            return res.status(403).json({message : "Forbidden: Admin access required"});
        }
        const { title, description, starttime, endtime } = req.body;
        const userid = req.params.userid;
        const id = await createtask(title, description, userid, starttime, endtime);
        res.status(200).json({message : "Task created", id});
    }
    catch(err)
    {
        next(err);
    }
});

taskrouter.put("/:userid/:taskid", async(req,res,next) => {
    try
    {
        if(req.user.role != "admin")
        {
            return res.status(403).json({message : "Forbidden: Admin access required"});
        }

        const taskid = req.params.taskid;
        const userid = req.params.userid;
        const { title, description, starttime, endtime } = req.body;
        await updatetask(taskid, title, description, userid, starttime, endtime);
        res.status(200).json({message : "Task updated"});
    }
    catch(err)
    {
        next(err);
    }
});


taskrouter.delete("/:userid/:taskid", async (req, res, next) => {
    try {
        if(req.user.role != "admin")
        {
            return res.status(403).json({message : "Forbidden: Admin access required"});
        }
        const taskid = req.params.taskid;
        const userid = req.params.userid;

        console.log("Deleting task:", taskid, "for user:", userid);

        const deleted = await deletetask(taskid, userid);

        if (deleted === 0) {
            return res.status(404).json({
                message: "Task not found or not deleted"
            });
    }

        const task = await gettask(taskid, userid);

        if (task) {
            return res.status(404).json({
                message: "Task was not deleted"
            });
        }

        res.status(200).json({ message: "Task deleted" });
    } catch (err) {
        next(err);
    }
});
