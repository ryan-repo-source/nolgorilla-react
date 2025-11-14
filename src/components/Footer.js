import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import api from "../helpers/api";

const Footer = () => {
  const [logo, setLogo] = useState("");
  const [siteinfo, setSiteInfo] = useState([]);
  const [products, setProducts] = useState([]);

  const fetchProducts = async () => {
    try {
      let response = await api.get('/product/get-products');
      setProducts(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    }
  };

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        // Logo fetch
        const logoRes = await api.get(`/logo/footer_logo`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` },
        });

        // Site info fetch
        const siteRes = await api.get(`/api/get-site-info`);

        if (!mounted) return;

        setLogo(logoRes?.data?.data?.img_path || "");
        const site =
          Array.isArray(siteRes?.data) ? siteRes.data : Array.isArray(siteRes?.data?.data) ? siteRes.data.data : [];
        setSiteInfo(site);
      } catch (error) {
        console.error("Error fetching footer data:", error);
      }
    };

    fetchData();
    fetchProducts();
    return () => {
      mounted = false;
    };
  }, []);

  // Lookup helper
  const siteMap = useMemo(() => {
    const map = {};
    for (const item of siteinfo || []) {
      const k = item?.type?.toLowerCase()?.trim();
      if (k) map[k] = item?.value ?? "";
    }
    return map;
  }, [siteinfo]);

  const getSiteInfoValue = (type) => {
    if (!type) return "";
    const key = type.toLowerCase().trim();
    return siteMap[key] || "";
  };

  return (
    <footer>
      <div className="footerSec">
        <div className="container">
          <div className="row">
            {/* Logo + Description */}
            <div className="col-lg-3 col-md-6 col-sm-12">
              <div className="footer-contact wow fadeInUp" data-wow-duration="2s">
                <div className="footer-logo">
                  {logo && (
                    <img src={`${process.env.REACT_APP_UPLOAD_URI}/${logo}`} alt="Footer Logo" />
                  )}
                </div>
                <p>
                  {getSiteInfoValue("footer_text")}
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="col-lg-3 col-md-6 col-sm-12">
              <div className="foot-links products wow fadeInDown" data-wow-duration="2s">
                <h5>Quick Links</h5>
                <ul className="f-nav">
                  <li><Link to="/">Home</Link></li>
                  <li><Link to="/about">About</Link></li>
                  <li><Link to="/products">Products</Link></li>
                  <li><Link to="/reviews">Reviews</Link></li>
                  <li><Link to="/contact">Contact Us</Link></li>
                  <li><Link to="/privacy">Terms and Conditions</Link></li>
                </ul>
              </div>
            </div>

            {/* Products */}
            <div className="col-lg-3 col-md-3 col-sm-12">
              <div className="foot-links products link wow fadeInDown" data-wow-duration="2s">
                <h5>Products</h5>
                <ul className="f-nav">
                  {
                    products.length > 0 ? (
                      products.slice(0, 4).map((product) => (
                        <li key={product.id}>
                          <Link to={`/product-detail/${product.id}`}>{product.name}</Link>
                        </li>
                      ))
                    ) : (
                      <li>Loading...</li>
                    )
                  }
                </ul>
              </div>
            </div>

            {/* Contact Info */}
            <div className="col-lg-3 col-md-6 col-sm-12">
              <div className="foot-links contact-us wow fadeInUp" data-wow-duration="2s">
                <h5>CONTACT INFO</h5>
                <ul className="f-contact">
                  {/* <li>
                    <i className="far fa-map-marker-alt" aria-hidden="true" />
                    <p>{getSiteInfoValue("address") || "Loading address..."}</p>
                  </li> */}
                  <li>
                    {getSiteInfoValue("email") && (
                      <Link to={`mailto:${getSiteInfoValue("email")}`}>
                        <i className="far fa-envelope" aria-hidden="true" />
                        <p>{getSiteInfoValue("email")}</p>
                      </Link>
                    )}
                  </li>
                  <li>
                    {getSiteInfoValue("phone") && (
                      <Link to={`tel:${getSiteInfoValue("phone")}`}>
                        <i className="far fa-phone-alt" aria-hidden="true" />
                        <p>{getSiteInfoValue("phone")}</p>
                      </Link>
                    )}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-btm">
          <div className="container">
            <div className="row" style={{ alignItems: "center" }}>
              {/* Socials */}
              <div className="col-lg-4 col-md-4 col-12">
                <div className="copy-txt-socail-link wow fadeInLeft" data-wow-duration="2s">
                  <ul className="d.flex">
                    {getSiteInfoValue("facebook") && (
                      <li>
                        <a href={getSiteInfoValue("facebook")} target="_blank" rel="noreferrer">
                          <i className="fab fa-facebook-f" aria-hidden="true" />
                        </a>
                      </li>
                    )}
                    {getSiteInfoValue("twitter") && (
                      <li>
                        <a href={getSiteInfoValue("twitter")} target="_blank" rel="noreferrer">
                          <i className="fab fa-twitter" />
                        </a>
                      </li>
                    )}
                    {getSiteInfoValue("linkedin") && (
                      <li>
                        <a href={getSiteInfoValue("linkedin")} target="_blank" rel="noreferrer">
                          <i className="fab fa-linkedin-in" />
                        </a>
                      </li>
                    )}
                    {getSiteInfoValue("instagram") && (
                      <li>
                        <a href={getSiteInfoValue("instagram")} target="_blank" rel="noreferrer">
                          <i className="fab fa-instagram" />
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Copy */}
              <div className="col-lg-4 col-md-4 col-12">
                <div className="copy-txt-all-right wow fadeInRight" data-wow-duration="2s">
                  <p>© 2025 iGorilla Enterprise, All Rights Reserved.</p>
                </div>
              </div>

              {/* Cards */}
              <div className="col-lg-4 col-md-4 col-12">
                <div className="copy-card-atm wow fadeInRight" data-wow-duration="2s">
                  <img src="/images/copy-card-atm-img.png" alt="Payment methods" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
