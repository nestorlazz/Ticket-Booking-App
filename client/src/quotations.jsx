
import { useEffect, useState } from "react";
import { Button } from "@mantine/core";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000";

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function dateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleString("en-IN");
}

async function request(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();

  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new Error(
      typeof data === "object" && data?.message
        ? data.message
        : typeof data === "string" && data
          ? data
          : "The request failed."
    );
  }

  return data;
}

function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);

  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    customerid: "",
    datetime: "",
  });
  const [itemForm, setItemForm] = useState({
    productid: "",
    quantity: "1",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedQuotation = quotations.find(
    (quotation) => Number(quotation.id) === Number(selectedId)
  );

  async function loadQuotations() {
    const data = await request(`${API_URL}/quotations`);
    setQuotations(Array.isArray(data) ? data : []);
  }

  async function loadItems(id) {
    const data = await request(`${API_URL}/quotations/${id}/items`);
    setItems(Array.isArray(data) ? data : []);
  }

  async function loadInitialData() {
    try {
      setError("");

      const [quotationData, customerData, productData] = await Promise.all([
        request(`${API_URL}/quotations`),
        request(`${API_URL}/customers`),
        request(`${API_URL}/products`),
      ]);

      setQuotations(Array.isArray(quotationData) ? quotationData : []);
      setCustomers(Array.isArray(customerData) ? customerData : []);
      setProducts(Array.isArray(productData) ? productData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ customerid: "", datetime: "" });
  }

  function newQuotation() {
    setError("");
    setMessage("");
    setEditingId(null);
    setForm({
      customerid: "",
      datetime: new Date().toISOString().slice(0, 16),
    });
    setShowForm(true);
  }

  async function editQuotation(id) {
    try {
      setError("");
      setMessage("");

      const quotation = await request(`${API_URL}/quotations/${id}`);

      setEditingId(id);
      setForm({
        customerid: String(quotation.customerid),
        datetime: quotation.datetime
          ? (() => {
              const date = new Date(quotation.datetime);
              if (Number.isNaN(date.getTime())) {
                return String(quotation.datetime).replace(" ", "T").slice(0, 16);
              }
              return new Date(
                date.getTime() - date.getTimezoneOffset() * 60000
              ).toISOString().slice(0, 16);
            })()
          : "",
      });

      setShowForm(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveQuotation(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const editing = editingId !== null;
      const url = editing
        ? `${API_URL}/quotations/${editingId}`
        : `${API_URL}/quotations`;

      const result = await request(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerid: Number(form.customerid),
          datetime: form.datetime.replace("T", " ") + ":00",
        }),
      });

      resetForm();
      setMessage(editing ? "Quotation updated." : "Quotation created.");

      await loadQuotations();

      if (!editing && result?.id) {
        setSelectedId(result.id);
        await loadItems(result.id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteQuotation(id) {
    if (!window.confirm(`Delete quotation #${id}?`)) return;

    try {
      setError("");
      setMessage("");

      await request(`${API_URL}/quotations/${id}`, { method: "DELETE" });

      if (Number(selectedId) === Number(id)) {
        setSelectedId(null);
        setItems([]);
      }

      setMessage("Quotation deleted.");
      await loadQuotations();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleItems(id) {
    try {
      setError("");
      setMessage("");

      if (Number(selectedId) === Number(id)) {
        setSelectedId(null);
        setItems([]);
        setEditingItemId(null);
        return;
      }

      await loadItems(id);
      setSelectedId(id);
      setEditingItemId(null);
      setItemForm({ productid: "", quantity: "1" });
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditItem(item) {
    setEditingItemId(item.id);
    setItemForm({
      productid: String(item.productid),
      quantity: String(item.quantity),
    });
    setError("");
    setMessage("");
  }

  function cancelEditItem() {
    setEditingItemId(null);
    setItemForm({ productid: "", quantity: "1" });
  }

  async function saveItem(event) {
    event.preventDefault();
    if (!selectedId) return;

    try {
      setError("");
      setMessage("");

      const editing = editingItemId !== null;
      const url = editing
        ? `${API_URL}/quotations/${selectedId}/items/${editingItemId}`
        : `${API_URL}/quotations/${selectedId}/items`;

      await request(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productid: Number(itemForm.productid),
          quantity: Number(itemForm.quantity),
        }),
      });

      cancelEditItem();
      await Promise.all([loadItems(selectedId), loadQuotations()]);
      setMessage(editing ? "Quotation item updated." : "Item added.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeItem(itemId) {
    if (!window.confirm("Remove this item?")) return;

    try {
      setError("");
      setMessage("");

      await request(
        `${API_URL}/quotations/${selectedId}/items/${itemId}`,
        { method: "DELETE" }
      );

      await Promise.all([loadItems(selectedId), loadQuotations()]);
      setMessage("Item removed.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function createInvoice(id) {
    if (
      !window.confirm(
        `Create an invoice from quotation #${id}? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const result = await request(`${API_URL}/quotations/${id}/invoice`, {
        method: "POST",
      });

      await loadQuotations();

      setSelectedId(id);
      await loadItems(id);

      setMessage(
        `Invoice ${result?.invoice?.invoicenumber || ""} created successfully.`
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SALES MANAGEMENT</p>
          <h1>Quotations</h1>
          <p className="subtitle">
            Manage quotations, calculate GST, and create invoices.
          </p>
        </div>

        <Button
          className="primary-btn"
          onClick={showForm ? resetForm : newQuotation}
        >
          {showForm ? "Close Form" : "+ Create Quotation"}
        </Button>
      </div>

      {message && <div className="notice success">{message}</div>}
      {error && <div className="notice error">{error}</div>}

      {showForm && (
        <section className="panel form-panel">
          <div className="panel-heading">
            <div>
              <h2>{editingId ? "Edit Quotation" : "New Quotation"}</h2>
            </div>
          </div>

          <form onSubmit={saveQuotation}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="customerid">Customer</label>
                <select
                  id="customerid"
                  value={form.customerid}
                  onChange={(event) =>
                    setForm({ ...form, customerid: event.target.value })
                  }
                  required
                >
                  <option value="">Select customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="quotationdate">Quotation Date</label>
                <input
                  id="quotationdate"
                  type="datetime-local"
                  value={form.datetime}
                  onChange={(event) =>
                    setForm({ ...form, datetime: event.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
              <Button type="submit" className="primary-btn" loading={saving}>
                {editingId ? "Update Quotation" : "Create Quotation"}
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>All Quotations</h2>
            <p>{quotations.length} quotations</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Subtotal</th>
                <th>GST</th>
                <th>Grand Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="empty-state">Loading quotations...</td></tr>
              ) : quotations.length === 0 ? (
                <tr><td colSpan="7" className="empty-state">No quotations found.</td></tr>
              ) : (
                quotations.map((quotation) => (
                  <tr key={quotation.id}>
                    <td><strong>#{quotation.id}</strong></td>
                    <td>{quotation.customername || "—"}</td>
                    <td>{dateTime(quotation.datetime)}</td>
                    <td>{money(quotation.subtotal)}</td>
                    <td>{money(quotation.gstamount)}</td>
                    <td>{money(quotation.grandtotal)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => toggleItems(quotation.id)}
                        >
                          {Number(selectedId) === Number(quotation.id)
                            ? "Hide Items"
                            : "View Items"}
                        </button>

                        {!quotation.invoiceid && (
                          <>
                            <button
                              type="button"
                              className="text-btn"
                              onClick={() => editQuotation(quotation.id)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="text-btn"
                              onClick={() => createInvoice(quotation.id)}
                            >
                              Create Invoice
                            </button>
                            <button
                              type="button"
                              className="text-btn danger-text"
                              onClick={() => deleteQuotation(quotation.id)}
                            >
                              Delete
                            </button>
                          </>
                        )}

                        {quotation.invoiceid && (
                          <Link to="/invoices" className="text-btn">
                            {quotation.invoicenumber || "Invoice created"}
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedId !== null && selectedQuotation && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Quotation #{selectedId} Items</h2>
              <p>{items.length} items</p>
            </div>
          </div>

          {selectedQuotation.invoiceid ? (
            <p className="subtitle">
              This quotation has been invoiced. Its items can no longer be changed.
            </p>
          ) : (
            <form onSubmit={saveItem}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="productid">Product or Service</label>
                  <select
                    id="productid"
                    value={itemForm.productid}
                    onChange={(event) =>
                      setItemForm({ ...itemForm, productid: event.target.value })
                    }
                    required
                  >
                    <option value="">Select product or service</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} — {money(product.price)} + {Number(product.gst)}% GST
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="quantity">Quantity</label>
                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    step="1"
                    value={itemForm.quantity}
                    onChange={(event) =>
                      setItemForm({ ...itemForm, quantity: event.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                {editingItemId !== null && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={cancelEditItem}
                  >
                    Cancel Edit
                  </button>
                )}
                <Button type="submit" className="primary-btn">
                  {editingItemId !== null ? "Update Item" : "+ Add Item"}
                </Button>
              </div>
            </form>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                  <th>GST</th>
                  <th>Line Total</th>
                  {!selectedQuotation.invoiceid && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={selectedQuotation.invoiceid ? 6 : 7} className="empty-state">
                      No items in this quotation.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.productname}</td>
                      <td>{item.quantity}</td>
                      <td>{money(item.price)}</td>
                      <td>{money(item.linesubtotal)}</td>
                      <td>{money(item.linegst)} ({Number(item.gst)}%)</td>
                      <td>{money(item.linetotal)}</td>
                      {!selectedQuotation.invoiceid && (
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="text-btn"
                              onClick={() => startEditItem(item)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="text-btn danger-text"
                              onClick={() => removeItem(item.id)}
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="panel-heading">
            <div>
              <p>Subtotal: <strong>{money(selectedQuotation.subtotal)}</strong></p>
              <p>GST: <strong>{money(selectedQuotation.gstamount)}</strong></p>
              <p>Grand Total: <strong>{money(selectedQuotation.grandtotal)}</strong></p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default Quotations;
