import express from "express";
import bcrypt from "bcrypt";
import { getuser } from "../database.js";
import jwt from "jsonwebtoken";
import "dotenv/config";

export const loginrouter = express.Router();

loginrouter.post("/", async (req, res, next) => {
  try
  {
    const {email, password} = req.body;
  
    const user =  await getuser(email);

  if (!user)
  {
    res.status(401).json({message : "User not found"});
    return;
  }

  const isvalid = await bcrypt.compare(password, user.password);

  if(!isvalid)
  {
    res.status(401).json({message:"Invalid credentials"});
    return;
  }

  const token = jwt.sign(
    {id : user.id, role : user.role},
    process.env.JSON_SECRET,
    {expiresIn : "10m"}
  );

  res.status(200).json({token: token});

  }
  catch(err)
  {
    next(err);
  }
});
