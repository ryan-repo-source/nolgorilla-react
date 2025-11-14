import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api';
import { useCart } from '../context/CartContext';

const Header = () => {
  const [logo, setLogo] = useState("");
  const [menuActive, setMenuActive] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  // 🔗 Cart context
  const { cartItems } = useCart();
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const openMenu = () => setMenuActive(true);
  const closeMenu = () => setMenuActive(false);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    setIsLoggedIn(!!token);
  }, []);

  useEffect(() => {
    const getLogo = async () => {
      try {
        const response = await api.get(`/logo/header_logo`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        });
        setLogo(response.data.data.img_path);
      } catch (error) {
        console.error("Error fetching logo:", error);
      }
    };
    getLogo();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user_data');
    setIsLoggedIn(false);
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmedTerm = searchTerm.trim();
    if (trimmedTerm) {
      navigate(`/products?search=${encodeURIComponent(trimmedTerm)}`);
      closeMenu();
    }
  };

  return (
    <>
      {/* Free Delivery Marquee Banner */}
      <div className="marquee-banner">
        <div className="marquee-content">
          <span className="marquee-text">
            <i className="fas fa-shipping-fast me-2"></i>
            Free delivery items over £49.00
            <span style={{width: '50px'}}></span>
            <i className="fas fa-shipping-fast mx-3 ms-5"></i>
            Free delivery items over £49.00  
            <span style={{width: '50px'}}></span>
            <i className="fas fa-shipping-fast mx-3 ms-5"></i>
            Free delivery items over £49.00
            <span style={{width: '50px'}}></span>
            <i className="fas fa-shipping-fast mx-3 ms-5"></i>
            Free delivery items over £49.00
            <span style={{width: '50px'}}></span>
            <i className="fas fa-shipping-fast mx-3 ms-5"></i>
            Free delivery items over £49.00
          </span>
        </div>
      </div>

      <header>
        <div className="menuSec wow fadeInDown" data-wow-duration="2s">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-2 col-md-2 col-12">
                <div className="header-logo">
                  <Link to="/">
                    <img src={`${process.env.REACT_APP_UPLOAD_URI}/${logo}`} alt="Logo" />
                  </Link>
                </div>
              </div>

              <div className="col-lg-6 col-md-6 col-12">
                <div className="menusec-search-bar">
                  <form onSubmit={handleSearchSubmit}>
                    <input
                      type="text"
                      name="search"
                      placeholder="search........."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div className="menusec-search-bar-btn">
                      <button type="submit">Search</button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="col-lg-4 col-md-4 col-12">
                <div className="menu-right-btn">
                  <div className="menusec-accounts-icon">
                    <ul>
                      <li>
                        {isLoggedIn ? (
                          <Link to="/account-area" className="menusec-user">
                            <i className="fas fa-user" />
                            <p>Accounts</p>
                          </Link>
                        ) : (
                          <Link to="/account" className="menusec-user">
                            <i className="fas fa-user" />
                            <p>Accounts</p>
                          </Link>
                        )}
                      </li>
                      <li>
                        <Link
                          to={cartCount > 0 ? "/cart" : "/products"}
                          className="menusec-shopping"
                          onClick={(e) => {
                            if (cartCount === 0) {
                              e.preventDefault();
                              navigate('/products', { state: { notice: 'Your cart is empty.' } });
                            }
                          }}
                        >
                          <i className="fas fa-shopping-bag" />
                          {cartCount > 0 && <span>{cartCount}</span>}
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div className="menusec-button">
                    <ul>
                      <li>
                        <button className="menusec-menu-btn" onClick={openMenu}>
                          <i className="fas fa-bars" />
                        </button>
                      </li>
                      <li>
                        <Link to="/products" className="theme-btn-1">SHOP NOW</Link>
                      </li>




                    </ul>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div
        className={`menu-overlay ${menuActive ? 'active' : ''}`}
        id="menuOverlay"
        onClick={(e) => {
          if (e.target.tagName === 'A') closeMenu();
        }}
      >
        <span className="close-btn" onClick={closeMenu}>×</span>
        <ul className="menu-items">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/about">About</Link></li>
          <li><Link to="/products">Products</Link></li>
          <li><Link to="/reviews">Reviews</Link></li>
          <li><Link to="/contact">Contact</Link></li>
        </ul>
      </div>
    </>
  );
};

export default Header;