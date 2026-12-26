
import express from "express";
import {
  getinvoices,
  getinvoice,
  getinvoiceitems,
} from "../database.js";

export const invoicerouter = express.Router();

function validId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// List invoices
invoicerouter.get("/", async (req, res, next) => {
  try {
    res.json(await getinvoices());
  } catch (error) {
    next(error);
  }
});

// Get invoice items
invoicerouter.get("/:id/items", async (req, res, next) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid invoice ID" });
    }

    const invoice = await getinvoice(id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.json(await getinvoiceitems(id));
  } catch (error) {
    next(error);
  }
});

// Get one invoice
invoicerouter.get("/:id", async (req, res, next) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid invoice ID" });
    }

    const invoice = await getinvoice(id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.json(invoice);
  } catch (error) {
    next(error);
  }
});
