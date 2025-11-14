import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import api from '../helpers/api';

// Only keep a simple email check for sanity.
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const Checkout = () => {
  const { cartItems, clearCart, getCartItemsForOrder } = useCart(); // Add getCartItemsForOrder
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user_data') || 'null');
  const userId = user?.id || null;

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [cms, setCms] = useState([]);
  const [cmsErr, setCmsErr] = useState(null);

  const [siteinfo, setSiteInfo] = useState([]);
  

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const [cmsRes] = await Promise.all([
          api.get('/cms/get-cms/checkout'),
        ]);

        if (!mounted) return;

        const cmsRows = Array.isArray(cmsRes?.data?.data) ? cmsRes.data.data : [];
        const siteRes = await api.get(`/api/get-site-info`);
        const site =
          Array.isArray(siteRes?.data) ? siteRes.data : Array.isArray(siteRes?.data?.data) ? siteRes.data.data : [];
        setSiteInfo(site);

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

  const [billingDetails, setBillingDetails] = useState({
    firstName: '',
    lastName: '',
    company: '',
    country: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
    email: '',
  });

  const [shippingDetails, setShippingDetails] = useState({
    firstName: '',
    lastName: '',
    company: '',
    country: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
  });

  const [sameAsBilling, setSameAsBilling] = useState(false);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('Stripe');

  const calculateSubtotal = () =>
    cartItems.reduce((acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 0), 0);

  const subtotal = calculateSubtotal();

  const shippingCost = () => {
    // Free shipping if subtotal is £49 or above
    if (subtotal >= 49) return 0;
    const sippi = siteinfo.filter((t) => t.type === 'shipping_fee');
    return parseInt(sippi[0]?.value) || 5.09;
  };


  const total = subtotal + shippingCost();

  // ---------- Global-ready, non-restrictive validation ----------
  const validateField = (name, value) => {
    const val = (value ?? '').toString().trim();

    switch (name) {
      case 'firstName':
      case 'lastName':
        if (!val) return 'Required';
        if (val.length < 2) return 'Too short';
        if (val.length > 100) return 'Too long';
        return null;

      case 'country':
      case 'city':
      case 'state':
        if (!val) return 'Required';
        if (val.length < 2) return 'Too short';
        return null;

      case 'address1':
        if (!val) return 'Required';
        if (val.length < 5) return 'Too short';
        return null;

      case 'address2':
        if (val && val.length < 2) return 'Too short';
        return null;

      case 'zip':
        if (!val) return 'Required';
        if (val.length < 2) return 'Too short';
        if (val.length > 20) return 'Too long';
        return null;

      case 'phone':
        if (!val) return 'Required';
        if (val.length < 5) return 'Too short';
        if (val.length > 25) return 'Too long';
        // No pattern restrictions; any characters allowed.
        return null;

      case 'email':
        if (!val) return 'Required';
        if (!emailRegex.test(val)) return 'Enter a valid email';
        return null;

      case 'company':
        if (val && val.length > 100) return 'Max 100 characters';
        return null;

      default:
        return null;
    }
  };

  const validateAll = (form = billingDetails, shippingForm = shippingDetails) => {
    const newErrors = {};

    // Validate billing details
    Object.keys(form).forEach((k) => {
      const msg = validateField(k, form[k]);
      if (msg) newErrors[k] = msg;
    });

    // Validate shipping details (only if not same as billing)
    if (!sameAsBilling) {
      Object.keys(shippingForm).forEach((k) => {
        const msg = validateField(k, shippingForm[k]);
        if (msg) newErrors[`shipping_${k}`] = msg;
      });
    }

    if (!cartItems || cartItems.length === 0) newErrors._cart = 'Your cart is empty';
    if (total <= 0) newErrors._total = 'Total must be greater than 0';
    if (!['standard'].includes(shippingMethod)) newErrors._shipping = 'Choose a valid shipping method';
    if (!['square', 'Stripe'].includes(paymentMethod)) newErrors._payment = 'Choose a valid payment method';
    return newErrors;
  };
  // --------------------------------------------------------------

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const next = { ...billingDetails, [name]: value };
    setBillingDetails(next);

    if (touched[name]) {
      const msg = validateField(name, next[name]);
      setErrors((prev) => ({ ...prev, [name]: msg || undefined }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const msg = validateField(name, billingDetails[name]);
    setErrors((prev) => ({ ...prev, [name]: msg || undefined }));
  };

  const handleShippingInputChange = (e) => {
    const { name, value } = e.target;
    const next = { ...shippingDetails, [name]: value };
    setShippingDetails(next);

    if (touched[`shipping_${name}`]) {
      const msg = validateField(name, next[name]);
      setErrors((prev) => ({ ...prev, [`shipping_${name}`]: msg || undefined }));
    }
  };

  const handleShippingBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [`shipping_${name}`]: true }));
    const msg = validateField(name, shippingDetails[name]);
    setErrors((prev) => ({ ...prev, [`shipping_${name}`]: msg || undefined }));
  };

  const handleSameAsBillingChange = (e) => {
    const checked = e.target.checked;
    setSameAsBilling(checked);

    if (checked) {
      // Copy billing details to shipping details
      setShippingDetails({
        firstName: billingDetails.firstName,
        lastName: billingDetails.lastName,
        company: billingDetails.company,
        country: billingDetails.country,
        address1: billingDetails.address1,
        address2: billingDetails.address2,
        city: billingDetails.city,
        state: billingDetails.state,
        zip: billingDetails.zip,
        phone: billingDetails.phone,
      });

      // Clear shipping errors when copying
      const clearedErrors = { ...errors };
      Object.keys(shippingDetails).forEach(key => {
        delete clearedErrors[`shipping_${key}`];
      });
      setErrors(clearedErrors);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const newErrors = validateAll(billingDetails, shippingDetails);
    setErrors(newErrors);

    // Mark both billing and shipping fields as touched
    const billingTouched = Object.keys(billingDetails).reduce((acc, k) => ({ ...acc, [k]: true }), {});
    const shippingTouched = !sameAsBilling
      ? Object.keys(shippingDetails).reduce((acc, k) => ({ ...acc, [`shipping_${k}`]: true }), {})
      : {};
    setTouched({ ...billingTouched, ...shippingTouched });

    if (Object.keys(newErrors).length > 0) {
      const firstErrorField = Object.keys(billingDetails).find((k) => newErrors[k]) ||
                              Object.keys(shippingDetails).find((k) => newErrors[`shipping_${k}`]);
      if (firstErrorField) {
        const el = document.querySelector(`[name="${firstErrorField}"]`);
        if (el?.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setSubmitting(true);

    // Use getCartItemsForOrder to get items with full base64 images
    const orderItems = getCartItemsForOrder();

    // Use shipping details from billing if checkbox is checked
    const finalShippingDetails = sameAsBilling ? billingDetails : shippingDetails;

    const payload = {
      userId,
      billingDetails: {
        billingFirstName: billingDetails.firstName.trim(),
        billingLastName: billingDetails.lastName.trim(),
        billingCompany: billingDetails.company.trim(),
        billingCountry: billingDetails.country.trim(),
        billingAddress1: billingDetails.address1.trim(),
        billingAddress2: billingDetails.address2.trim(),
        billingCity: billingDetails.city.trim(),
        billingState: billingDetails.state.trim(),
        billingZip: billingDetails.zip.trim(),
        billingPhone: billingDetails.phone.trim(),
        billingEmail: billingDetails.email.trim(),
      },
      shippingDetails: {
        shippingFirstName: finalShippingDetails.firstName.trim(),
        shippingLastName: finalShippingDetails.lastName.trim(),
        shippingCompany: finalShippingDetails.company.trim(),
        shippingCountry: finalShippingDetails.country.trim(),
        shippingAddress1: finalShippingDetails.address1.trim(),
        shippingAddress2: finalShippingDetails.address2.trim(),
        shippingCity: finalShippingDetails.city.trim(),
        shippingState: finalShippingDetails.state.trim(),
        shippingZip: finalShippingDetails.zip.trim(),
        shippingPhone: finalShippingDetails.phone.trim(),
        shippingEmail: finalShippingDetails.email.trim(),
      },
      sameAsBilling,
      cartItems: orderItems, // Use the processed items with base64 images
      shippingMethod,
      paymentMethod,
      subtotal,
      shippingCost: shippingCost(),
      total,
    };

    try {
      const response = await api.post('/orders/place-order', payload);
      const data = response.data;
      if (data?.success && data?.orderId) {
        if (typeof clearCart === 'function') clearCart();
        navigate(`/payment/${data.orderId}`, { state: { total } });
      } else {
        alert(data?.message || 'Failed to place order. Please try again.');
      }
    } catch (error) {
      console.error('Order submission error:', error);
      alert('There was an error placing your order.');
    } finally {
      setSubmitting(false);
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

      <section className="checkout_page">
        <div className="container">
          <div className="row">
            {/* Billing details form */}
            <div className="col-sm-8">
              <div className="billing_form wow fadeInLeftBig" data-wow-duration="2s">
                <h3>Billing Details</h3>

                {(errors._cart || errors._total || errors._shipping || errors._payment) && (
                  <div className="alert alert-danger" role="alert">
                    {errors._cart && <div>{errors._cart}</div>}
                    {errors._total && <div>{errors._total}</div>}
                    {errors._shipping && <div>{errors._shipping}</div>}
                    {errors._payment && <div>{errors._payment}</div>}
                  </div>
                )}

                <form onSubmit={handlePlaceOrder} noValidate>
                  <div className="row">
                    <div className="col-sm-6">
                      <label>First Name*</label>
                      <input
                        type="text"
                        name="firstName"
                        value={billingDetails.firstName}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.firstName}
                        aria-describedby="err-firstName"
                        required
                      />
                      {errors.firstName && <small id="err-firstName" className="text-danger d-block mt-1">{errors.firstName}</small>}
                    </div>

                    <div className="col-sm-6">
                      <label>Last Name*</label>
                      <input
                        type="text"
                        name="lastName"
                        value={billingDetails.lastName}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.lastName}
                        aria-describedby="err-lastName"
                        required
                      />
                      {errors.lastName && <small id="err-lastName" className="text-danger d-block mt-1">{errors.lastName}</small>}
                    </div>

                    <div className="col-sm-12">
                      <label>Company Name (Optional)</label>
                      <input
                        type="text"
                        name="company"
                        value={billingDetails.company}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.company}
                        aria-describedby="err-company"
                      />
                      {errors.company && <small id="err-company" className="text-danger d-block mt-1">{errors.company}</small>}
                    </div>

                    <div className="col-sm-12">
                      <label>Country / Region *</label>
                      <input
                        type="text"
                        name="country"
                        placeholder="Country"
                        value={billingDetails.country}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.country}
                        aria-describedby="err-country"
                        required
                      />
                      {errors.country && <small id="err-country" className="text-danger d-block mt-1">{errors.country}</small>}
                    </div>

                    <div className="col-sm-12">
                      <label>Street Address*</label>
                      <input
                        type="text"
                        name="address1"
                        placeholder="House number and street name"
                        value={billingDetails.address1}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.address1}
                        aria-describedby="err-address1"
                        required
                      />
                      {errors.address1 && <small id="err-address1" className="text-danger d-block mt-1">{errors.address1}</small>}
                      <input
                        type="text"
                        name="address2"
                        placeholder="Apartment, suite, unit, etc. (optional)"
                        value={billingDetails.address2}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.address2}
                        aria-describedby="err-address2"
                      />
                      {errors.address2 && <small id="err-address2" className="text-danger d-block mt-1">{errors.address2}</small>}
                    </div>

                    <div className="col-sm-6">
                      <label>Town / City *</label>
                      <input
                        type="text"
                        name="city"
                        value={billingDetails.city}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.city}
                        aria-describedby="err-city"
                        required
                      />
                      {errors.city && <small id="err-city" className="text-danger d-block mt-1">{errors.city}</small>}
                    </div>

                    <div className="col-sm-6">
                      <label>State / Region *</label>
                      <input
                        type="text"
                        name="state"
                        placeholder="State, province, territory, etc."
                        value={billingDetails.state}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.state}
                        aria-describedby="err-state"
                        required
                      />
                      {errors.state && <small id="err-state" className="text-danger d-block mt-1">{errors.state}</small>}
                    </div>

                    <div className="col-sm-6">
                      <label>Postcode / ZIP *</label>
                      <input
                        type="text"
                        name="zip"
                        value={billingDetails.zip}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.zip}
                        aria-describedby="err-zip"
                        required
                      />
                      {errors.zip && <small id="err-zip" className="text-danger d-block mt-1">{errors.zip}</small>}
                    </div>

                    <div className="col-sm-6">
                      <label>Phone*</label>
                      <input
                        type="tel"
                        name="phone"
                        inputMode="tel"
                        placeholder="Phone number"
                        value={billingDetails.phone}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.phone}
                        aria-describedby="err-phone"
                        required
                      />
                      {errors.phone && <small id="err-phone" className="text-danger d-block mt-1">{errors.phone}</small>}
                    </div>

                    <div className="col-sm-12">
                      <label>Email Address*</label>
                      <input
                        type="email"
                        name="email"
                        value={billingDetails.email}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.email}
                        aria-describedby="err-email"
                        required
                      />
                      {errors.email && <small id="err-email" className="text-danger d-block mt-1">{errors.email}</small>}
                    </div>
                  </div>

                  {/* Shipping Information Section */}
                  <div className="row mt-4">
                    <div className="col-sm-12">
                      <div className="form-check" style={{ padding: '15px 25px', borderTop: '2px solid #eee', borderBottom: '2px solid #eee' }}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="sameAsBilling"
                          checked={sameAsBilling}
                          onChange={handleSameAsBillingChange}
                          style={{ marginTop: '0.4rem' }}
                        />
                        <label className="form-check-label" htmlFor="sameAsBilling" style={{ marginLeft: '8px', marginBottom: '0', fontWeight: '500' }}>
                          Shipping information same as billing information
                        </label>
                      </div>
                    </div>
                  </div>

                  {!sameAsBilling && (
                    <>
                      <h3 style={{ marginTop: '30px', marginBottom: '20px' }}>Shipping Details</h3>
                      <div className="row">
                        <div className="col-sm-6">
                          <label>First Name*</label>
                          <input
                            type="text"
                            name="firstName"
                            value={shippingDetails.firstName}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_firstName}
                            aria-describedby="err-shipping-firstName"
                            required
                          />
                          {errors.shipping_firstName && <small id="err-shipping-firstName" className="text-danger d-block mt-1">{errors.shipping_firstName}</small>}
                        </div>

                        <div className="col-sm-6">
                          <label>Last Name*</label>
                          <input
                            type="text"
                            name="lastName"
                            value={shippingDetails.lastName}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_lastName}
                            aria-describedby="err-shipping-lastName"
                            required
                          />
                          {errors.shipping_lastName && <small id="err-shipping-lastName" className="text-danger d-block mt-1">{errors.shipping_lastName}</small>}
                        </div>

                        <div className="col-sm-12">
                          <label>Company Name (Optional)</label>
                          <input
                            type="text"
                            name="company"
                            value={shippingDetails.company}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_company}
                            aria-describedby="err-shipping-company"
                          />
                          {errors.shipping_company && <small id="err-shipping-company" className="text-danger d-block mt-1">{errors.shipping_company}</small>}
                        </div>

                        <div className="col-sm-12">
                          <label>Country / Region *</label>
                          <input
                            type="text"
                            name="country"
                            placeholder="Country"
                            value={shippingDetails.country}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_country}
                            aria-describedby="err-shipping-country"
                            required
                          />
                          {errors.shipping_country && <small id="err-shipping-country" className="text-danger d-block mt-1">{errors.shipping_country}</small>}
                        </div>

                        <div className="col-sm-12">
                          <label>Street Address*</label>
                          <input
                            type="text"
                            name="address1"
                            placeholder="House number and street name"
                            value={shippingDetails.address1}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_address1}
                            aria-describedby="err-shipping-address1"
                            required
                          />
                          {errors.shipping_address1 && <small id="err-shipping-address1" className="text-danger d-block mt-1">{errors.shipping_address1}</small>}
                          <input
                            type="text"
                            name="address2"
                            placeholder="Apartment, suite, unit, etc. (optional)"
                            value={shippingDetails.address2}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_address2}
                            aria-describedby="err-shipping-address2"
                          />
                          {errors.shipping_address2 && <small id="err-shipping-address2" className="text-danger d-block mt-1">{errors.shipping_address2}</small>}
                        </div>

                        <div className="col-sm-6">
                          <label>Town / City *</label>
                          <input
                            type="text"
                            name="city"
                            value={shippingDetails.city}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_city}
                            aria-describedby="err-shipping-city"
                            required
                          />
                          {errors.shipping_city && <small id="err-shipping-city" className="text-danger d-block mt-1">{errors.shipping_city}</small>}
                        </div>

                        <div className="col-sm-6">
                          <label>State / Region *</label>
                          <input
                            type="text"
                            name="state"
                            placeholder="State, province, territory, etc."
                            value={shippingDetails.state}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_state}
                            aria-describedby="err-shipping-state"
                            required
                          />
                          {errors.shipping_state && <small id="err-shipping-state" className="text-danger d-block mt-1">{errors.shipping_state}</small>}
                        </div>

                        <div className="col-sm-6">
                          <label>Postcode / ZIP *</label>
                          <input
                            type="text"
                            name="zip"
                            value={shippingDetails.zip}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_zip}
                            aria-describedby="err-shipping-zip"
                            required
                          />
                          {errors.shipping_zip && <small id="err-shipping-zip" className="text-danger d-block mt-1">{errors.shipping_zip}</small>}
                        </div>

                        <div className="col-sm-6">
                          <label>Phone*</label>
                          <input
                            type="tel"
                            name="phone"
                            inputMode="tel"
                            placeholder="Phone number"
                            value={shippingDetails.phone}
                            onChange={handleShippingInputChange}
                            onBlur={handleShippingBlur}
                            aria-invalid={!!errors.shipping_phone}
                            aria-describedby="err-shipping-phone"
                            required
                          />
                          {errors.shipping_phone && <small id="err-shipping-phone" className="text-danger d-block mt-1">{errors.shipping_phone}</small>}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="check-out-btn text-center" style={{ marginTop: '20px' }}>
                    <button type="submit" className="theme-btn-1" disabled={submitting}>
                      {submitting ? 'Placing Order…' : 'Place Order'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Order Summary, Shipping, Payment */}
            <div className="col-sm-4">
              <div className="cart_sidebar wow fadeInRightBig" data-wow-duration="2s">
                <h3>Your Order</h3>
                <h5 className="h-sub">Product</h5>

                <ul className="cart_lst">
                  {cartItems.length === 0 ? (
                    <li>Your cart is empty</li>
                  ) : (
                    cartItems.map((item) => (
                      <li key={item.id}>
                        {item.name}
                        {item.custom_image_thumbnail && (
                          <small className="text-info d-block">(Custom Image)</small>
                        )}
                        x{item.quantity}{' '}
                        <span>£{(Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)}</span>
                      </li>
                    ))
                  )}
                  {cartItems.length > 0 && (
                    <li>
                      Subtotal
                      <span>£{subtotal.toFixed(2)}</span>
                    </li>
                  )}
                </ul>

                <h4>Shipping</h4>
                <ul className="shipping-ul">
                  <li>
                    <input
                      type="radio"
                      name="shipping"
                      id="standard"
                      value="standard"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                    />
                    <label htmlFor="standard">
                      Standard Shipping:
                      {subtotal >= 50 ? (
                        <span style={{ color: '#22c55e', fontWeight: '600', marginLeft: '5px' }}>
                          FREE
                        </span>
                      ) : (
                        <span style={{ marginLeft: '5px' }}>£5.09</span>
                      )}
                    </label>
                  </li>
                </ul>

                {subtotal < 50 && (
                  <div className="alert alert-info mt-2" style={{ fontSize: '0.85rem', padding: '0.5rem' }}>
                    <i className="fas fa-info-circle me-2"></i>
                    Add £{(50 - subtotal).toFixed(2)} more for free delivery!
                  </div>
                )}

                <h5 className="h-sub mt-3">
                  Subtotal <span>£{subtotal.toFixed(2)}</span>
                </h5>
                <h5 className="h-sub">
                  Shipping <span>£{shippingCost().toFixed(2)}</span>
                </h5>
                <h5 className="h-sub mt-3">
                  Total <span>£{total.toFixed(2)}</span>
                </h5>

                <h6 className="payment-h">Payment Method</h6>
                <ul className="radiosss">
                  <li>
                    <input
                      type="radio"
                      name="payment"
                      id="square"
                      value="square"
                      disabled={true}
                      checked={paymentMethod === 'Stripe'}
                      onChange={() => setPaymentMethod('Stripe')}
                    />
                    <label htmlFor="square">Stripe</label>
                  </li>
                </ul>
              </div>
            </div>
          </div>{/* row */}
        </div>{/* container */}
      </section>
    </>
  );
};

export default Checkout;