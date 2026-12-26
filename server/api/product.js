import express from "express";
import { getproduct, getproducts, addproduct, updateproduct, deleteproduct } from "../database.js";

export const productrouter = express.Router();

productrouter.get("/", async(req,res,next) => {
    try 
    {
        const data = await getproducts();
        res.status(200).send(data);
    }
    catch(err)
    {
        next(err);
    }
});

productrouter.get("/:id", async (req,res,next) => {
    try
    {
        const id = req.params.id;
        const data = await getproduct(id);
        if (!data)
        {
            return res.status(404).send("Product not found");
        }
        else 
        {
            res.status(200).send(data);
        }
    }
    catch(err)
    {
        next(err);
    }
});

productrouter.post("/", async( req,res,next) => {
    try 
    {
        const { name, description, price, gst, type} = req.body;
        await addproduct(name, description, price, gst, type );
        res.status(201).send("Product added successfully!");
    } 
    catch (err) 
    {
        next(err);
    }
});

productrouter.put("/:id", async(req,res,next) => {
    try
    {
        const id = req.params.id;
        const { name, description, price, gst, type } = req.body;
        await updateproduct(id, name, description, price, gst, type);
        res.status(200).send("Product updated successfully!");
    }
    catch(err)
    {
        next(err);
    }
});

productrouter.delete("/:id", async(req,res,next) => {
    try
    {
        const id  = req.params.id;
        await deleteproduct(id);
        res.status(200).send("Product deleted successfully");
    }
    catch(err)
    {
        next(err);
    }
});
