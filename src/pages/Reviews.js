import React, { useEffect, useMemo, useState } from "react";
import api from "../helpers/api";
import { Link } from "react-router-dom";

const Reviews = () => {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [cms, setCms] = useState([]);
  const [cmsErr, setCmsErr] = useState(null);
  const [testimonial, setTestimonial] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const [cmsRes, testiRes] = await Promise.all([
          api.get("/cms/get-cms/review"),
          api.get("/testimonial/get-testimonial"),
        ]);

        if (!mounted) return;

        const cmsRows = Array.isArray(cmsRes?.data?.data) ? cmsRes.data.data : [];
        const testi = Array.isArray(testiRes?.data?.data) ? testiRes.data.data : [];

        setCms(cmsRows);
        setTestimonial(testi);
      } catch (e) {
        console.error(e);
        setErr("Failed to load content. Please try again.");
        setCmsErr("CMS failed to load.");
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const testiActive = useMemo(
    () => (Array.isArray(testimonial) ? testimonial.filter(t => Number(t.is_active) === 1) : []),
    [testimonial]
  );

  const cleanText = (s) =>
    String(s || "")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\s+/g, " ")
      .trim();

  const renderStars = (rating = 0) =>
    Array.from({ length: 5 }, (_, i) => (
      <i key={i} className={i < Number(rating) ? "fas fa-star" : "far fa-star"} />
    ));

  if (loading) {
    return (
      <section
        className="main_slider d-flex align-items-center justify-content-center"
        style={{ minHeight: 320 }}
      >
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
      {/* Banner */}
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

      {/* Testimonials */}
      <section className="our-client-sec inner">
        <div className="container">
          <div className="row">
            <div className="col-lg-12 col-md-12 col-12">
              <div className="our-client-heading wow bounceIn" data-wow-duration="2s">
                <h2>WHAT OUR CUSTOMERS SAY</h2>
                <p>
                  We take pride in turning your ideas into high-quality personalised products.
                  Here’s what our customers have to say about their experience with us.
                </p>
              </div>
            </div>
          </div>

          <div className="our-client-silder-row">
            <div className="row">
              {testiActive.length ? (
                testiActive.map((t, idx) => (
                  <div className="col-lg-4 col-md-4 col-12" key={t.id ?? `${t.name}-${idx}`}>
                    <div
                      className="client-box inner wow fadeInUp"
                      data-wow-duration="2s"
                      style={{ height: "100%" }}
                    >
                      <i className="quotess fas fa-quote-left" />
                      <div className="client-ineer-box">
                        <ul>
                          <li>
                            <h4>
                              {t.name}
                              {/* only show designation if not "None" */}
                              {t.designation && t.designation.toLowerCase() !== "none" ? (
                                <span> {t.designation}</span>
                              ) : (
                                <span></span>
                              )}
                            </h4>
                          </li>
                          <li>
                            <div className="d-flex">{renderStars(t.rating)}</div>
                          </li>
                        </ul>
                        <p>{cleanText(t.review)}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                // Fallback block if there are no active testimonials
                <div className="col-12">
                  <div className="alert alert-info mb-0">
                    Reviews will appear here as soon as they’re available.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Reviews;
