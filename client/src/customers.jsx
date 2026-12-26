
import { useEffect, useState } from "react";
import { Button } from "@mantine/core";

const API_URL = "http://localhost:5000/customers";

const emptyForm = {
  name: "",
  company: "",
  address: "",
  city: "",
  postal: "",
  phone: "",
  email: "",
};

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("token");

  async function getCustomers() {
    try {
      setError("");

      const response = await fetch(API_URL , {
        headers : {Authorization : `Bearer ${token}`}
      });

      if (response.status == 401)
        {
          localStorage.removeItem("token");
          navigate("./login" , {replace : true});
          return;
        }

      if (!response.ok) {
        throw new Error("Could not fetch customers.");
      }

      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getCustomers();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  function handleAdd() {
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  function handleEdit(customer) {
    setForm({
      name: customer.name || "",
      company: customer.company || "",
      address: customer.address || "",
      city: customer.city || "",
      postal: customer.postal || "",
      phone: customer.phone || "",
      email: customer.email || "",
    });

    setEditingId(customer.id);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function saveCustomer(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          errorText ||
            (isEditing
              ? "Could not update customer."
              : "Could not add customer.")
        );
      }

      setForm({ ...emptyForm });
      setEditingId(null);
      setShowForm(false);

      setMessage(
        isEditing
          ? "Customer updated successfully."
          : "Customer added successfully."
      );

      await getCustomers();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Could not delete customer.");
      }

      setMessage("Customer deleted successfully.");
      await getCustomers();
    } catch (error) {
      setError(error.message);
    }
  }

  function handleCancel() {
    setShowForm(false);
    setForm({ ...emptyForm });
    setEditingId(null);
    setError("");
  }

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CUSTOMER MANAGEMENT</p>
          <h1>Customers</h1>
          <p className="subtitle">
            Manage your customer information.
          </p>
        </div>

        <Button
          className="primary-btn"
          onClick={showForm ? handleCancel : handleAdd}
        >
          {showForm ? "Close Form" : "+ Add Customer"}
        </Button>
      </div>

      {message && <div className="notice success">{message}</div>}
      {error && <div className="notice error">{error}</div>}

      {showForm && (
        <section className="panel form-panel">
          <div className="panel-heading">
            <div>
              <h2>
                {editingId !== null ? "Edit Customer" : "Add New Customer"}
              </h2>
              <p>Enter the customer details below.</p>
            </div>
          </div>

          <form onSubmit={saveCustomer}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Customer Name</label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={30}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="company">Company</label>
                <input
                  id="company"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  maxLength={30}
                />
              </div>

              <div className="field">
                <label htmlFor="address">Address</label>
                <input
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  maxLength={100}
                />
              </div>

              <div className="field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  maxLength={20}
                />
              </div>

              <div className="field">
                <label htmlFor="postal">Postal Code</label>
                <input
                  id="postal"
                  name="postal"
                  value={form.postal}
                  onChange={handleChange}
                  maxLength={10}
                />
              </div>

              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={20}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={50}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <Button
                type="submit"
                className="primary-btn"
                loading={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                  ? "Update Customer"
                  : "Save Customer"}
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>All Customers</h2>
            <p>{customers.length} customers</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Email</th>
                <th>City</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No customers found. Click Add Customer to get started.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <strong>{customer.name}</strong>
                    </td>
                    <td>{customer.company || "—"}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.email}</td>
                    <td>{customer.city || "—"}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => handleEdit(customer)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="text-btn danger-text"
                          onClick={() => deleteCustomer(customer.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default Customers;
