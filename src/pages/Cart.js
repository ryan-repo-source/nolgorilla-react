import React, { useEffect,useState } from "react";
import api from "../helpers/api";
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, getImageUrl } = useCart();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [cms, setCms] = useState([]);
  const [cmsErr, setCmsErr] = useState(null);

  useEffect(() => {
      let mounted = true;
      (async () => {
        setLoading(true);
        setErr(null);
        try {
          const [cmsRes] = await Promise.all([
            api.get('/cms/get-cms/cart'), 
          ]);

          if (!mounted) return;

          const cmsRows = Array.isArray(cmsRes?.data?.data) ? cmsRes.data.data : [];

          setCms(cmsRows);
        } catch (e) {
          console.error(e);
          setErr('Failed to load content. Please try again.');
           setCmsErr('CMS failed to load.');
        } finally {
          setLoading(false);
        }
      })();
      return () => { mounted = false; };
    }, []);

  // If empty, bounce to Products
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/products', { replace: true, state: { notice: 'Your cart is empty.' } });
    }
  }, [cartItems, navigate]);

  const handleMinus = (cartKey, quantity) => {
    const newQty = quantity - 1 < 1 ? 1 : quantity - 1;
    updateQuantity(cartKey, newQty);
  };

  const handlePlus = (cartKey, quantity) => {
    updateQuantity(cartKey, quantity + 1);
  };

  // Helper to format variant display
  const formatVariantDisplay = (selectedVariants) => {
    if (!selectedVariants || selectedVariants.length === 0) return null;
    return selectedVariants.map(v => v.option_name).join(', ');
  };

  const calculateSubtotal = () =>
    cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const shipping = 0.00;
  const subtotal = calculateSubtotal();
  const total = subtotal + shipping;

  // Optional: short-circuit render while navigate runs
  if (cartItems.length === 0) return null;

   if (loading) {
    return (
      <section className="main_slider d-flex align-items-center justify-content-center" style={{minHeight: 320}}>
        <div className="spinner-border" role="status" aria-label="Loading..." />
      </section>
    );
  }

  if (err) {
    return (
      <section className="main_slider">
        <div className="container py-5">
          <div className="alert alert-danger mb-0">{err}</div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section>
        <div
          className="inner-banner-sec"
          style={{
            backgroundImage: `url(${process.env.REACT_APP_UPLOAD_URI}/${cms[0]?.image1})`,
          }}
        >
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading  wow fadeInLeft" data-wow-duration="2s">
                  <h2>{cms[0]?.title}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="inner-cart-sec">
        <section className="shopping_cart">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-7 col-sm-12 col-12 wow fadeInLeft" data-wow-duration="2s">
                <div className="shopping_cart_table">
                  <h2>Shopping Cart</h2>
                  <div className="table-responsive">
                    <table className="w-100">
                      <thead>
                        <tr>
                          <th className="w-60">Product</th>
                          <th>Quantity</th>
                          <th>Total Price</th>
                          <th>{/* Empty for remove button */}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cartItems.length === 0 ? (
                          <tr>
                            <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                              Your cart is empty.
                            </td>
                          </tr>
                        ) : (
                          cartItems.map((item) => {
                            const variantDisplay = formatVariantDisplay(item.selected_variants);
                            const hasCustomImage = !!item.custom_image_thumbnail;
                            const imageUrl = `${process.env.REACT_APP_UPLOAD_URI}/${item.image}`
                            const customImg = hasCustomImage && getImageUrl(item)
                            return (
                              <tr key={item.cartKey || item.id}>
                                <td>
                                  <div className="cart_box_product">
                                    <div className="cart_product_img" style={{ position: 'relative' }}>
                                      <img 
                                        src={imageUrl} 
                                        alt={item.name} 
                                        style={{
                                          width: '80px',
                                          height: '80px',
                                          objectFit: 'cover',
                                          borderRadius: '8px'
                                        }}
                                      />
                                    </div>
                                    <div className="cart_product_name">
                                      <p>{item.name}</p>
                                      
                                      {/* Display selected variants */}
                                      {variantDisplay && (
                                        <small className="text-muted d-block mt-1">
                                          <strong>Options:</strong> {variantDisplay}
                                        </small>
                                      )}
                                      
                                      {/* Display variant details in list */}
                                      {item.selected_variants && item.selected_variants.length > 0 && (
                                        <div className="mt-0" style={{ fontSize: '0.85em' }}>
                                          {item.selected_variants.map((variant, idx) => (
                                            <div key={idx} className="text-muted">
                                              <strong>{variant.variant_name}:</strong> {variant.option_name}
                                              {parseFloat(variant.additional_price || 0) > 0 && (
                                                <span className="ms-1">(+£{parseFloat(variant.additional_price).toFixed(2)})</span>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                      
                                      {/* Display custom image notice - ONLY for custom images */}
                                      {hasCustomImage && (
                                        <div className="custom-image-notice">
                                          <small className="text-info">
                                            { customImg && <img src={customImg} alt="Custom Design" style={{ width: '50px'}} />}
                                          </small>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div className="quanity product-detail">
                                    <div className="num-block skin-2">
                                      <div className="num-in">
                                        <span
                                          className={`minus ${item.quantity <= 1 ? 'dis' : ''}`}
                                          onClick={() => handleMinus(item.cartKey || item.id, item.quantity)}
                                        />
                                        <input
                                          className="in-num"
                                          type="text"
                                          value={item.quantity}
                                          readOnly
                                        />
                                        <span
                                          className="plus"
                                          onClick={() => handlePlus(item.cartKey || item.id, item.quantity)}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <p className="t_price">£{(item.price * item.quantity).toFixed(2)}</p>
                                </td>
                                <td>
                                  <button 
                                    onClick={() => removeFromCart(item.cartKey || item.id)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      color: '#dc3545',
                                      cursor: 'pointer',
                                      fontSize: '1.2rem'
                                    }}
                                  >
                                    <i className="fas fa-times" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="cart_recipt">
                    <Link to="/products">
                      <i className="fas fa-angle-left" /> Continue Shopping
                    </Link>

                    <Link to="/checkout">
                      Checkout
                      <i className="fas fa-angle-right" />      
                    </Link>

                    <div className="recipt">
                      <ul>
                        <li>
                          Subtotal <span>£{subtotal.toFixed(2)}</span>
                        </li>
                        <li>
                          Total <span>£{total.toFixed(2)}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .cart_box_product {
          display: flex;
          align-items: flex-start;
          position: relative;
          gap: 15px;
        }
        
        .cart_product_name {
          flex: 1;
        }
        
        .cart_product_name p {
          margin: 0;
          font-weight: 600;
          font-size: 1.1rem;
        }
        
        .custom-image-notice {
          padding: 5px;
          background: #e7f3ff;
          border-radius: 4px;
          border-left: 3px solid #c89d3d;
          display: inline-block;
          position: absolute;
          top: 20px;
          right: 50px;
        }
        
        @media (max-width: 768px) {
          .cart_box_product {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .cart_product_img {
            align-self: center;
          }
        }
      `}</style>
    </>
  );
};

export default Cart;