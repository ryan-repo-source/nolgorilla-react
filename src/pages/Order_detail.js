import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const money = (v) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n.toFixed(2) : '0.00';
};
const safe = (v, fb = '—') => (v === 0 || v ? String(v) : fb);

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    const fetchOrderDetail = async () => {
      try {
        setErr('');
        setLoading(true);
        const res = await api.get(`orders/order-detail/${id}`);
        const orderData = res?.data?.data || null;
        if (!orderData) {
          setErr('Order not found.');
          setOrder(null);
          setItems([]);
          return;
        }
        setOrder(orderData);
        setItems(Array.isArray(orderData.items) ? orderData.items : []);
      } catch (e) {
        setErr('Failed to load order.');
        setOrder(null);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrderDetail();
  }, [id, navigate]);

  if (loading) return <p>Loading order details...</p>;
  if (err) return (
    <div className="container mt-4">
      <Link to="/account-area/orders" className="btn btn-secondary mb-3">← Back to Orders</Link>
      <div className="alert alert-danger mb-0">{err}</div>
    </div>
  );
  if (!order) return (
    <div className="container mt-4">
      <Link to="/account-area/orders" className="btn btn-secondary mb-3">← Back to Orders</Link>
      <p>Order not found.</p>
    </div>
  );

  // Derive nice display values from your payload
  const orderNo = order.order_number ?? order.id;
  const status = (order.status ?? '').toString().trim().toLowerCase() || 'pending'; // "pending" from your payload
  const paymentMethod = safe(order.payment_method);
  const shippingMethod = safe(order.shipping_method);
  const paymentId = safe(order.square_payment_id, '—');
  const paidFlag = !!order.square_payment_id; // true if we have a Square payment id

  const createdAt = order.created_at ? new Date(order.created_at) : null;
  const updatedAt = order.updated_at ? new Date(order.updated_at) : null;

  const subtotal = money(order.subtotal);
  const shippingCost = money(order.shipping_cost);
  const total = money(order.total);

  const buyerName = `${safe(order.billing_first_name, '')} ${safe(order.billing_last_name, '')}`.trim() || '—';
  const billingAddress = [
    safe(order.billing_address1, ''),
    safe(order.billing_address2, ''),
    safe(order.billing_city, ''),
    safe(order.billing_state, ''),
    safe(order.billing_zip, ''),
    safe(order.billing_country, '')
  ].filter(Boolean).join(', ');

  const statusBadgeClass = (() => {
    const s = status.toLowerCase();
    if (['approved', 'completed', 'success', 'paid'].includes(s)) return 'badge bg-success';
    if (['processing', 'in_progress', 'in-progress', 'pending'].includes(s)) return 'badge bg-warning text-dark';
    if (['failed', 'canceled', 'cancelled', 'refunded'].includes(s)) return 'badge bg-danger';
    return 'badge bg-secondary';
  })();

  return (
    <div className="container mt-4">
      <Link to="/account-area/orders" className="btn btn-secondary mb-3">
        ← Back to Orders
      </Link>

      <div className="d-flex align-items-center gap-3 mb-2 flex-wrap">
        <h2 className="mb-0">Order: <strong>ORD{orderNo}</strong></h2>
        <span className={statusBadgeClass} style={{ fontSize: '0.9rem' }}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
        <span className={`badge ${paidFlag ? 'bg-success' : 'bg-warning text-dark'}`} style={{ fontSize: '0.9rem' }}>
          {paidFlag ? 'Paid' : 'Pending Payment'}
        </span>
      </div>

      <div className="text-muted mb-3">
        <strong>Date:</strong> {createdAt ? createdAt.toLocaleString('en-GB', {
          year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        }) : '—'}
        {updatedAt && (
          <> &nbsp;·&nbsp; <strong>Last Updated:</strong> {updatedAt.toLocaleString('en-GB', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          })}</>
        )}
      </div>

      {/* Summary Cards */}
      <div className="row g-3">
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-header fw-bold">Billing Info</div>
            <div className="card-body">
              <div><strong>Name:</strong> {buyerName}</div>
              {order.billing_company && <div><strong>Company:</strong> {order.billing_company}</div>}
              <div><strong>Email:</strong> {safe(order.billing_email)}</div>
              <div><strong>Phone:</strong> {safe(order.billing_phone)}</div>
              <div><strong>Address:</strong> {billingAddress || '—'}</div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-header fw-bold">Payment & Shipping</div>
            <div className="card-body">
              <div><strong>Payment Method:</strong> {paymentMethod}</div>
              <div><strong>Shipping Method:</strong> {shippingMethod}</div>
              <div><strong>Payment Status:</strong> {paidFlag ? 'Paid' : 'Pending'}</div>
              <div><strong>Square Payment ID:</strong> {paymentId !== '—' ? <code>{paymentId}</code> : '—'}</div>
              <hr />
              <div className="d-flex justify-content-between">
                <span>Subtotal</span>
                <strong>£{subtotal}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Shipping</span>
                <strong>£{shippingCost}</strong>
              </div>
              <div className="d-flex justify-content-between fs-5 mt-2">
                <span>Total</span>
                <strong>£{total}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <h4 className="mt-4">Items</h4>
      {items.length === 0 ? (
        <p>No items in this order.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead>
              <tr>
                <th style={{ width: 80 }}>Image</th>
                <th>Product</th>
                <th style={{ width: 140 }}>Price</th>
                <th style={{ width: 120 }}>Quantity</th>
                <th style={{ width: 160 }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const name = item.name ?? item.product_name ?? `Item #${idx + 1}`;
                const img  = item.image || item.image_url || item.thumbnail || '';
                const price = Number(item.price ?? item.unit_price ?? 0) || 0;
                const qty   = Number(item.quantity ?? item.qty ?? 1) || 0;
                const rowSubtotal = (price * qty).toFixed(2);
                const src = img
                  ? (/^https?:\/\//.test(img) ? img : `${process.env.REACT_APP_UPLOAD_URI}/${img}`)
                  : '';

                return (
                  <tr key={idx}>
                    <td>
                      {src ? (
                        <img
                          src={src}
                          alt={name}
                          width="60"
                          height="60"
                          style={{ objectFit: 'cover', borderRadius: 6 }}
                        />
                      ) : 'N/A'}
                    </td>
                    <td>{name}</td>
                    <td>£{money(price)}</td>
                    <td>{qty}</td>
                    <td>£{rowSubtotal}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
