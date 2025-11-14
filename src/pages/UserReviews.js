import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { FaExternalLinkAlt, FaTrash } from 'react-icons/fa';
import api from '../helpers/api';

const productUrl = (slugOrId) => {
  if (!slugOrId) return '#';
  // Prefer slug-style URLs; fallback to ID route if that’s your pattern
  return /^[a-z0-9-]+$/i.test(String(slugOrId))
    ? `/product/${slugOrId}`
    : `/product/id/${slugOrId}`;
};

const Stars = ({ value = 0 }) => {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <span aria-label={`${v} out of 5`}>
      {'★'.repeat(Math.floor(v))}
      {'☆'.repeat(5 - Math.floor(v))}
    </span>
  );
};

const AccountReviews = () => {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [filteredReviews, setFilteredReviews] = useState([]);

  const navigate = useNavigate();

  // Auth gate + profile (matches your Orders page)
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/account');
      return;
    }
    (async () => {
      try {
        const res = await api.get('/user/profile');
        setUser(res.data?.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('user_data');
          navigate('/account');
        }
      } finally {
        setLoadingUser(false);
      }
    })();
  }, [navigate]);

  // Fetch my reviews
  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      setReviewsLoading(true);
      try {
        // Pull up to 500 to keep it client-side like Orders table
        // If you expect thousands, switch to server-side pagination.
        const pageSize = 100;
        let offset = 0;
        let all = [];

        // First call
        // Your /review/me response: { data: [...], meta: { total, limit, offset, hasMore, nextOffset } }
        // If your API doesn’t paginate, simplify to one GET.
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const res = await api.get(`/review/me?limit=${pageSize}&offset=${offset}`);
          const chunk = res.data?.data || [];
          all = all.concat(
            chunk.map(r => ({
              id: r.id ?? r.review_id ?? r.reviewId,
              product_id: r.product_id,
              product_name: r.product_name ?? '',
              product_slug: r.product_slug ?? '',
              rating: Number(r.rating ?? 0),
              comment: r.comment ?? '',
              created_at: r.created_at ?? r.createdAt ?? null,
              first_name: r.first_name ?? '',
              email: r.email ?? '',
            }))
          );

          const meta = res.data?.meta || {};
          if (!meta.hasMore || all.length >= 500) break;
          offset = Number(meta.nextOffset ?? offset + pageSize);
        }

        setReviews(all);
        setFilteredReviews(all);
      } catch (err) {
        console.error('Error fetching reviews:', err);
      } finally {
        setReviewsLoading(false);
      }
    })();
  }, [user?.id]);

  // Search (comment, product name, rating, email)
  useEffect(() => {
    const term = (search || '').toLowerCase().trim();
    if (!term) return setFilteredReviews(reviews);

    const filtered = reviews.filter(r => {
      const fields = [
        r.product_name,
        r.product_slug,
        r.comment,
        r.email,
        r.first_name,
        String(r.product_id),
        String(r.rating),
        String(r.id),
      ];
      return fields.some(f => (f || '').toLowerCase().includes(term));
    });
    setFilteredReviews(filtered);
  }, [search, reviews]);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user_data');
    navigate('/');
  };

  const exportCsv = () => {
    if (!filteredReviews.length) return;
    const rows = filteredReviews.map(r => ({
      id: r.id,
      product: r.product_name || r.product_slug || r.product_id,
      rating: r.rating,
      comment: r.comment?.replace(/\s+/g, ' ').trim(),
      date: r.created_at,
    }));
    const headers = Object.keys(rows[0]);
    const escape = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => escape(r[h])).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'my-reviews.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const deleteReview = async (row) => {
    if (!window.confirm('Delete this review? This cannot be undone.')) return;
    try {
      await api.delete(`/review/${row.id}`);
      setReviews(prev => prev.filter(r => r.id !== row.id));
      setFilteredReviews(prev => prev.filter(r => r.id !== row.id));
    } catch (err) {
      console.error('Delete failed:', err);
      alert(err.response?.data?.message || 'Failed to delete review.');
    }
  };

  const columns = useMemo(() => ([
    {
      name: 'No#',
      width: '80px',
      cell: (_row, index) => index + 1,
      sortable: false,
    },
    {
      name: 'Product',
      selector: (row) => row.product_name || row.product_slug || `#${row.product_id}`,
      sortable: true,
      wrap: true,
    },
    {
      name: 'Rating',
      selector: (row) => row.rating,
      sortable: true,
      width: '140px',
      cell: (row) => <Stars value={row.rating} />,
    },
    {
      name: 'Comment',
      selector: (row) => row.comment || '—',
      sortable: false,
      wrap: true,
      grow: 2,
    },
    {
      id: 'created_at',
      name: 'Date',
      selector: (row) =>
        row.created_at
          ? new Date(row.created_at).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' })
          : '—',
      sortable: true,
      width: '150px',
    },
  ]), []);

  if (loadingUser) {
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
                    <li><Link to="/account-area/orders"><i className="fas fa-shopping-bag"></i> My Orders</Link></li>
                    <li className="active"><Link to="/account-area/user-reviews"><i className="fas fa-star"></i> My Reviews</Link></li>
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
                <h2>My Reviews</h2>

                <div className="d-flex align-items-center gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Search by product, rating, comment, or ID"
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
                  data={filteredReviews}
                  pagination
                  highlightOnHover
                  striped
                  responsive
                  progressPending={reviewsLoading}
                  defaultSortFieldId="created_at"
                />

                {!reviewsLoading && filteredReviews.length === 0 && (
                  <div className="no_products_parent text-center mt-3">
                    <div className="notfound">No reviews found.</div>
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

export default AccountReviews;
