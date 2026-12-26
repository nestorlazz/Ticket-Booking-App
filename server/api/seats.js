import express from "express"
import { getseats,updateseats } from "../database.js";

export const seatsrouter = express.Router();

seatsrouter.get("/", async(req,res,next) => {
    try{
        const seats =  await getseats();
        res.status(200).json(seats);
    }
    catch(err){
        next(err);
    }
});

seatsrouter.put("/", async (req,res,next) => {
    try{
        const { seats } = req.body;
        await updateseats(seats);
        res.status(200).json({message : "Seats updated"});
    }
    catch(err)
    {
        next(err);
    }
});