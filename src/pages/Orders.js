import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye } from 'react-icons/fa';
import DataTable from 'react-data-table-component';
// REMOVE this line (was for Extensions):
// import 'react-data-table-component-extensions/dist/index.css';
import api from '../helpers/api';

const apiBase = (() => {
  const b = api.defaults.baseURL || process.env.REACT_APP_API_URI || '';
  try {
    return new URL(b, window.location.origin).href.replace(/\/+$/, '');
  } catch {
    return b.replace(/\/+$/, '');
  }
})();
const invoiceUrl = (id) => `${apiBase}/orders/${id}/invoice.pdf`;

const AccountArea = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filteredOrders, setFilteredOrders] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/account');
      return;
    }
    fetchUserProfile();
  }, [navigate]);

  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/user/profile');
      setUser(response.data.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user_data');
        navigate('/account');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      setOrdersLoading(true);
      try {
        const response = await api.post('orders/listing-order', { user_id: user.id });
        const data = response?.data?.data?.order || [];

        // Optional: normalize keys so columns don’t show blanks
        const normalized = data.map(o => ({
          id: o.id ?? o.order_id ?? o.orderId,
          order_number: o.order_number ?? o.orderNo ?? o.id,
          billing_first_name: o.billing_first_name ?? o.first_name ?? '',
          billing_last_name: o.billing_last_name ?? o.last_name ?? '',
          billing_email: o.billing_email ?? o.email ?? '',
          billing_phone: o.billing_phone ?? o.phone ?? '',
          total: Number(o.total ?? 0),
          square_payment_id: o.square_payment_id ?? o.payment_id ?? '',
          order_status: o.order_status ?? o.status ?? '',
          created_at: o.created_at ?? o.createdAt ?? o.date ?? null,
        }));

        setOrders(normalized);
        setFilteredOrders(normalized);
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setOrdersLoading(false);
      }
    };
    if (user?.id) fetchOrders();
  }, [user]);

  useEffect(() => {
    const term = (search || '').toLowerCase().trim();
    if (!term) return setFilteredOrders(orders);
    const filtered = orders.filter(o =>
      String(o.id ?? '').includes(term) ||
      (`ord${o.order_number ?? ''}`).toLowerCase().includes(term) ||
      (o.billing_email || '').toLowerCase().includes(term) ||
      (o.billing_first_name || '').toLowerCase().includes(term) ||
      (o.billing_last_name || '').toLowerCase().includes(term) ||
      (o.square_payment_id || '').toLowerCase().includes(term)
    );
    setFilteredOrders(filtered);
  }, [search, orders]);

  const getStatus = (row) => {
    if (row.order_status === '' || row.order_status === null || row.order_status === undefined) return 'N/A';
    const val = String(row.order_status);
    if (val === '0') return 'Order Processing';
    if (val === '1') return 'Order Approved';
    return row.order_status; // e.g., shipped/cancelled etc.
  };

  // Optional tiny CSV export (since Extensions is removed)
  const exportCsv = () => {
    if (!filteredOrders.length) return;
    const rows = filteredOrders.map(o => ({
      id: o.id,
      order_number: `ord${o.order_number}`,
      name: `${o.billing_first_name || ''} ${o.billing_last_name || ''}`.trim(),
      email: o.billing_email,
      phone: o.billing_phone,
      total: o.total,
      payment_id: o.square_payment_id || '',
      status: getStatus(o),
      date: o.created_at,
    }));
    const headers = Object.keys(rows[0]);
    const escape = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => escape(r[h])).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'my-orders.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      name: 'No#',
      width: '80px',
      cell: (_row, index) => index + 1,
      sortable: false,
    },
    {
      name: 'Order Number',
      selector: (row) => `ord${row.order_number ?? row.id ?? ''}`,
      sortable: true,
    },
    {
      name: 'Buyer Name',
      selector: (row) => `${row.billing_first_name || ''} ${row.billing_last_name || ''}`.trim() || 'N/A',
      sortable: true,
      wrap: true,
    },
    {
      name: 'Total',
      selector: (row) => `£${Number(row.total ?? 0).toFixed(2)}`,
      sortable: true,
      right: true,
    },
    {
      name: 'Payment ID',
      selector: (row) => row.square_payment_id || 'Pending',
      sortable: true,
      wrap: true,
    },
    {
      name: 'Order Status',
      selector: (row) => getStatus(row),
      sortable: true,
    },
    {
      id: 'created_at', // give the column an id to enable defaultSortFieldId
      name: 'Date',
      selector: (row) =>
        row.created_at
          ? new Date(row.created_at).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' })
          : '—',
      sortable: true,
    },
    {
      name: 'Actions',
      cell: (row) => (
        <div className="d-flex gap-2">
          <Link
            to={`/account-area/order-detail/${row.id}`}
            className="btn btn-outline-secondary btn-sm"
            title="View"
          >
            <FaEye />
          </Link>
          <a
            href={invoiceUrl(row.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-secondary"
            title="Invoice PDF"
          >
            Invoice
          </a>
        </div>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user_data');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="account-loading">
        <div className="loading-spinner"></div>
        <p>Loading your account...</p>
      </div>
    );
  }

  return (
    <>
      <section>
        <div className="inner-banner-sec">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>My Account</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="account-area-section">
        <div className="container">
          <div className="row">
            {/* Sidebar */}
            <div className="col-lg-3 col-md-4 col-12">
              <div className="account-sidebar">
                <div className="sidebar-header">
                  <div className="user-avatar">
                    <i className="fas fa-user-circle"></i>
                  </div>
                  <div className="user-info">
                    <h4>{user?.firstName} {user?.lastName}</h4>
                    <p>{user?.email}</p>
                  </div>
                </div>

                <nav className="sidebar-nav">
                  <ul>
                    <li><Link to="/account-area"><i className="fas fa-tachometer-alt"></i> Dashboard</Link></li>
                    <li className="active"><Link to="/account-area/orders"><i className="fas fa-shopping-bag"></i> My Orders</Link></li>                
                    <li className="/account-area/user-reviews"><Link to="/account-area/reviews"><i className="fas fa-star"></i> My Reviews</Link></li>
                    <li><Link to="/account-area/profile"><i className="fas fa-user-edit"></i> Edit Profile</Link></li>
                    <li><Link to="/account-area/reset-password"><i className="fas fa-cog"></i> Settings</Link></li>
                    <li><button onClick={handleLogout} className="logout-btn"><i className="fas fa-sign-out-alt"></i> Logout</button></li>
                  </ul>
                </nav>

              </div>
            </div>

            {/* Main Content */}
            <div className="col-lg-9 col-md-8 col-12">
              <div className="account-main-content">
                <h2>My Orders</h2>

                <div className="d-flex align-items-center gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Search by order #, name, email, payment ID, or ID"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="form-control"
                  />
                  <button className="btn btn-outline-secondary" onClick={exportCsv}>
                    Export CSV
                  </button>
                </div>

                <DataTable
                  columns={columns}
                  data={filteredOrders}
                  pagination
                  highlightOnHover
                  striped
                  responsive
                  progressPending={ordersLoading}
                  defaultSortFieldId="created_at"
                />

                {!ordersLoading && filteredOrders.length === 0 && (
                  <div className="no_products_parent text-center mt-3">
                    <div className="notfound">No orders found.</div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
};

export default AccountArea;
