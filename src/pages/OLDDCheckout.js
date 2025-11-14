import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const Checkout = () => {
  const { cartItems, clearCart } = useCart(); // clearCart is optional if you have it
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user_data')); 
  const userId = user?.id || null;
  console.log(userId);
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

  const [shippingMethod, setShippingMethod] = useState('free');
  const [paymentMethod, setPaymentMethod] = useState('square');

  const calculateSubtotal = () =>
    cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const shippingCost = () => {
    switch (shippingMethod) {
      case 'flat':
        return 5.0;
      default:
        return 0;
    }
  };

  const subtotal = calculateSubtotal();
  const total = subtotal + shippingCost();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBillingDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    const payload = {
      userId: userId, 
      billingDetails: {
        billingFirstName: billingDetails.firstName,
        billingLastName: billingDetails.lastName,
        billingCompany: billingDetails.company,
        billingCountry: billingDetails.country,
        billingAddress1: billingDetails.address1,
        billingAddress2: billingDetails.address2,
        billingCity: billingDetails.city,
        billingState: billingDetails.state,
        billingZip: billingDetails.zip,
        billingPhone: billingDetails.phone,
        billingEmail: billingDetails.email,
      },
      cartItems,
      shippingMethod,
      paymentMethod,
      subtotal,
      shippingCost: shippingCost(),
      total,
    };
    try {
      const response = await api.post('/orders/place-order', payload);
      const data = response.data;
      if (data.success) {
        if (typeof clearCart === 'function') clearCart();
        // Navigate to payment page with orderId
       // navigate(`/payment/${data.orderId}`);
        navigate(`/payment/${data.orderId}`, { state: { total } });
      } else {
        alert('Failed to place order. Please try again.');
      }
    } catch (error) {
      console.error('Order submission error:', error);
      alert('There was an error placing your order.');
    }
};


  return (
    <>
      <section>
        <div className="inner-banner-sec">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>Checkout</h2>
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
                <form onSubmit={handlePlaceOrder}>
                  <div className="row">
                    <div className="col-sm-6">
                      <label>First Name*</label>
                      <input
                        type="text"
                        name="firstName"
                        value={billingDetails.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label>Last Name*</label>
                      <input
                        type="text"
                        name="lastName"
                        value={billingDetails.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-sm-12">
                      <label>Company Name (Optional)</label>
                      <input
                        type="text"
                        name="company"
                        value={billingDetails.company}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-sm-12">
                      <label>Country / Region *</label>
                      <input
                        type="text"
                        name="country"
                        placeholder="United States"
                        value={billingDetails.country}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-sm-12">
                      <label>Street Address*</label>
                      <input
                        type="text"
                        name="address1"
                        placeholder="House Number and Street Name"
                        value={billingDetails.address1}
                        onChange={handleInputChange}
                        required
                      />
                      <input
                        type="text"
                        name="address2"
                        placeholder="Apartment, Suite, unit etc"
                        value={billingDetails.address2}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label>Town / City *</label>
                      <input
                        type="text"
                        name="city"
                        value={billingDetails.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label>State*</label>
                      <input
                        type="text"
                        name="state"
                        value={billingDetails.state}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label>Zip*</label>
                      <input
                        type="text"
                        name="zip"
                        value={billingDetails.zip}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label>Phone*</label>
                      <input
                        type="tel"
                        name="phone"
                        value={billingDetails.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-sm-12">
                      <label>Email Address*</label>
                      <input
                        type="email"
                        name="email"
                        value={billingDetails.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  {/* We put Place Order inside the form so it submits */}
                  <div className="check-out-btn text-center" style={{ marginTop: '20px' }}>
                    <button type="submit" className="theme-btn-1">
                      Place Order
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
                        {item.name} x{item.quantity}{' '}
                        <span>£{(item.price * item.quantity).toFixed(2)}</span>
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
                      id="free"
                      value="free"
                      checked={shippingMethod === 'free'}
                      onChange={() => setShippingMethod('free')}
                    />
                    <label htmlFor="free">Free Shipping</label>
                  </li>
                 {/* <li>
                    <input
                      type="radio"
                      name="shipping"
                      id="local"
                      value="local"
                      checked={shippingMethod === 'local'}
                      onChange={() => setShippingMethod('local')}
                    />
                    <label htmlFor="local">Local Pickup</label>
                  </li>
                  <li>
                    <input
                      type="radio"
                      name="shipping"
                      id="flat"
                      value="flat"
                      checked={shippingMethod === 'flat'}
                      onChange={() => setShippingMethod('flat')}
                    />
                    <label htmlFor="flat">Flat rate: $5.00</label>
                  </li>    */}
                </ul>

                <h5 className="h-sub mt-3">Total <span>£{total.toFixed(2)}</span></h5>

                <h6 className="payment-h">Payment Method</h6>
                <ul className="radiosss radiosss-payments">
                  <li>
                    <input
                      type="radio"
                      name="payment"
                      id="square"
                      value="square"
                      checked
                      onChange={() => setPaymentMethod('square')}
                    />
                    <label htmlFor="square">Square</label>
                  </li>
                  {/*   <li>
                    <input
                      type="radio"
                      name="payment"
                      id="check"
                      value="check"
                      checked={paymentMethod === 'check'}
                      onChange={() => setPaymentMethod('check')}
                    />
                    <label htmlFor="check">Check Payments</label>
                  </li>
                  <li>
                    <input
                      type="radio"
                      name="payment"
                      id="cod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    <label htmlFor="cod">Cash On Delivery</label>
                  </li>
                  <li>
                    <input
                      type="radio"
                      name="payment"
                      id="paypal"
                      value="paypal"
                      checked={paymentMethod === 'paypal'}
                      onChange={() => setPaymentMethod('paypal')}
                    />
                    <label htmlFor="paypal">Paypal</label>
                  </li>    */}
                </ul>
              </div>
            </div>

          </div> {/* row */}
        </div> {/* container */}
      </section>
    </>
  );
};

export default Checkout;
