
import express from "express";
import {
  getquotations,
  getquotation,
  getquotationitems,
  createquotation,
  updatequotation,
  deletequotation,
  addquotationitem,
  updatequotationitem,
  deletequotationitem,
  getproduct,
  getcustomer,
  createinvoicefromquotation,
} from "../database.js";

export const quotationrouter = express.Router();

function validId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function handleError(error, res, next) {
  if (error.code === "QUOTATION_HAS_INVOICE") {
    return res.status(409).json({ message: error.message });
  }

  if (
    error.code === "QUOTATION_NOT_FOUND" ||
    error.code === "NO_QUOTATION_ITEMS" ||
    error.code === "INVOICE_EXISTS"
  ) {
    const status = error.code === "QUOTATION_NOT_FOUND" ? 404 : 409;
    return res.status(status).json({ message: error.message });
  }

  next(error);
}

// List quotations
quotationrouter.get("/", async (req, res, next) => {
  try {
    res.json(await getquotations());
  } catch (error) {
    next(error);
  }
});

// Create invoice from a quotation
quotationrouter.post("/:id/invoice", async (req, res, next) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid quotation ID" });
    }

    const invoice = await createinvoicefromquotation(id);
    res.status(201).json({
      message: "Invoice created successfully",
      invoice,
    });
  } catch (error) {
    handleError(error, res, next);
  }
});

// Get quotation items
quotationrouter.get("/:id/items", async (req, res, next) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid quotation ID" });
    }

    const quotation = await getquotation(id);

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    res.json(await getquotationitems(id));
  } catch (error) {
    next(error);
  }
});

// Get one quotation
quotationrouter.get("/:id", async (req, res, next) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid quotation ID" });
    }

    const quotation = await getquotation(id);

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    res.json(quotation);
  } catch (error) {
    next(error);
  }
});

// Create quotation
quotationrouter.post("/", async (req, res, next) => {
  try {
    const { customerid, datetime } = req.body;
    const customerId = validId(customerid);

    if (!customerId || !datetime || Number.isNaN(Date.parse(datetime))) {
      return res.status(400).json({
        message: "A valid customer ID and quotation date are required",
      });
    }

    const customer = await getcustomer(customerId);

    if (!customer) {
      return res.status(400).json({ message: "Customer not found" });
    }

    const id = await createquotation(customerId, datetime);

    res.status(201).json({
      message: "Quotation created successfully",
      id,
    });
  } catch (error) {
    next(error);
  }
});

// Update quotation customer/date
quotationrouter.put("/:id", async (req, res, next) => {
  try {
    const id = validId(req.params.id);
    const customerId = validId(req.body.customerid);
    const { datetime } = req.body;

    if (!id || !customerId || !datetime || Number.isNaN(Date.parse(datetime))) {
      return res.status(400).json({
        message: "A valid quotation ID, customer ID, and date are required",
      });
    }

    const [quotation, customer] = await Promise.all([
      getquotation(id),
      getcustomer(customerId),
    ]);

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    if (!customer) {
      return res.status(400).json({ message: "Customer not found" });
    }

    if (quotation.invoiceid) {
      return res.status(409).json({
        message: "An invoiced quotation cannot be edited",
      });
    }

    await updatequotation(id, customerId, datetime);

    res.json({ message: "Quotation updated successfully" });
  } catch (error) {
    next(error);
  }
});

// Add quotation item
quotationrouter.post("/:id/items", async (req, res, next) => {
  try {
    const quotationid = validId(req.params.id);
    const productid = validId(req.body.productid);
    const quantity = Number(req.body.quantity);

    if (
      !quotationid ||
      !productid ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        message: "Valid quotation, product, and positive whole-number quantity are required",
      });
    }

    const [quotation, product] = await Promise.all([
      getquotation(quotationid),
      getproduct(productid),
    ]);

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    if (quotation.invoiceid) {
      return res.status(409).json({
        message: "Items cannot be changed after an invoice is created",
      });
    }

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await addquotationitem(
      quotationid,
      productid,
      quantity,
      product.price,
      product.gst
    );

    res.status(201).json({ message: "Quotation item added successfully" });
  } catch (error) {
    next(error);
  }
});

// Update quotation item
quotationrouter.put("/:id/items/:itemId", async (req, res, next) => {
  try {
    const quotationid = validId(req.params.id);
    const itemId = validId(req.params.itemId);
    const productid = validId(req.body.productid);
    const quantity = Number(req.body.quantity);

    if (
      !quotationid ||
      !itemId ||
      !productid ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({ message: "Invalid item details" });
    }

    const quotation = await getquotation(quotationid);

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    if (quotation.invoiceid) {
      return res.status(409).json({
        message: "Items cannot be changed after an invoice is created",
      });
    }

    const items = await getquotationitems(quotationid);

    if (!items.some((item) => Number(item.id) === itemId)) {
      return res.status(404).json({
        message: "Quotation item not found",
      });
    }

    const product = await getproduct(productid);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await updatequotationitem(
      itemId,
      quotationid,
      productid,
      quantity,
      product.price,
      product.gst
    );

    res.json({ message: "Quotation item updated successfully" });
  } catch (error) {
    next(error);
  }
});

// Delete quotation item
quotationrouter.delete("/:id/items/:itemId", async (req, res, next) => {
  try {
    const quotationid = validId(req.params.id);
    const itemId = validId(req.params.itemId);

    if (!quotationid || !itemId) {
      return res.status(400).json({ message: "Invalid IDs" });
    }

    const quotation = await getquotation(quotationid);

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    if (quotation.invoiceid) {
      return res.status(409).json({
        message: "Items cannot be changed after an invoice is created",
      });
    }

    const items = await getquotationitems(quotationid);

    if (!items.some((item) => Number(item.id) === itemId)) {
      return res.status(404).json({
        message: "Quotation item not found",
      });
    }

    await deletequotationitem(itemId);

    res.json({ message: "Quotation item deleted successfully" });
  } catch (error) {
    next(error);
  }
});

// Delete quotation
quotationrouter.delete("/:id", async (req, res, next) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Invalid quotation ID" });
    }

    const quotation = await getquotation(id);

    if (!quotation) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    const deleted = await deletequotation(id);

    if (!deleted) {
      return res.status(404).json({ message: "Quotation not found" });
    }

    res.json({ message: "Quotation deleted successfully" });
  } catch (error) {
    handleError(error, res, next);
  }
});
