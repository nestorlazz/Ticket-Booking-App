
import { useEffect, useState } from "react";
import { Button } from "@mantine/core";

const API_URL = "http://localhost:5000/products";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  gst: "",
  type: "Product",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("token");

  // Fetch all products
  async function getProducts() {
    try {
      setError("");

      const response = await fetch(API_URL, {
        headers : {Authorization : `Bearer ${token}`}
      });

      if (response.status == 401)
        {
          localStorage.removeItem("token");
          navigate("./login" , {replace : true});
          return;
        }

      if (!response.ok) {
        throw new Error("Could not fetch products.");
      }

      const data = await response.json();
      setProducts(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getProducts();
  }, []);

  // Handle form input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  // Open an empty form for adding
  function handleAdd() {
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  // Open the form with existing product details
  function handleEdit(product) {
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      gst: product.gst ?? "",
      type: product.type || "Product",
    });

    setEditingId(product.id);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  // Add a new product or update an existing one
  async function saveProduct(event) {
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
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            gst: Number(form.gst),
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText ||
            (isEditing
              ? "Could not update product."
              : "Could not add product.")
        );
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditingId(null);

      setMessage(
        isEditing
          ? "Product updated successfully."
          : "Product added successfully."
      );

      await getProducts();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Delete a product
  async function deleteProduct(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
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
        throw new Error(errorText || "Could not delete product.");
      }

      setMessage("Product deleted successfully.");
      await getProducts();
    } catch (error) {
      setError(error.message);
    }
  }

  // Close and reset the form
  function handleCancel() {
    setShowForm(false);
    setForm({ ...emptyForm });
    setEditingId(null);
    setError("");
  }

  return (
    <main className="page">
      {/* Page heading */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Products &amp; Services</h1>
          <p className="subtitle">
            Manage your products and services.
          </p>
        </div>

        <Button
          className="primary-btn"
          onClick={showForm ? handleCancel : handleAdd}
        >
          {showForm ? "Close Form" : "+ Add Product"}
        </Button>
      </div>

      {/* Success and error messages */}
      {message && <div className="notice success">{message}</div>}
      {error && <div className="notice error">{error}</div>}

      {/* Add/Edit form */}
      {showForm && (
        <section className="panel form-panel">
          <div className="panel-heading">
            <div>
              <h2>{editingId !== null ? "Edit Product" : "Add New Product"}</h2>
              <p>Enter the product or service details.</p>
            </div>
          </div>

          <form onSubmit={saveProduct}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Product Name</label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Product name"
                  maxLength={30}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="description">Description</label>
                <input
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Description"
                  maxLength={200}
                />
              </div>

              <div className="field">
                <label htmlFor="price">Price (₹)</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Price"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="gst">GST (%)</label>
                <input
                  id="gst"
                  name="gst"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.gst}
                  onChange={handleChange}
                  placeholder="GST percentage"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="type">Type</label>
                <select
                  id="type"
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="Product">Product</option>
                  <option value="Service">Service</option>
                </select>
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

              <Button type="submit" className="primary-btn" loading={saving}>
                {saving
                  ? "Saving..."
                  : editingId !== null
                  ? "Update Product"
                  : "Save Product"}
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* Product listing */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>All Products</h2>
            <p>{products.length} products and services</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Price</th>
                <th>GST</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No products found. Click Add Product to get started.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                    </td>

                    <td>{product.description || "—"}</td>

                    <td>₹{Number(product.price).toFixed(2)}</td>

                    <td>{Number(product.gst)}%</td>

                    <td>
                      <span
                        className={`type-badge ${
                          product.type === "Service" ? "service" : ""
                        }`}
                      >
                        {product.type}
                      </span>
                    </td>

                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="text-btn danger-text"
                          onClick={() => deleteProduct(product.id)}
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

export default Products;
