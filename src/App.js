import { Route, Routes, BrowserRouter as Router, useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '@fortawesome/fontawesome-free/css/all.min.css';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import './App.css';
import './css/polygon-customizer.css';
import Header from './components/Header';
import ScrollToTop from './components/ScrollTop';
import Footer from './components/Footer';
import Home from './pages/Home';

import About from './pages/About';
import Products from './pages/Products';
import Reviews from './pages/Reviews';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import ProductDetail from './pages/ProductDetail';
import { useEffect } from 'react';
import 'nprogress/nprogress.css';
import nProgress from 'nprogress';
import { CartProvider } from './context/CartContext';
import Payment from './pages/Payment';
import ThankYou from './pages/thankyou';
import OrderDetail from './pages/Order_detail';
import Orders from './pages/Orders';
import UserReviews from './pages/UserReviews';
import Account from './pages/Account';
import AccountArea from './pages/AccountArea';
import Profile from './pages/Profile';


//EMAIL
import ForgotPassword from './pages/ForgotPassword';
import ResetPasswordd from './pages/ResetPassword';


import ResetPassword from './pages/Reset_password';
import Privacy from './pages/Privacy';




function App() {

  const location = useLocation();

  useEffect(() => {
    nProgress.start();
    const timer = setTimeout(() => {
      nProgress.done();
    }, 700);
    return () => clearTimeout(timer);
  }, [location]);

  return (
    <>
      <CartProvider>
        <ScrollToTop />
        <Header />

        <Routes>
          <Route path="/" element={<Home />} />


          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPasswordd />} />


          <Route path="/account" element={<Account />} />
          <Route path="/account-area" element={<AccountArea />} />
          <Route path="/account-area/profile" element={<Profile />} />
          <Route path="/account-area/orders" element={<Orders />} />
          <Route path="/account-area/order-detail/:id" element={<OrderDetail />} />
          <Route path="/account-area/user-reviews" element={<UserReviews />} />
          <Route path="/account-area/reset-password" element={<ResetPassword />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Products />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/product-detail/:id" element={<ProductDetail />} />
          <Route path="/payment/:orderId" element={<Payment />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/privacy" element={<Privacy />} />
        </Routes>
        <Footer />
      </CartProvider>
    </>
  );
}


const WrappedApp = () => (
  <Router>
    <App />
  </Router>
);

export default WrappedApp;
