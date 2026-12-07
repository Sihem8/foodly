
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Utensils,
  Settings,
  LogOut,
  ShoppingBag,
  Clock,
  DollarSign,
  RefreshCw,
  CheckCircle,
  X,
  Eye,
  Phone,
  MapPin,
  Package,
} from "lucide-react";

import { supabase } from "../lib/supabase";

const statuses = [
  "all",
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const nextStatus = {
  pending: "confirmed",
  confirmed: "preparing",
  preparing: "out_for_delivery",
  out_for_delivery: "delivered",
};

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const [stats, setStats] = useState({
    totalOrders: 0,
    revenue: 0,
    pendingOrders: 0,
  });

  const [orders, setOrders] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);

  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const menuItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: ClipboardList },
    { id: "menu", label: "Menu", icon: Utensils },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  // FETCH ALL ORDERS
  async function fetchDashboardData() {
    setLoading(true);
    setError("");

    try {
      const { data: restaurant, error: restaurantError } =
        await supabase
          .from("restaurants")
          .select("id")
          .eq("slug", "foodly")
          .single();

      if (restaurantError) throw restaurantError;

      const { data: orderData, error: ordersError } =
        await supabase
          .from("orders")
          .select(
            "id, total, subtotal, discount_amount, delivery_fee, status, created_at, customer_name, customer_phone, governorate, city, address, notes, payment_method"
          )
          .eq("restaurant_id", restaurant.id)
          .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      const allOrders = orderData || [];

      setOrders(allOrders);
      setRecentOrders(allOrders.slice(0, 5));

      setStats({
        totalOrders: allOrders.length,
        revenue: allOrders
          .filter((order) => order.status !== "cancelled")
          .reduce(
            (sum, order) => sum + Number(order.total || 0),
            0
          ),
        pendingOrders: allOrders.filter(
          (order) => order.status === "pending"
        ).length,
      });
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  // UPDATE STATUS
  async function updateOrderStatus(orderId, newStatus) {
    setUpdatingOrder(orderId);
    setError("");
    setSuccess("");

    try {
      const { data, error: updateError } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId)
        .select("id, status")
        .single();

      if (updateError) throw updateError;
      if (!data) throw new Error("Order was not updated.");

      setSuccess(`Order ${newStatus.replaceAll("_", " ")} successfully!`);

      await fetchDashboardData();

      if (selectedOrder?.id === orderId) {
        setSelectedOrder((previous) =>
          previous ? { ...previous, status: newStatus } : null
        );
      }
    } catch (err) {
      console.error("Status update error:", err);
      setError(err.message || "Unable to update order.");
    } finally {
      setUpdatingOrder(null);
    }
  }

  // OPEN ORDER DETAILS
  async function openOrderDetails(order) {
    setSelectedOrder(order);
    setOrderItems([]);
    setDetailsLoading(true);
    setError("");

    try {
      const { data, error: itemsError } = await supabase
        .from("order_items")
        .select("id, product_name, quantity, unit_price, line_total")
        .eq("order_id", order.id);

      if (itemsError) throw itemsError;

      setOrderItems(data || []);
    } catch (err) {
      console.error("Order details error:", err);
      setError(err.message || "Unable to load order items.");
    } finally {
      setDetailsLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  };

  function renderOrder(order) {
    const followingStatus = nextStatus[order.status];

    return (
      <div className="admin-order-row" key={order.id}>
        <div>
          <strong>{order.customer_name}</strong>
          <small>
            {new Date(order.created_at).toLocaleString()}
          </small>
        </div>

        <span className={`order-status ${order.status}`}>
          {order.status.replaceAll("_", " ")}
        </span>

        <strong>{Number(order.total).toFixed(3)} DT</strong>

        <div className="order-actions">
          <button
            className="order-view-button"
            onClick={() => openOrderDetails(order)}
            title="View order"
          >
            <Eye size={16} />
          </button>

          {followingStatus && (
            <button
              className="confirm-order-button"
              onClick={() =>
                updateOrderStatus(order.id, followingStatus)
              }
              disabled={updatingOrder === order.id}
            >
              {updatingOrder === order.id
                ? "Updating..."
                : followingStatus === "confirmed"
                ? "Confirm"
                : followingStatus === "preparing"
                ? "Prepare"
                : followingStatus === "out_for_delivery"
                ? "Dispatch"
                : "Deliver"}
            </button>
          )}
        </div>
      </div>
    );
  }

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          FOODLY<span>.</span>
          <small>RESTAURANT PANEL</small>
        </div>

        <nav className="admin-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  activeTab === item.id
                    ? "admin-nav-item active"
                    : "admin-nav-item"
                }
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* MAIN */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <span>RESTAURANT MANAGEMENT</span>
            <h1>
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "orders" && "Manage Orders"}
              {activeTab === "menu" && "Manage Menu"}
              {activeTab === "settings" && "Restaurant Settings"}
            </h1>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">R</div>
            <div>
              <strong>Restaurant Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        {error && <p className="checkout-error">{error}</p>}

        {success && (
          <p className="admin-success-message">
            <CheckCircle size={17} />
            {success}
          </p>
        )}

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <section>
            <div className="admin-welcome">
              <div>
                <h2>Welcome back! 👋</h2>
                <p>Here's what's happening with your restaurant today.</p>
              </div>

              <button
                className="view-all"
                onClick={fetchDashboardData}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            <div className="admin-stats">
              <div className="admin-stat-card">
                <div className="stat-icon orange"><ShoppingBag /></div>
                <span>Total Orders</span>
                <h2>{loading ? "..." : stats.totalOrders}</h2>
                <small>Real orders received</small>
              </div>

              <div className="admin-stat-card">
                <div className="stat-icon green"><DollarSign /></div>
                <span>Total Revenue</span>
                <h2>
                  {loading ? "..." : `${stats.revenue.toFixed(3)} DT`}
                </h2>
                <small>Excluding cancelled orders</small>
              </div>

              <div className="admin-stat-card">
                <div className="stat-icon blue"><Clock /></div>
                <span>Pending Orders</span>
                <h2>{loading ? "..." : stats.pendingOrders}</h2>
                <small>Awaiting confirmation</small>
              </div>
            </div>

            <div className="admin-placeholder">
              <div className="recent-orders-heading">
                <h3>Recent Orders</h3>
                <button
                  className="view-all"
                  onClick={() => setActiveTab("orders")}
                >
                  View all
                </button>
              </div>

              {loading ? (
                <p>Loading orders...</p>
              ) : recentOrders.length === 0 ? (
                <p>No orders yet. Your first customer order will appear here!</p>
              ) : (
                <div className="admin-order-list">
                  {recentOrders.map(renderOrder)}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ALL ORDERS */}
        {activeTab === "orders" && (
          <section className="admin-placeholder">
            <div className="recent-orders-heading">
              <div>
                <h2>All Orders</h2>
                <p>{orders.length} orders received</p>
              </div>

              <button
                className="view-all"
                onClick={fetchDashboardData}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            <div className="order-filters">
              {statuses.map((status) => (
                <button
                  key={status}
                  className={
                    statusFilter === status
                      ? "order-filter active"
                      : "order-filter"
                  }
                  onClick={() => setStatusFilter(status)}
                >
                  {status.replaceAll("_", " ")}
                  {status === "all"
                    ? ` (${orders.length})`
                    : ` (${orders.filter((order) => order.status === status).length})`}
                </button>
              ))}
            </div>

            {loading ? (
              <p>Loading orders...</p>
            ) : filteredOrders.length === 0 ? (
              <p>No orders in this category.</p>
            ) : (
              <div className="admin-order-list">
                {filteredOrders.map(renderOrder)}
              </div>
            )}
          </section>
        )}

        {activeTab === "menu" && (
          <div className="admin-placeholder">
            <h2>Menu Management</h2>
            <p>Product management will be added next.</p>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="admin-placeholder">
            <h2>Restaurant Settings</h2>
            <p>Restaurant configuration will be added here.</p>
          </div>
        )}
      </main>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="order-modal-header">
              <div>
                <span>FOODLY ORDER DETAILS</span>
                <h2>Order #{selectedOrder.id.slice(0, 8)}</h2>
              </div>

              <button
                className="order-modal-close"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="order-modal-content">
              <div className="order-detail-section">
                <h3><Package size={18} /> Order status</h3>
                <span className={`order-status ${selectedOrder.status}`}>
                  {selectedOrder.status.replaceAll("_", " ")}
                </span>
              </div>

              <div className="order-detail-section">
                <h3><ShoppingBag size={18} /> Products</h3>

                {detailsLoading ? (
                  <p>Loading products...</p>
                ) : orderItems.length === 0 ? (
                  <p>No products found.</p>
                ) : (
                  orderItems.map((item) => (
                    <div className="order-product-row" key={item.id}>
                      <div>
                        <strong>{item.product_name}</strong>
                        <small>Quantity: {item.quantity}</small>
                      </div>
                      <strong>
                        {Number(item.line_total).toFixed(3)} DT
                      </strong>
                    </div>
                  ))
                )}
              </div>

              <div className="order-detail-section">
                <h3><User size={18} /> Customer information</h3>
                <p>{selectedOrder.customer_name}</p>
                <p><Phone size={15} /> {selectedOrder.customer_phone}</p>
              </div>

              <div className="order-detail-section">
                <h3><MapPin size={18} /> Delivery address</h3>
                <p>{selectedOrder.address}</p>
                <p>
                  {selectedOrder.city}, {selectedOrder.governorate}
                </p>
                {selectedOrder.notes && (
                  <p>Notes: {selectedOrder.notes}</p>
                )}
              </div>

              <div className="order-total-breakdown">
                <div>
                  <span>Subtotal</span>
                  <strong>
                    {Number(selectedOrder.subtotal).toFixed(3)} DT
                  </strong>
                </div>
                {Number(selectedOrder.discount_amount) > 0 && (
                  <div>
                    <span>Welcome discount</span>
                    <strong>−{Number(selectedOrder.discount_amount).toFixed(3)} DT</strong>
                  </div>
                )}
                <div>
                  <span>Delivery</span>
                  <strong>
                    {Number(selectedOrder.delivery_fee).toFixed(3)} DT
                  </strong>
                </div>
                <div className="order-grand-total">
                  <span>Total</span>
                  <strong>
                    {Number(selectedOrder.total).toFixed(3)} DT
                  </strong>
                </div>
              </div>

              {nextStatus[selectedOrder.status] && (
                <button
                  className="confirm-order-button modal-action"
                  onClick={() =>
                    updateOrderStatus(
                      selectedOrder.id,
                      nextStatus[selectedOrder.status]
                    )
                  }
                  disabled={updatingOrder === selectedOrder.id}
                >
                  {updatingOrder === selectedOrder.id
                    ? "Updating..."
                    : `Move to ${nextStatus[selectedOrder.status].replaceAll("_", " ")}`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
