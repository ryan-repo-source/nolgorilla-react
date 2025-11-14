import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const Payment = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const total = location.state?.total || 0;
  const customerEmail = location.state?.email || '';

  const [isLoading, setIsLoading] = useState(false);
  const [stripe, setStripe] = useState(null);
  const [elements, setElements] = useState(null);
  const [paymentElement, setPaymentElement] = useState(null);
  const [orderData, setOrderData] = useState(null);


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
          api.get('/cms/get-cms/payment'),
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

  useEffect(() => {
    const loadStripe = async () => {
      if (!window.Stripe) {
        const script = document.createElement('script');
        script.src = 'https://js.stripe.com/v3/';
        script.async = false;
        script.onload = initializeStripe;
        document.body.appendChild(script);
      } else {
        initializeStripe();
      }
    };

    const initializeStripe = async () => {
      try {
        const getOrder = await api.get(`/orders/orders/${orderId}`);
        const order = getOrder.data.data;

        // Save order data to state
        setOrderData(order);

        // Get Stripe publishable key
        const configResponse = await api.get('/orders/config/stripe');
        const { publishableKey } = configResponse.data;
        // Initialize Stripe
        const stripeInstance = window.Stripe(publishableKey);
        setStripe(stripeInstance);
        console.log(order)
        // Create payment intent
        const paymentResponse = await api.post('/orders/create-payment-intent', {
          amount: order.total,
          orderId: orderId,
          customerEmail: order.billing_email,
        });

        const { clientSecret } = paymentResponse.data;

        // Create elements
        const elementsInstance = stripeInstance.elements({ clientSecret });
        setElements(elementsInstance);

        // Create and mount payment element
        const paymentElementInstance = elementsInstance.create('payment');

        const container = document.getElementById('card-container');
        if (container.hasChildNodes()) {
          container.innerHTML = '';
        }

        paymentElementInstance.mount('#card-container');
        setPaymentElement(paymentElementInstance);

      } catch (error) {
        console.error('Stripe init error:', error);
        alert('Failed to load payment form.');
      }
    };

    loadStripe();

    return () => {
      const container = document.getElementById('card-container');
      if (container) container.innerHTML = '';
    };
  }, [orderId, total, customerEmail]);

  const handlePayment = async () => {
    if (!stripe || !elements) {
      alert('Payment form not initialized.');
      return;
    }

    setIsLoading(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        throw new Error(error.message);
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Confirm payment on backend
        const response = await api.post(`/orders/${orderId}/confirm-payment`, {
          paymentIntentId: paymentIntent.id,
        });

        const data = response.data;

        if (data.success) {
          navigate('/thank-you');
        } else {
          alert('Payment failed: ' + (data.message || 'Unknown error'));
        }
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('An error occurred during payment: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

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
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>{cms[0]?.title}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row">
            {/* Left Column - Order Details */}
            <div className="col-lg-7 mb-4">
              {/* Order Items Card */}
              {orderData && (
                <div className="card shadow-sm mb-4">
                  <div className="card-header bg-white py-3">
                    <h5 className="mb-0 fw-bold">Order Items</h5>
                  </div>
                  <div className="card-body">
                    {orderData.items?.map((item, index) => (
                      <div key={index} className="order-item mb-3 pb-3 border-bottom">
                        <div className="row align-items-center">
                          <div className="col-3">
                            <img
                              src={`${process.env.REACT_APP_UPLOAD_URI}/${item.image}`}
                              alt={item.name}
                              className="img-fluid rounded"
                              style={{ maxHeight: '180px', objectFit: 'cover' }}
                            />
                          </div>
                          <div className="col-7">
                            <h6 className="mb-1 fw-bold">{item.name}</h6>
                            <p className="mb-1 text-muted small">Quantity: {item.quantity}</p>
                            <p className="mb-2 fw-semibold text-primary">£{Number(item.price).toFixed(2)}</p>

                            {/* Variations */}
                            {item.variations && item.variations.length > 0 && (
                              <div className="variations-list mt-2">
                                {item.variations.map((variation, vIndex) => (
                                  <div key={vIndex} className="d-flex align-items-center mb-1">
                                    <span className="badge bg-light text-dark me-2">
                                      {variation.variant_name}:
                                    </span>
                                    <span className="small">{variation.option_name}</span>
                                    {variation.additional_price > 0 && (
                                      <span className="small text-success ms-2">
                                        +£{Number(variation.additional_price).toFixed(2)}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Custom Image */}
                            {item.custom_image_path && (
                              <div className="mt-2 col-2">
                                <img
                                  src={`${process.env.REACT_APP_UPLOAD_URI}/${item.custom_image_path}`}
                                  alt={item.name}
                                  className="img-fluid rounded"
                                  style={{ maxHeight: '80px', objectFit: 'cover' }}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Billing Information Card */}
              {orderData && (
                <div className="card shadow-sm mb-4">
                  <div className="card-header bg-white py-3">
                    <h5 className="mb-0 fw-bold">Billing Information</h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <p className="mb-1 text-muted small">Full Name</p>
                        <p className="mb-0 fw-semibold">
                          {orderData.billing_first_name} {orderData.billing_last_name}
                        </p>
                      </div>
                      <div className="col-md-6 mb-3">
                        <p className="mb-1 text-muted small">Email</p>
                        <p className="mb-0 fw-semibold">{orderData.billing_email}</p>
                      </div>
                      <div className="col-md-6 mb-3">
                        <p className="mb-1 text-muted small">Phone</p>
                        <p className="mb-0 fw-semibold">{orderData.billing_phone}</p>
                      </div>
                      {orderData.billing_company && (
                        <div className="col-md-6 mb-3">
                          <p className="mb-1 text-muted small">Company</p>
                          <p className="mb-0 fw-semibold">{orderData.billing_company}</p>
                        </div>
                      )}
                      <div className="col-12 mb-3">
                        <p className="mb-1 text-muted small">Address</p>
                        <p className="mb-0 fw-semibold">
                          {orderData.billing_address1}
                          {orderData.billing_address2 && <>, {orderData.billing_address2}</>}
                        </p>
                      </div>
                      <div className="col-md-4 mb-3">
                        <p className="mb-1 text-muted small">City</p>
                        <p className="mb-0 fw-semibold">{orderData.billing_city}</p>
                      </div>
                      <div className="col-md-4 mb-3">
                        <p className="mb-1 text-muted small">State</p>
                        <p className="mb-0 fw-semibold">{orderData.billing_state}</p>
                      </div>
                      <div className="col-md-4 mb-3">
                        <p className="mb-1 text-muted small">ZIP Code</p>
                        <p className="mb-0 fw-semibold">{orderData.billing_zip}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Payment */}
            <div className="col-lg-5">
              {/* Order Summary Card */}
              {orderData ? (
                <div className="card shadow-sm mb-4">
                  <div className="card-header bg-white py-3">
                    <h5 className="mb-0 fw-bold">Order Summary</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <p className="mb-1 text-muted small">Order ID</p>
                      <p className="mb-0 fw-semibold">#{orderId}</p>
                    </div>

                    <hr className="my-3" />

                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">Subtotal</span>
                      <span className="fw-semibold">£{Number(orderData.subtotal).toFixed(2)}</span>
                    </div>

                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">Shipping</span>
                      <span className="fw-semibold">
                        {Number(orderData.shipping_cost) === 0 ? (
                          <span className="text-success">Free</span>
                        ) : (
                          `£${Number(orderData.shipping_cost).toFixed(2)}`
                        )}
                      </span>
                    </div>

                    <hr className="my-3" />

                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="fs-5 fw-bold">Total</span>
                      <span className="fs-4 fw-bold text-primary">
                        £{Number(orderData.total).toFixed(2)}
                      </span>
                    </div>

                    <div className="d-flex align-items-center text-muted small">
                      <i className="fas fa-shield-alt me-2"></i>
                      <span>Your payment information is encrypted and secure</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="card shadow-sm mb-4">
                  <div className="card-body text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading order details...</p>
                  </div>
                </div>
              )}

              {/* Payment Form Card */}
              <div className="card shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                  <h5 className="mb-0 fw-bold">Payment Details</h5>
                </div>
                <div className="card-body">
                  <div id="card-container" className="mb-4"></div>

                  <button
                    onClick={handlePayment}
                    className="btn btn-primary btn-lg w-100 py-3"
                    disabled={isLoading || !stripe || !elements}
                    style={{
                      fontSize: '1.1rem',
                      fontWeight: '600',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-lock me-2"></i>
                        Pay £{orderData ? Number(orderData.total).toFixed(2) : Number(total).toFixed(2)}
                      </>
                    )}
                  </button>

                  <div className="text-center mt-3">
                    <small className="text-muted">
                      By completing this payment, you agree to our terms and conditions
                    </small>
                  </div>
                </div>
              </div>

              {/* Security Badges */}
              <div className="text-center">
                <div className="d-flex justify-content-center align-items-center flex-wrap gap-3 text-muted small">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-lock me-2"></i>
                    <span>SSL Encrypted</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-credit-card me-2"></i>
                    <span>Stripe Powered</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle me-2"></i>
                    <span>PCI Compliant</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        #card-container {
          min-height: 120px;
          padding: 20px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          background-color: #fafafa;
        }
        .fw-semibold{
          color:#333333;
        }
        .card {
          border: none;
          border-radius: 12px;
        }

        .card-header {
          border-bottom: 2px solid #f0f0f0;
        }

        .order-item:last-child {
          border-bottom: none !important;
          margin-bottom: 0 !important;
          padding-bottom: 0 !important;
        }

        .variations-list {
          background-color: #f8f9fa;
          padding: 8px;
          border-radius: 6px;
        }

        .badge {
          font-weight: 600;
          padding: 4px 8px;
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
        }

        .btn-primary:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .sticky-top {
          position: sticky;
          top: 20px;
          z-index: 100;
        }

        @media (max-width: 991px) {
          .sticky-top {
            position: relative;
            top: 0;
          }
        }
      `}</style>
    </>
  );
};

export default Payment;