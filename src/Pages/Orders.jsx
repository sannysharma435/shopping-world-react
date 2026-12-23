import { Link } from "react-router-dom";
import { useState } from "react";
import { getUserOrders } from "../services/orderService";
import "./Orders.css";

function Orders() {
  const [orderHistory] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("shoppingWorldUser") || "null");
      return { orders: getUserOrders(user), error: "" };
    } catch (loadError) {
      console.error("Failed to load order history:", loadError);
      return { orders: [], error: "Your order history could not be loaded." };
    }
  });
  const { orders, error } = orderHistory;

  return (
    <main className="orders-page">
      <header className="orders-page-header">
        <div>
          <span>ACCOUNT CENTER</span>
          <h1>My Orders</h1>
          <p>Your purchases, all in one place.</p>
        </div>
        {orders.length > 0 && (
          <Link to="/shop" className="orders-shop-link">
            Continue shopping
          </Link>
        )}
      </header>

      {error && <p className="orders-notice">{error}</p>}

      {orders.length === 0 ? (
        <div className="orders-state">
          <div className="orders-empty-icon" aria-hidden="true">📦</div>
          <h2>No orders yet</h2>
          <p>When you place an order, its details will show up here.</p>
          <Link to="/shop">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const product = order.product || {};
            const orderId = order.orderId;
            const status = order.status || "Pending";
            const quantity = Number(product.quantity) || 1;
            const total = Number(order.total) || Number(product.price) || 0;
            const price = total / quantity;
            const orderDate = order.createdAt
              ? new Date(order.createdAt)
              : null;

            return (
              <article className="customer-order-card" key={orderId}>
                <div className="customer-order-top">
                  <div>
                    <span>ORDER ID</span>
                    <strong>{orderId}</strong>
                  </div>
                  <div>
                    <span>ORDER DATE</span>
                    <strong>
                      {orderDate && !Number.isNaN(orderDate.getTime())
                        ? orderDate.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                          })
                        : "Date unavailable"}
                    </strong>
                  </div>
                  <div className="customer-order-status-wrap">
                    <span>STATUS</span>
                    <strong className={`customer-order-status ${status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
                      {status}
                    </strong>
                  </div>
                </div>

                <div className="customer-order-product">
                  <img src={product.image} alt={product.name || "Ordered product"} />
                  <div>
                    <h2>{product.name || "Shopping World order"}</h2>
                    <p>Quantity: {quantity}</p>
                    <p>₹{price.toLocaleString("en-IN")} each</p>
                  </div>
                  <div className="customer-order-total">
                    <span>ORDER TOTAL</span>
                    <strong>₹{total.toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Orders;
