
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000";

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();


  useEffect(() => {
    async function getData() {
      try {
        setError("");

        const [productResponse, customerResponse, quotationResponse] =
          await Promise.all([
            fetch(`${API_URL}/products`,{
              headers : {Authorization : `Bearer ${token}`}
            }),
            fetch(`${API_URL}/customers`,{
              headers : {Authorization : `Bearer ${token}`}
            }),
            fetch(`${API_URL}/quotations`,{
              headers : {Authorization : `Bearer ${token}`}
            }),
          ]);


        if ([productResponse, customerResponse, quotationResponse].some(response => response.status == 401))
        {
          localStorage.removeItem("token");
          navigate("./login" , {replace : true});
          return;
        }

        if (
          !productResponse.ok ||
          !customerResponse.ok ||
          !quotationResponse.ok
        ) {
          throw new Error("Could not load dashboard data.");
        }

        const [productData, customerData, quotationData] =
          await Promise.all([
            productResponse.json(),
            customerResponse.json(),
            quotationResponse.json(),
          ]);

        setProducts(productData);
        setCustomers(customerData);
        setQuotations(quotationData);
      } catch (err) {
        setError(err.message || "Could not load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    getData();
  }, [token, navigate]);

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleDateString("en-IN");
  }

  function formatMoney(value) {
    return `₹${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="subtitle">
            View your customers, products, and quotations.
          </p>
        </div>
      </div>

      {error && <div className="notice error">{error}</div>}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Customers</span>
              <strong>{customers.length}</strong>
              <small>Registered customers</small>
            </div>

            <div className="stat-card">
              <span>Total Products</span>
              <strong>{products.length}</strong>
              <small>Products and services</small>
            </div>

            <div className="stat-card">
              <span>Total Quotations</span>
              <strong>{quotations.length}</strong>
              <small>Created quotations</small>
            </div>
          </div>

          <Link
            to="/customers"
            style={{ display: "block", color: "inherit", textDecoration: "none" }}
          >
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Customers →</h2>
                  <p>Click to view all customers</p>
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
                    </tr>
                  </thead>
                  <tbody>
                    {customers.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="empty-state">
                          No customers found.
                        </td>
                      </tr>
                    ) : (
                      customers.slice(0, 5).map((customer) => (
                        <tr key={customer.id}>
                          <td><strong>{customer.name}</strong></td>
                          <td>{customer.company || "—"}</td>
                          <td>{customer.phone || "—"}</td>
                          <td>{customer.email || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </Link>

          <Link
            to="/products"
            style={{ display: "block", color: "inherit", textDecoration: "none" }}
          >
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Products &amp; Services →</h2>
                  <p>Click to view all products and services</p>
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
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="empty-state">
                          No products found.
                        </td>
                      </tr>
                    ) : (
                      products.slice(0, 5).map((product) => (
                        <tr key={product.id}>
                          <td><strong>{product.name}</strong></td>
                          <td>{product.description || "—"}</td>
                          <td>{formatMoney(product.price)}</td>
                          <td>{Number(product.gst)}%</td>
                          <td>{product.type}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </Link>

          <Link
            to="/quotations"
            style={{ display: "block", color: "inherit", textDecoration: "none" }}
          >
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Quotations →</h2>
                  <p>Click to view and manage all quotations</p>
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Quotation ID</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Subtotal</th>
                      <th>Grand Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quotations.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="empty-state">
                          No quotations found.
                        </td>
                      </tr>
                    ) : (
                      quotations.slice(0, 5).map((quotation) => (
                        <tr key={quotation.id}>
                          <td><strong>#{quotation.id}</strong></td>
                          <td>{quotation.customername || "—"}</td>
                          <td>{formatDate(quotation.datetime)}</td>
                          <td>{formatMoney(quotation.subtotal)}</td>
                          <td>{formatMoney(quotation.grandtotal)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </Link>
        </>
      )}
    </main>
  );
}

export default Dashboard;
