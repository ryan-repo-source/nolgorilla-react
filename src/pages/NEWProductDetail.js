import React, { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Slider from 'react-slick';
import api from '../helpers/api';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // carousels
  const [nav1, setNav1] = useState(null);
  const [nav2, setNav2] = useState(null);
  const slider1 = useRef(null);
  const slider2 = useRef(null);

  // product
  const [count, setCount] = useState(1);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // reviews
  const [reviews, setReviews] = useState([]);
  const [reviewsMeta, setReviewsMeta] = useState({ count: 0, avgRating: null });
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // review form (controlled)
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState(null);
  const [formErr, setFormErr] = useState(null);

  // simple auth gate for UI (server still enforces auth)
  const isAuthed = Boolean(localStorage.getItem('token')); // adjust if you store token differently

  const handleMinus = () => setCount(prev => (prev - 1 < 1 ? 1 : prev - 1));
  const handlePlus = () => setCount(prev => prev + 1);

  const productdetailfor = {
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    fade: true,
    asNavFor: nav2,
  };

  const productdetailnav = {
    slidesToShow: 4,
    slidesToScroll: 1,
    asNavFor: nav1,
    dots: false,
    arrows: false,
    centerMode: false,
    focusOnSelect: true,
    responsive: [{ breakpoint: 1199, settings: { centerMode: false } }],
  };

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.selling_price,
      image: product.image_path,
      quantity: count,
    });
    navigate('/cart');
  };

  useEffect(() => {
    setNav1(slider1.current);
    setNav2(slider2.current);
  }, []);

  // fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/product/get-product/${id}`);
        setProduct(res.data.data);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  // fetch reviews
  const loadReviews = async () => {
    try {
      setReviewsLoading(true);
      const res = await api.get(`/review/product/${id}?limit=50`);
      const { data, meta } = res.data || {};
      setReviews(Array.isArray(data) ? data : []);
      setReviewsMeta({
        count: meta?.count || 0,
        avgRating: meta?.avgRating ? Number(meta.avgRating) : null,
      });
    } catch (err) {
      console.error('Error loading reviews:', err);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadReviews();
  }, [id]);

  // submit review
  const onSubmitReview = async (e) => {
    e.preventDefault();
    setFormErr(null);
    setFormMsg(null);

    if (!isAuthed) {
      return navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    }
    if (!rating) return setFormErr('Please select a rating.');
    if (!comment.trim()) return setFormErr('Please write your review.');

    try {
      setSubmitting(true);
      await api.post('/review/submit', {
        product_id: Number(id),
        first_name: firstName,
        email,
        rating,
        comment,
      });
      setFormMsg('Thanks! Your review has been submitted.');
      setComment('');
      setRating(0);
      // refresh list + meta
      await loadReviews();
    } catch (e2) {
      const msg = e2?.response?.data?.message || 'Failed to submit review.';
      if (e2?.response?.status === 401) {
        return navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      }
      setFormErr(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (val) => {
    const n = Math.round(Number(val) || 0);
    return (
      <>
        {[1, 2, 3, 4, 5].map(i => (
          <i key={i} className={`${i <= n ? 'fas' : 'far'} fa-star`} />
        ))}
      </>
    );
  };

  if (loading) return <div>Loading product...</div>;
  if (error) return <div>{error}</div>;

  // images
  const images = [];
  if (product.image_path) images.push(product.image_path);
  if (product.additionalImages && Array.isArray(product.additionalImages)) {
    product.additionalImages.forEach(img => images.push(img));
  }

  const avg = reviewsMeta.avgRating;
  const reviewCount = reviewsMeta.count;

  return (
    <>
      <section>
        <div className="inner-banner-sec">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading  wow fadeInLeft" data-wow-duration="2s">
                  <h2>Product Detail</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="productdetailsec">
        <div className="container">
          <div className="row">
            {/* Gallery */}
            <div className="col-lg-6 col-md-6 col-12">
              <div className="mn-prd-sll wow fadeInUp" data-wow-duration="2s">
                <div className="productdetailfor">
                  <Slider {...productdetailfor} ref={slider1}>
                    {images.map((imgSrc, idx) => (
                      <div key={idx}>
                        <div className="productdetailportion">
                          <img
                            src={`${process.env.REACT_APP_UPLOAD_URI}/${imgSrc}`}
                            className="img-responsive"
                            alt={`product image ${idx + 1}`}
                            onError={(e) => { e.currentTarget.src = '/images/placeholder-product.png'; }}
                          />
                        </div>
                      </div>
                    ))}
                  </Slider>
                </div>
                <div className="productdetailnav">
                  <Slider {...productdetailnav} ref={slider2}>
                    {images.map((imgSrc, idx) => (
                      <div key={idx}>
                        <div className="productdetailsmallportion">
                          <img
                            src={`${process.env.REACT_APP_UPLOAD_URI}/${imgSrc}`}
                            className="img-responsive"
                            alt={`thumbnail ${idx + 1}`}
                            onError={(e) => { e.currentTarget.src = '/images/placeholder-product.png'; }}
                          />
                        </div>
                      </div>
                    ))}
                  </Slider>
                </div>
              </div>
            </div>

            {/* Detail */}
            <div className="col-lg-6 col-md-6 col-12 wow fadeInRight" data-wow-duration="2s">
              <div className="productdetailtext ">
                <h3 className="pull-left">{product.name}</h3>
                <div className="clearfix">
                  <ul>
                    <li>{renderStars(avg || 5)}</li>
                    <li>
                      <span>
                        {reviewCount} {reviewCount === 1 ? 'Review' : 'Reviews'}
                        {avg ? ` • ${Number(avg).toFixed(1)}/5` : ''}
                      </span>
                      <button
                        type="button"
                        className="wite-your-rewiew"
                        style={{ marginLeft: 8, background: 'none', border: 'none', cursor: 'pointer' }}
                        onClick={() => {
                          // open Reviews tab
                          const btn = document.querySelector('[data-bs-target="#messages"]');
                          if (btn) btn.click();
                          document.getElementById('review-form-anchor')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        Write your Review
                      </button>
                    </li>
                  </ul>
                </div>

                <ul className="product-detail-heading">
                  <li><span className="pull-rightnumber">£{product.selling_price}</span></li>
                </ul>
                <p>{product.short_details}</p>
                <strong>Availability: {product.stock} in stock</strong>

                <div className="productdetail-quanity-btn">
                  <div className="quanity product-detail">
                    <h2>quantity</h2>
                    <div className="num-block skin-2">
                      <div className="num-in">
                        <span className={`minus ${count <= 1 ? 'dis' : ''}`} onClick={handleMinus} />
                        <input
                          className="in-num"
                          type="text"
                          value={count}
                          readOnly
                        />
                        <span className="plus" onClick={handlePlus} />
                      </div>
                    </div>
                  </div>
                  <div className="productdetail-cart-btn">
                    <button onClick={handleAddToCart} className="theme-btn-1">Add To Cart</button>
                  </div>
                </div>
              </div>

              <div className="iconlist">
                <ul className="pro-points">
                  <li>SKU: {product.sku}</li>
                  <li>Category: {product.category_id}</li>
                  <li>Tags: {/* render if exists */}</li>
                  <li>Share
                    <Link to=""><i className="fab fa-facebook-f" /></Link>
                    <Link to=""><i className="fab fa-twitter" /></Link>
                    <Link to=""><i className="fab fa-linkedin-in" /></Link>
                    <Link to=""><i className="fab fa-instagram" /></Link>
                  </li>
                </ul>
              </div>
            </div>
            {/* /Detail */}
          </div>
        </div>
      </section>

      <section className="description wow fadeInUp" data-wow-duration="2s">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">

              <ul className="nav nav-tabs" id="myTab" role="tablist">
                <li className="nav-item" role="presentation">
                  <button className="nav-link active" id="profile-tab" data-bs-toggle="tab" data-bs-target="#profile" type="button" role="tab" aria-controls="profile" aria-selected="false">Description</button>
                </li>
                <li className="nav-item" role="presentation">
                  <button className="nav-link" id="settings-tab" data-bs-toggle="tab" data-bs-target="#settings" type="button" role="tab" aria-controls="settings" aria-selected="false">Additional Information</button>
                </li>
                <li className="nav-item" role="presentation">
                  <button className="nav-link" id="messages-tab" data-bs-toggle="tab" data-bs-target="#messages" type="button" role="tab" aria-controls="messages" aria-selected="false">Reviews</button>
                </li>
              </ul>

              <div className="tab-content">
                {/* Description */}
                <div className="tab-pane active" id="profile" role="tabpanel" aria-labelledby="profile-tab">
                  <p>{product.description}</p>
                </div>

                {/* Additional */}
                <div className="tab-pane" id="settings" role="tabpanel" aria-labelledby="settings-tab">
                  <p>Category ID: {product.category_id}</p>
                  <p>Created at: {product.created_at}</p>
                  <p>Updated at: {product.updated_at}</p>
                </div>

                {/* Reviews */}
                <div className="tab-pane" id="messages" role="tabpanel" aria-labelledby="messages-tab">
                  {/* Review Form */}
                  <div id="review-form-anchor" />
                  <form onSubmit={onSubmitReview}>
                    <div className="row">
                      <div className="col-md-6">
                        <input
                          type="text"
                          placeholder="First Name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          disabled={!isAuthed || submitting}
                        />
                      </div>
                      <div className="col-md-6">
                        <input
                          type="email"
                          placeholder="Your Email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={!isAuthed || submitting}
                        />
                      </div>

                      <div className="col-md-12">
                        <textarea
                          placeholder="Write Your Review"
                          rows={10}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          disabled={!isAuthed || submitting}
                        />
                        <div className="rev-btn">
                          <div className="form-group col-md-12">
                            <label className="d-block"><h6>Give Review</h6></label>
                            <div className="rate">
                              {[5, 4, 3, 2, 1].map(star => (
                                <span key={star} style={{ marginRight: 8 }}>
                                  <input
                                    type="radio"
                                    id={`star${star}`}
                                    name="rating"
                                    value={star}
                                    checked={rating === star}
                                    onChange={() => setRating(star)}
                                    disabled={!isAuthed || submitting}
                                  />
                                  <label htmlFor={`star${star}`} className="lblb">
                                    {star} {star === 1 ? 'star' : 'stars'}
                                  </label>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {formErr && (
                        <div className="col-12">
                          <p className="text-danger">{formErr}</p>
                        </div>
                      )}
                      {formMsg && (
                        <div className="col-12">
                          <p className="text-success">{formMsg}</p>
                        </div>
                      )}

                      {!isAuthed && (
                        <div className="col-12">
                          <p className="text-muted">
                            Please <Link to={`/login?next=${encodeURIComponent(window.location.pathname)}`}>log in</Link> to submit a review.
                          </p>
                        </div>
                      )}

                      <div className="review-btn">
                        <button type="submit" className="theme-btn-1" disabled={!isAuthed || submitting}>
                          {submitting ? 'Submitting…' : 'Submit'}
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Reviews List */}
                  <div className="testimonial-container prd-commets" style={{ marginTop: 24 }}>
                    {reviewsLoading ? (
                      <p>Loading reviews…</p>
                    ) : reviews.length === 0 ? (
                      <p>No reviews yet. Be the first to review this product.</p>
                    ) : (
                      reviews.map(rv => (
                        <div className="testi-box" key={rv.id}>
                          <div className="box-top">
                            <div className="profile">
                              <div className="profile-img">
                                <img src="/images/reviews-1.png" alt="avatar" />
                              </div>
                              <div className="name-user">
                                <strong>{rv.first_name || 'Anonymous'}</strong>
                                <span>{rv.email || ''}</span>
                              </div>
                            </div>
                            <div className="reviews">
                              {renderStars(rv.rating)}
                            </div>
                          </div>
                          <div className="client-comment">
                            <p>{rv.comment}</p>
                            <small className="text-muted">{new Date(rv.created_at).toLocaleString()}</small>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                {/* /Reviews */}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ProductDetail;
