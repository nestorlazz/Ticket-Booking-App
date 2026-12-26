
import express from "express";
import { getusers, getuserid } from "../database.js";

export const userrouter = express.Router();

userrouter.get("/", async (req, res, next) => {
    try {
        if (req.user.role === "admin") {
            const users = await getusers(req.user.id);
            return res.status(200).json(users);
        }

        const user = await getuserid(req.user.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json(user);
    } catch (err) {
        next(err);
    }
});
