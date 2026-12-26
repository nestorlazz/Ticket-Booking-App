
import express from "express";
import {
  getcustomers,
  getcustomer,
  createcustomer,
  updatecustomer,
  deletecustomer
} from "../database.js";

export const customerrouter = express.Router();

// Get all customers
customerrouter.get("/", async (req, res, next) => {
  try {
    const customers = await getcustomers();
    res.status(200).json(customers);
  } catch (err) {
    next(err);
  }
});

// Get one customer
customerrouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const customer = await getcustomer(id);

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.status(200).json(customer);
  } catch (err) {
    next(err);
  }
});

// Create customer
customerrouter.post("/", async (req, res, next) => {
  try {
    const {
      name,
      company,
      address,
      city,
      postal,
      phone,
      email
    } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Customer name is required" });
    }

    await createcustomer(
      name,
      company,
      address,
      city,
      postal,
      phone,
      email
    );

    res.status(201).json({ message: "Customer added successfully" });
  } catch (err) {
    next(err);
  }
});

// Update customer
customerrouter.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const existingCustomer = await getcustomer(id);

    if (!existingCustomer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const {
      name,
      company,
      address,
      city,
      postal,
      phone,
      email
    } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Customer name is required" });
    }

    await updatecustomer(
      id,
      name,
      company,
      address,
      city,
      postal,
      phone,
      email
    );

    res.status(200).json({ message: "Customer updated successfully" });
  } catch (err) {
    next(err);
  }
});

// Delete customer
customerrouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const existingCustomer = await getcustomer(id);

    if (!existingCustomer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    await deletecustomer(id);

    res.status(200).json({ message: "Customer deleted successfully" });
  } catch (err) {
    next(err);
  }
});
