
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Utensils,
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
  Plus,
  Pencil,
  Search,
  Save,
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
  const [restaurantId, setRestaurantId] = useState(null);
  const [menuProducts, setMenuProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [editingProductId, setEditingProductId] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    name_fr: "",
    name_ar: "",
    description: "",
    description_fr: "",
    description_ar: "",
    category_id: "",
    price: "",
    image_url: "",
    is_available: true,
  });

  const menuItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: ClipboardList },
    { id: "menu", label: "Menu", icon: Utensils },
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

  async function fetchMenuData() {
    setMenuLoading(true);
    setError("");
    try {
      const { data: restaurant, error: restaurantError } = await supabase
        .from("restaurants")
        .select("id")
        .eq("slug", "foodly")
        .single();
      if (restaurantError) throw restaurantError;
      setRestaurantId(restaurant.id);

      const [{ data: categoryRows, error: categoryError }, { data: productRows, error: productError }] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name")
          .eq("restaurant_id", restaurant.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("products")
          .select("id, category_id, name, name_fr, name_ar, description, description_fr, description_ar, price, image_url, is_available, category:categories(name)")
          .eq("restaurant_id", restaurant.id)
          .order("created_at", { ascending: false }),
      ]);

      if (categoryError) throw categoryError;
      if (productError) throw productError;
      setCategories(categoryRows || []);
      setMenuProducts(productRows || []);
    } catch (err) {
      console.error("Menu management error:", err);
      setError(err.message || "Unable to load menu products.");
    } finally {
      setMenuLoading(false);
    }
  }

  function startNewProduct() {
    setEditingProductId(null);
    setProductForm({
      name: "", name_fr: "", name_ar: "", description: "",
      description_fr: "", description_ar: "", category_id: categories[0]?.id || "",
      price: "", image_url: "", is_available: true,
    });
    setShowProductForm(true);
    setError("");
    setSuccess("");
  }

  function startEditProduct(product) {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name || "",
      name_fr: product.name_fr || "",
      name_ar: product.name_ar || "",
      description: product.description || "",
      description_fr: product.description_fr || "",
      description_ar: product.description_ar || "",
      category_id: product.category_id || "",
      price: String(product.price ?? ""),
      image_url: product.image_url || "",
      is_available: product.is_available,
    });
    setShowProductForm(true);
    setError("");
    setSuccess("");
  }

  async function saveProduct(event) {
    event.preventDefault();
    if (!restaurantId) return;
    setSavingProduct(true);
    setError("");
    setSuccess("");

    const payload = {
      restaurant_id: restaurantId,
      category_id: productForm.category_id,
      name: productForm.name.trim(),
      name_fr: productForm.name_fr.trim() || null,
      name_ar: productForm.name_ar.trim() || null,
      description: productForm.description.trim(),
      description_fr: productForm.description_fr.trim() || null,
      description_ar: productForm.description_ar.trim() || null,
      price: Number(productForm.price),
      image_url: productForm.image_url.trim(),
      is_available: productForm.is_available,
    };

    try {
      const query = editingProductId
        ? supabase.from("products").update(payload).eq("id", editingProductId).eq("restaurant_id", restaurantId)
        : supabase.from("products").insert(payload);
      const { error: saveError } = await query;
      if (saveError) throw saveError;
      setSuccess(editingProductId ? "Product updated." : "Product added to the menu.");
      setShowProductForm(false);
      setEditingProductId(null);
      await fetchMenuData();
    } catch (err) {
      console.error("Save product error:", err);
      setError(err.message || "Unable to save product.");
    } finally {
      setSavingProduct(false);
    }
  }

  async function toggleProductAvailability(product) {
    setError("");
    setSuccess("");
    const { error: updateError } = await supabase
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", product.id)
      .eq("restaurant_id", restaurantId);
    if (updateError) {
      setError(updateError.message || "Unable to update availability.");
      return;
    }
    setMenuProducts((current) => current.map((item) =>
      item.id === product.id ? { ...item, is_available: !item.is_available } : item
    ));
    setSuccess(`${product.name} ${product.is_available ? "hidden from" : "available on"} the menu.`);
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

  useEffect(() => {
    if (activeTab === "menu") fetchMenuData();
  }, [activeTab]);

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
          <section className="admin-menu-manager">
            <div className="admin-menu-heading">
              <div>
                <h2>Menu products</h2>
                <p>Add dishes, update their details, or hide items that are unavailable.</p>
              </div>
              <button className="admin-menu-primary" onClick={startNewProduct} disabled={!categories.length}>
                <Plus size={17} /> Add product
              </button>
            </div>

            <div className="admin-menu-toolbar">
              <label className="admin-menu-search">
                <Search size={17} />
                <input
                  type="search"
                  value={menuSearch}
                  onChange={(event) => setMenuSearch(event.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                />
              </label>
              <span>{menuProducts.length} products</span>
            </div>

            {showProductForm && (
              <form className="admin-product-form" onSubmit={saveProduct}>
                <div className="admin-product-form-heading">
                  <h3>{editingProductId ? "Edit product" : "Add a product"}</h3>
                  <button type="button" className="admin-form-close" onClick={() => setShowProductForm(false)} aria-label="Close product form"><X size={18} /></button>
                </div>

                <div className="admin-product-form-grid">
                  <label>Product name<input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} maxLength={100} required /></label>
                  <label>Category<select value={productForm.category_id} onChange={(event) => setProductForm({ ...productForm, category_id: event.target.value })} required>
                    <option value="">Choose a category</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select></label>
                  <label>Price (DT)<input type="number" min="0.001" step="0.001" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} required /></label>
                  <label>Image URL<input type="url" value={productForm.image_url} onChange={(event) => setProductForm({ ...productForm, image_url: event.target.value })} placeholder="https://… (optional)" /></label>
                  <label className="admin-product-description">Description<textarea value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} rows={3} maxLength={500} /></label>
                  <label>Availability<select value={productForm.is_available ? "available" : "hidden"} onChange={(event) => setProductForm({ ...productForm, is_available: event.target.value === "available" })}>
                    <option value="available">Available</option><option value="hidden">Hidden</option>
                  </select></label>
                </div>

                <details className="admin-product-translations">
                  <summary>Optional French and Arabic translations</summary>
                  <div className="admin-product-form-grid">
                    <label>French name<input value={productForm.name_fr} onChange={(event) => setProductForm({ ...productForm, name_fr: event.target.value })} /></label>
                    <label>Arabic name<input dir="auto" value={productForm.name_ar} onChange={(event) => setProductForm({ ...productForm, name_ar: event.target.value })} /></label>
                    <label>French description<textarea value={productForm.description_fr} onChange={(event) => setProductForm({ ...productForm, description_fr: event.target.value })} rows={2} /></label>
                    <label>Arabic description<textarea dir="auto" value={productForm.description_ar} onChange={(event) => setProductForm({ ...productForm, description_ar: event.target.value })} rows={2} /></label>
                  </div>
                </details>

                <div className="admin-product-form-actions">
                  <button type="button" className="admin-form-cancel" onClick={() => setShowProductForm(false)}>Cancel</button>
                  <button type="submit" className="admin-menu-primary" disabled={savingProduct || !categories.length}>
                    <Save size={16} /> {savingProduct ? "Saving..." : "Save product"}
                  </button>
                </div>
              </form>
            )}

            {menuLoading ? (
              <p className="admin-menu-empty">Loading menu products...</p>
            ) : !categories.length ? (
              <p className="admin-menu-empty">Add menu categories in Supabase before creating products.</p>
            ) : menuProducts.filter((product) => `${product.name} ${product.category?.name || ""}`.toLowerCase().includes(menuSearch.trim().toLowerCase())).length === 0 ? (
              <p className="admin-menu-empty">No products match your search.</p>
            ) : (
              <div className="admin-product-list">
                {menuProducts
                  .filter((product) => `${product.name} ${product.category?.name || ""}`.toLowerCase().includes(menuSearch.trim().toLowerCase()))
                  .map((product) => (
                    <article className={`admin-product-row${product.is_available ? "" : " is-hidden"}`} key={product.id}>
                      <img src={product.image_url || "/food-placeholder.svg"} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/food-placeholder.svg"; }} />
                      <div className="admin-product-main"><strong>{product.name}</strong><small>{product.category?.name || "Uncategorized"}</small></div>
                      <strong className="admin-product-price">{Number(product.price).toFixed(3)} DT</strong>
                      <button className={`admin-availability ${product.is_available ? "available" : "hidden"}`} onClick={() => toggleProductAvailability(product)} aria-label={`${product.is_available ? "Hide" : "Make available"} ${product.name}`}>
                        <span />{product.is_available ? "Available" : "Hidden"}
                      </button>
                      <button className="admin-product-edit" onClick={() => startEditProduct(product)} aria-label={`Edit ${product.name}`}><Pencil size={16} /></button>
                    </article>
                  ))}
              </div>
            )}
          </section>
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
