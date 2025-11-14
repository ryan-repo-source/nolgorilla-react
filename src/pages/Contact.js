import React, { useEffect, useMemo, useState } from "react";
import api from "../helpers/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Contact = () => {
  // UI state
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  // Data state
  const [cms, setCms] = useState([]);
  const [siteinfo, setSiteInfo] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    help: "",
    message: "",
  });
  const [status, setStatus] = useState(null);

  // Fetch CMS + Site Info
  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const [cmsRes, siteRes] = await Promise.all([
          api.get("/cms/get-cms/contact"),
          api.get("/api/get-site-info"),
        ]);

        if (!mounted) return;

        const cmsRows = Array.isArray(cmsRes?.data?.data)
          ? cmsRes.data.data
          : Array.isArray(cmsRes?.data)
          ? cmsRes.data
          : [];

        // Your API returns the list directly at data (array) → fall back to data.data for safety
        const site =
          Array.isArray(siteRes?.data)
            ? siteRes.data
            : Array.isArray(siteRes?.data?.data)
            ? siteRes.data.data
            : [];

        setCms(cmsRows);
        setSiteInfo(site);
      } catch (e) {
        console.error(e);
        setErr("Failed to load content. Please try again.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Build a fast lookup map for site info (email/phone/address/etc.)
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

  // Form handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URI}/contact/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || "Your message has been received. Thank you!");
        setFormData({ name: "", phone: "", email: "", help: "", message: "" });
      } else {
        toast.error(result.message || "Submission failed.");
        setStatus({ type: "error", message: result.message || "Submission failed." });
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong. Please try again.");
      setStatus({ type: "error", message: "Something went wrong. Please try again." });
    }
  };

  // Safe values for banner
  const bannerImage =
    (cms?.[0]?.image1 && process.env.REACT_APP_UPLOAD_URI
      ? `${process.env.REACT_APP_UPLOAD_URI}/${cms[0].image1}`
      : "/images/inner-banner-fallback.jpg");

  const bannerTitle = cms?.[0]?.title || "Contact Us";

  // Basic loading / error states (optional)
  if (loading) {
    return (
      <>
        <section className="inner-banner-sec" style={{ background: "#f7f7f7", padding: "60px 0" }}>
          <div className="container">
            <h2>Loading…</h2>
          </div>
        </section>
      </>
    );
  }

  if (err) {
    return (
      <>
        <section className="inner-banner-sec" style={{ background: "#fff3f3", padding: "60px 0" }}>
          <div className="container">
            <h2>Error</h2>
            <p style={{ color: "red" }}>{err}</p>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {/* Banner */}
      <section>
        <div
          className="inner-banner-sec"
          style={{
            backgroundImage: `url(${bannerImage})`,
          }}
        >
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>{bannerTitle}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section>
        <div className="inner-contact-us-sec">
          <div className="container-fluid">
            {/* Info boxes */}
            <div className="row">
              <div className="col-lg-4 col-md-4 col-12">
                <div className="inner-contact-us-box wow fadeInLeft" data-wow-duration="2s">
                  <img src="/images/inner-contact-us-icon-1.png" alt="Phone icon" />
                  <h2>Phone Number</h2>
                  <a
                    href={getSiteInfoValue("phone") ? `tel:${getSiteInfoValue("phone")}` : undefined}
                  >
                    {getSiteInfoValue("phone") || "Loading phone..."}
                  </a>
                </div>
              </div>

              <div className="col-lg-4 col-md-4 col-12">
                <div className="inner-contact-us-box wow fadeInDown" data-wow-duration="2s">
                  <img src="/images/inner-contact-us-icon-2.png" alt="Email icon" />
                  <h2>Email</h2>
                  <a
                    href={getSiteInfoValue("email") ? `mailto:${getSiteInfoValue("email")}` : undefined}
                  >
                    {getSiteInfoValue("email") || "Loading email..."}
                  </a>
                </div>
              </div>

              <div className="col-lg-4 col-md-4 col-12">
                <div className="inner-contact-us-box wow fadeInRight" data-wow-duration="2s">
                  <img src="/images/inner-contact-us-icon-3.png" alt="Address icon" />
                  <h2>Address</h2>
                  <p>{getSiteInfoValue("address") || "Loading address..."}</p>
                </div>
              </div>
            </div>

            {/* Form + side image */}
            <div className="inner-contact-us-row">
              <div className="row">
                <div className="col-lg-7 col-md-7 col-12">
                  <div className="inner-contact-us-from wow fadeInLeft" data-wow-duration="2s">
                    <h2>SEND US A MESSAGE</h2>

                    <form onSubmit={handleSubmit}>
                      <div className="row">
                        <div className="col-lg-6 col-md-6 col-12">
                          <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="col-lg-6 col-md-6 col-12">
                          <input
                            type="text"
                            name="phone"
                            placeholder="Phone"
                            value={formData.phone}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-lg-6 col-md-6 col-12">
                          <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="col-lg-6 col-md-6 col-12">
                          <input
                            type="text"
                            name="help"
                            placeholder="How Can We Help You?"
                            value={formData.help}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-lg-12 col-md-12 col-12">
                          <textarea
                            name="message"
                            placeholder="Message"
                            value={formData.message}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="col-lg-12 col-md-12 col-12">
                          <button type="submit" className="theme-btn-1">
                            Submit Now
                          </button>
                        </div>
                      </div>
                    </form>

                    {status && status.type === "error" && (
                      <div style={{ marginTop: "1rem", color: "red" }}>{status.message}</div>
                    )}

                    <ToastContainer position="top-right" autoClose={3000} />
                  </div>
                </div>

                <div className="col-lg-5 col-md-5 col-12">
                  <div className="inner-contact-us-images wow fadeInRight" data-wow-duration="2s">
                    <img src="/images/inner-contact-us-1.png" alt="Contact visual" />
                  </div>
                </div>
              </div>
            </div>

            {/* Optional: footer items from site info */}
            {/* Example usage:
                <div className="row">
                  <div className="col-12">
                    <p>{getSiteInfoValue("copyright")}</p>
                  </div>
                </div>
            */}
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
