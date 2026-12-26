import express from "express";
import bcrypt from "bcrypt";
import { createuser, getuser } from "../database.js";
export const registerrouter = express.Router();

registerrouter.post("/", async (req,res,next) => {
   try
   {
    const { name, email, password, phone } = req.body;
    console.log("Phone received", phone);

    const user =  await getuser(email);
   
    if (!user)
    {
      const hash = await bcrypt.hash(password,12);

      await createuser(name, email, hash, phone);
      res.status(200).json({message: "User Created"});
    }
    else
    {
      res.status(409).json({message : "User already available"})
    }
    
   }
   catch(err)
   {
    next(err);
   }
});