
import { useEffect, useState } from "react";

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

async function request(url) {
  const response = await fetch(url);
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

function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadInvoices() {
      try {
        setError("");
        const data = await request(`${API_URL}/invoices`);
        setInvoices(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadInvoices();
  }, []);

  async function viewInvoice(id) {
    try {
      setError("");

      const [invoice, invoiceItems] = await Promise.all([
        request(`${API_URL}/invoices/${id}`),
        request(`${API_URL}/invoices/${id}/items`),
      ]);

      setSelectedInvoice(invoice);
      setItems(Array.isArray(invoiceItems) ? invoiceItems : []);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">BILLING MANAGEMENT</p>
          <h1>Invoices</h1>
          <p className="subtitle">
            View invoices, invoice numbers, and GST breakdowns.
          </p>
        </div>
      </div>

      {error && <div className="notice error">{error}</div>}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>All Invoices</h2>
            <p>{invoices.length} invoices</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Subtotal</th>
                <th>GST</th>
                <th>Grand Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    Loading invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    No invoices found. Create an invoice from a quotation.
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td><strong>{invoice.invoicenumber}</strong></td>
                    <td>{invoice.customername || "—"}</td>
                    <td>{dateTime(invoice.datetime)}</td>
                    <td>{money(invoice.subtotal)}</td>
                    <td>{money(invoice.gstamount)}</td>
                    <td>{money(invoice.grandtotal)}</td>
                    <td>
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => viewInvoice(invoice.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedInvoice && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">INVOICE DETAILS</p>
              <h2>{selectedInvoice.invoicenumber}</h2>
              <p>
                Customer: {selectedInvoice.customername || "—"}
              </p>
              <p>Date: {dateTime(selectedInvoice.datetime)}</p>
              <p>Quotation ID: #{selectedInvoice.quotationid}</p>
            </div>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setSelectedInvoice(null);
                setItems([]);
              }}
            >
              Close Details
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product / Service</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                  <th>GST Rate</th>
                  <th>GST Amount</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No items found for this invoice.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.productname}</td>
                      <td>{item.quantity}</td>
                      <td>{money(item.price)}</td>
                      <td>{money(item.linesubtotal)}</td>
                      <td>{Number(item.gst)}%</td>
                      <td>{money(item.linegst)}</td>
                      <td>{money(item.linetotal)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="panel-heading">
            <div>
              <p>
                Subtotal: <strong>{money(selectedInvoice.subtotal)}</strong>
              </p>
              <p>
                GST: <strong>{money(selectedInvoice.gstamount)}</strong>
              </p>
              <p>
                Grand Total: <strong>{money(selectedInvoice.grandtotal)}</strong>
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default Invoices;
