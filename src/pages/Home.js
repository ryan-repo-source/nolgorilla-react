import { Fancybox } from '@fancyapps/ui';
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../helpers/api";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import SalePopup from '../components/SalePopup';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [testimonial, setTestimonial] = useState([]);
  const [gallery, setGallery] = useState([]);          // NEW
  const [activeCatId, setActiveCatId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const [cms, setCms] = useState([]);
  const [cmsErr, setCmsErr] = useState(null);



  // Build absolute URL for images coming from API
  const apiBase = useMemo(() => {
    const b = api.defaults.baseURL || process.env.REACT_APP_API_URI || '';
    try {
      return new URL(b, window.location.origin).href.replace(/\/+$/, '');
    } catch {
      return (b || '').replace(/\/+$/, '');
    }
  }, []);

  const toAbsoluteUrl = (path) => {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return `${apiBase}/${String(path).replace(/^\/+/, '')}`;
  };


  useEffect(() => {
    Fancybox.bind('[data-fancybox]')
  }, []);
  // Fetch categories + products


  // Fetch categories + products + banners (single effect)
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const [catRes, prodRes, bannerRes, cmsRes, gallRes, testiRes] = await Promise.all([
          api.get('/category/get-categories'),
          api.get('/product/get-products'),
          api.get('/banner/get-banner'),
          api.get('/cms/get-cms/home'),
          api.get('/gallery/get-image'),
          api.get('/testimonial/get-testimonial'),
        ]);

        if (!mounted) return;

        const cats = Array.isArray(catRes?.data?.data) ? catRes.data.data : [];
        const prods = Array.isArray(prodRes?.data?.data) ? prodRes.data.data : [];
        const bnrs = Array.isArray(bannerRes?.data?.data) ? bannerRes.data.data : [];
        const cmsRows = Array.isArray(cmsRes?.data?.data) ? cmsRes.data.data : [];
        const galleryImg = Array.isArray(gallRes?.data?.data) ? gallRes.data.data : [];
        const testi = Array.isArray(testiRes?.data?.data) ? testiRes.data.data : [];

        // Sort banners by created_at DESC (optional; remove if API already sorted)
        bnrs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        setCategories(cats);
        setProducts(prods);
        setBanners(bnrs);
        setCms(cmsRows);
        setGallery(galleryImg);
        setTestimonial(testi);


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

  const UPLOAD_BASE = (process.env.REACT_APP_UPLOAD_URI || '').replace(/\/+$/, '');

  const galleryActive = useMemo(
    () => (Array.isArray(gallery) ? gallery.filter(g => Number(g.is_active) === 1) : []),
    [gallery]
  );

  const galVisible = useMemo(() => galleryActive.slice(0, 5), [galleryActive]);
  const galHidden = useMemo(() => galleryActive.slice(5), [galleryActive]);

  useEffect(() => {
    try { Fancybox.destroy(); } catch { }
    Fancybox.bind("[data-fancybox='home-gallery']");
    return () => { try { Fancybox.destroy(); } catch { } };
  }, [galleryActive]);

  const urlOf = (g) => `${UPLOAD_BASE}/${String(g?.image_path || '').replace(/^\/+/, '')}`;
  const altOf = (g, i) => g?.name || `Gallery image ${i + 1}`;



  const testiActive = useMemo(
    () => (Array.isArray(testimonial) ? testimonial.filter(t => Number(t.is_active) === 1) : []),
    [testimonial]
  );
  const renderStars = (rating = 0) =>
    Array.from({ length: 5 }, (_, i) => (
      <i key={i} className={i < Number(rating) ? 'fas fa-star' : 'far fa-star'} />
    ));

  const renderProductStars = (rating = 0) => {
    const fullStars = Math.floor(Number(rating));
    const hasHalfStar = Number(rating) % 1 >= 0.5;
    return Array.from({ length: 5 }, (_, i) => {
      if (i < fullStars) {
        return <i key={i} className="fas fa-star" />;
      } else if (i === fullStars && hasHalfStar) {
        return <i key={i} className="fas fa-star-half-alt" />;
      } else {
        return <i key={i} className="far fa-star" />;
      }
    });
  };


  // Fancybox bind (your original)
  // useEffect(() => {
  //   Fancybox.bind('[data-fancybox]');
  //   return () => {
  //     Fancybox.destroy();
  //   };
  // }, []);

  const categoryMap = useMemo(() => {
    const m = new Map();
    categories.forEach(c => m.set(Number(c.id), c));
    return m;
  }, [categories]);

  const visibleProducts = useMemo(() => {
    if (!activeCatId) return products;
    return products.filter(p => Number(p.category_id) === Number(activeCatId));
  }, [products, activeCatId]);

  if (loading) {
    return (
      <section className="main_slider d-flex align-items-center justify-content-center" style={{ minHeight: 320 }}>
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
      <SalePopup />
      <section className="main_slider">
        <div id="carouselExampleControls" className="carousel slide" data-bs-ride="carousel">

          {/* Indicators (dynamic) */}
          {banners?.length > 0 && (
            <div className="carousel-indicators">
              {banners.map((_, idx) => (
                <button
                  key={`ind-${idx}`}
                  type="button"
                  data-bs-target="#carouselExampleControls"
                  data-bs-slide-to={idx}
                  className={idx === 0 ? 'active' : ''}
                  aria-current={idx === 0 ? 'true' : undefined}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          )}

          {/* Slides (dynamic) */}
          <div className="carousel-inner">
            {(banners?.length ? banners : []).map((b, idx) => {
              const img = (b.image_path);
              const title = b.title || '';
              const subTitle = b.sub_title || '';
              const desc = b.description || '';
              const btnText = b.button_name || 'More Detail';
              const btnLink = b.button_link || '#';

              // Decide if internal route or external href. Using <a> for universal support.
              const ButtonEl = (
                <a
                  href={btnLink}
                  className="theme-btn-1"
                  {...(/^https?:\/\//i.test(btnLink) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {btnText}
                </a>
              );
              return (
                <div key={b.id ?? idx} className={`carousel-item ${idx === 0 ? 'active' : ''}`}>
                  <img src={`${process.env.REACT_APP_UPLOAD_URI}/${img}`} className="img-fluid main-banner-img" alt={title || 'Banner'} />
                  <div className="carousel-caption">
                    <div className="container">
                      <div className="row">
                        <div className="col-lg-6 col-md-6">
                          <div className="banner_text">
                            {/* Headline blocks mimicking your animated letters, but fed by API */}
                            <div className="banner">
                              {(title || '').split('').map((ch, i) => (
                                <span key={`t-${i}`} className="letter">{ch === ' ' ? '\u00A0' : ch}</span>
                              ))}
                            </div>

                            {subTitle && (
                              <div className="banner chg">
                                {(subTitle || '').split('').map((ch, i) => (
                                  <span key={`s-${i}`} className="letter">{ch === ' ' ? '\u00A0' : ch}</span>
                                ))}
                              </div>
                            )}

                            {desc && <p>{desc}</p>}

                            {ButtonEl}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Fallback if no banners returned */}
            {(!banners || banners.length === 0) && (
              <div className="carousel-item active">
                <img src="images/banner.jpg" className="img-fluid main-banner-img" alt="Banner" />
                <div className="carousel-caption">
                  <div className="container">
                    <div className="row">
                      <div className="col-lg-6 col-md-6">
                        <div className="banner_text">
                          <h2 className="mb-3">Welcome</h2>
                          <p>Start adding banners from your admin to see them here.</p>
                          <Link to="/product-detail" className="theme-btn-1">more detail</Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <button className="carousel-control-prev" type="button" data-bs-target="#carouselExampleControls" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" aria-hidden="true" />
            <span className="visually-hidden">Previous</span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#carouselExampleControls" data-bs-slide="next">
            <span className="carousel-control-next-icon" aria-hidden="true" />
            <span className="visually-hidden">Next</span>
          </button>
        </div>
      </section>
      <section>
        <div className="free-shipping-returns-sec">
          <div className="container">
            <div className="row">
              <div className="col">
                <div className="free-shipping-returns-box wow fadeInUp" data-wow-duration="2s">
                  <ul>
                    <li><img src="images/free-shipping-returns-1.png" alt="img" /></li>
                    <li>
                      <h2> {cms[0]?.title} </h2>
                      <p>  {cms[0]?.subtitle}</p>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col">
                <div className="free-shipping-returns-box wow fadeInDown" data-wow-duration="2s">
                  <ul>
                    <li><img src="images/free-shipping-returns-2.png" alt="img" /></li>
                    <li>
                      <h2> {cms[1]?.title}  </h2>
                      <p>  {cms[1]?.subtitle}  </p>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col">
                <div className="free-shipping-returns-box wow fadeInUp" data-wow-duration="2s">
                  <ul>
                    <li><img src="images/free-shipping-returns-3.png" alt="img" /></li>
                    <li>
                      <h2> {cms[2]?.title} </h2>
                      <p>  {cms[2]?.subtitle}  </p>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col">
                <div className="free-shipping-returns-box wow fadeInDown" data-wow-duration="2s">
                  <ul>
                    <li><img src="images/free-shipping-returns-4.png" alt="img" /></li>
                    <li>
                      <h2> {cms[3]?.title}  </h2>
                      <p>  {cms[3]?.subtitle}  </p>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section>
        <div className="our-products-sec">
          <div className="container">
            <div className="our-products-row">
              <div className="row" style={{ alignItems: 'center' }}>
                <div className="col-lg-4 col-md-4 col-12">
                  <div className="our-products-heading wow fadeInLeft" data-wow-duration="2s">
                    <h2>{cms[9]?.title}</h2>
                  </div>
                </div>
                <div className="col-lg-8 col-md-8 col-12">
                  <div className="our-products-tabs-btn wow fadeInRight" data-wow-duration="2s">
                    <ul className="nav nav-tabs" role="tablist">
                      <li className="nav-item" role="presentation">
                        <button
                          className={`nav-link ${activeCatId === null ? 'active' : ''}`}
                          type="button"
                          role="tab"
                          aria-selected={activeCatId === null}
                          onClick={() => setActiveCatId(null)}
                        >
                          All
                        </button>
                      </li>
                      {categories.map(cat => (
                        <li className="nav-item" role="presentation" key={cat.id}>
                          <button
                            className={`nav-link ${Number(activeCatId) === Number(cat.id) ? 'active' : ''}`}
                            type="button"
                            role="tab"
                            aria-selected={Number(activeCatId) === Number(cat.id)}
                            onClick={() => setActiveCatId(cat.id)}
                          >
                            {cat.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="our-products-boxs-row wow fadeInDown" data-wow-duration="2s">
              <div className="row">
                <div className="col-lg-12 col-md-12 col-12">
                  <div className="tab-content">
                    <div className="tab-pane active" role="tabpanel">
                      {loading ? (
                        <div className="py-4"><p>Loading products…</p></div>
                      ) : err ? (
                        <div className="py-4"><p className="text-danger">{err}</p></div>
                      ) : visibleProducts.length === 0 ? (
                        <div className="py-4"><p>No products found for this category.</p></div>
                      ) : (
                        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-3">
                          {visibleProducts.map(p => {
                            const price = Number(p.selling_price) || 0;
                            const cutPrice = Number(p.cut_price) || null;
                            const catName = categoryMap.get(Number(p.category_id))?.name || 'Uncategorized';
                            const imgSrc = `${process.env.REACT_APP_UPLOAD_URI}/${p.image_path}`;
                            return (
                              <div className="col" key={p.id}>
                                <div className="our-products-boxs inner">
                                  <Link to={`/product-detail/${p.id}`}>
                                    <img
                                      loading="lazy"
                                      src={imgSrc}
                                      onError={(e) => { e.currentTarget.src = '/images/placeholder-product.png'; }}
                                      alt={p.name}
                                    />
                                  </Link>
                                  <h2><Link to={`/product-detail/${p.id}`}>{p.name}</Link></h2>
                                  <p>Category: {catName}</p>
                                  <ul aria-label="rating">
                                    {renderProductStars(p.average_rating).map((star, idx) => (
                                      <li key={idx}>{star}</li>
                                    ))}
                                    <li><span>({p.review_count || 0})</span></li>
                                  </ul>
                                  <h3>
                                    {cutPrice && <span style={{ textDecoration: 'line-through', color: '#999', marginRight: '10px', fontSize: '0.9em' }}>
                                      £{cutPrice.toFixed(2)}
                                    </span>}
                                    £{price.toFixed(2)}
                                  </h3>
                                  {/* Change to real add-to-cart if you have it */}
                                  <Link to={`/product-detail/${p.id}`} className="theme-btn-1">View Details</Link>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                  {/* /Tab content */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="our-client-sec">
        <div className="container">
          <div className="row">
            <div className="col-lg-12 col-md-12 col-12  ">
              <div className="our-client-heading wow bounceIn" data-wow-duration="2s">
                <h2>{cms[11]?.title}</h2>
                <p>{cms[11]?.subtitle}</p>
              </div>
            </div>
          </div>
          <div className="our-client-silder-row">
            <div className="row">
              <div className="col-lg-12">
                <div className="client-sli">
                  <Swiper
                    modules={[Autoplay, Navigation, Pagination]}
                    spaceBetween={30}
                    slidesPerView={3}
                    centeredSlides={true}
                    loop={true}
                    speed={300}
                    autoplay={{
                      delay: 3000,
                      disableOnInteraction: false,
                    }}
                    navigation={false}
                    pagination={{ clickable: true }}
                    breakpoints={{
                      0: {
                        slidesPerView: 1,
                        spaceBetween: 20,
                      },
                      600: {
                        slidesPerView: 1,
                        spaceBetween: 20,
                      },
                      800: {
                        slidesPerView: 2,
                        spaceBetween: 25,
                      },
                      1024: {
                        slidesPerView: 3,
                        spaceBetween: 30,
                      },
                    }}
                  >
                    {testiActive.length ? (
                      testiActive.map((t, idx) => (
                        <SwiperSlide key={t.id ?? `${t.name}-${idx}`}>
                          <div
                            className={`client-box wow ${idx % 2 === 0 ? 'fadeInUp' : 'fadeInDown'}`}
                            data-wow-duration="2s"
                          >
                            <i className="quotess fas fa-quote-left" />
                            <div className="client-ineer-box">
                              <ul>
                                <li>
                                  <h4>
                                    {t.name}
                                    {t.designation && t.designation.toLowerCase() !== 'none' ? (
                                      <span> {t.designation}</span>
                                    ) : (
                                      <span></span>
                                    )}
                                  </h4>
                                </li>
                                <li>
                                  <div className="d-flex">
                                    {renderStars(t.rating)}
                                  </div>
                                </li>
                              </ul>
                              <p>{(t.review)}</p>
                            </div>
                          </div>
                        </SwiperSlide>
                      ))
                    ) : (
                      // Fallback: show 1 placeholder slide if API returns nothing
                      <SwiperSlide>
                        <div className="client-box wow fadeInUp" data-wow-duration="2s">
                          <i className="quotess fas fa-quote-left" />
                          <div className="client-ineer-box">
                            <ul>
                              <li>
                                <h4>Guest <span></span></h4>
                              </li>
                              <li>
                                <div className="d-flex">
                                  {renderStars(5)}
                                </div>
                              </li>
                            </ul>
                            <p>"Reviews will appear here as soon as they're available."</p>
                          </div>
                        </div>
                      </SwiperSlide>
                    )}
                  </Swiper>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      <section>
        <div className="our-gallery-sec">
          <div className="container">
            <div className="row">
              {/* LEFT COLUMN */}
              <div className="col-lg-6 col-md-6 col-12">
                <div className="row">
                  <div className="col-lg-6 col-md-6 col-12">
                    <div className="our-gallery-one-box wow fadeInUp" data-wow-duration="2s">
                      {galVisible[0] ? (
                        <a
                          href={urlOf(galVisible[0])}
                          data-fancybox="home-gallery"
                          data-caption={altOf(galVisible[0], 0)}
                        >
                          <img src={urlOf(galVisible[0])} alt={altOf(galVisible[0], 0)} />
                        </a>
                      ) : (
                        <img src="/images/our-gallery-1.png" alt="img" />
                      )}
                    </div>
                  </div>
                  <div className="col-lg-6 col-md-6 col-12">
                    <div className="our-gallery-one-box wow fadeInDown" data-wow-duration="2s">
                      {galVisible[1] ? (
                        <a
                          href={urlOf(galVisible[1])}
                          data-fancybox="home-gallery"
                          data-caption={altOf(galVisible[1], 1)}
                        >
                          <img src={urlOf(galVisible[1])} alt={altOf(galVisible[1], 1)} />
                        </a>
                      ) : (
                        <img src="/images/our-gallery-2.png" alt="img" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="our-gallery-boxs wow fadeInLeft" data-wow-duration="2s">
                  <h2>{cms?.[12]?.title}</h2>
                  <p>{cms?.[12]?.subtitle}</p>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="col-lg-6 col-md-6 col-12">
                <div className="our-products-two-box wow fadeInRight" data-wow-duration="2s">
                  {galVisible[2] ? (
                    <a
                      href={urlOf(galVisible[2])}
                      data-fancybox="home-gallery"
                      data-caption={altOf(galVisible[2], 2)}
                    >
                      <img src={urlOf(galVisible[2])} alt={altOf(galVisible[2], 2)} />
                    </a>
                  ) : (
                    <img src="/images/our-gallery-3.png" alt="img" />
                  )}
                </div>

                <div className="row">
                  <div className="col-lg-6 col-md-6 col-12">
                    <div className="our-gallery-one-box wow fadeInUp" data-wow-duration="2s">
                      {galVisible[3] ? (
                        <a
                          href={urlOf(galVisible[3])}
                          data-fancybox="home-gallery"
                          data-caption={altOf(galVisible[3], 3)}
                        >
                          <img src={urlOf(galVisible[3])} alt={altOf(galVisible[3], 3)} />
                        </a>
                      ) : (
                        <img src="/images/our-gallery-4.png" alt="img" />
                      )}
                    </div>
                  </div>
                  <div className="col-lg-6 col-md-6 col-12">
                    <div className="our-gallery-one-box wow fadeInDown" data-wow-duration="2s">
                      {galVisible[4] ? (
                        <a
                          href={urlOf(galVisible[4])}
                          data-fancybox="home-gallery"
                          data-caption={altOf(galVisible[4], 4)}
                          className={galHidden.length ? 'has-more' : undefined}
                        >
                          {/* Optional +N overlay on the 5th tile if there are more */}
                          {galHidden.length > 0 && (
                            <span className="more-badge">+{galHidden.length}</span>
                          )}
                          <img src={urlOf(galVisible[4])} alt={altOf(galVisible[4], 4)} />
                        </a>
                      ) : (
                        <img src="/images/our-gallery-5.png" alt="img" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* HIDDEN ANCHORS so Fancybox includes all extra images */}
              {galHidden.map((g, i) => (
                <a
                  key={g.id ?? `${g.image_path}-${i}`}
                  href={urlOf(g)}
                  data-fancybox="home-gallery"
                  data-caption={altOf(g, i + 5)}
                  style={{ display: 'none' }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
      {/*   <section>
                <div className="our-gallery-sec">
                    <div className="container">
                        <div className="row">
                            <div className="col-lg-6 col-md-6 col-12">
                                <div className="row">
                                    <div className="col-lg-6 col-md-6 col-12">
                                        <div className="our-gallery-one-box wow fadeInUp" data-wow-duration="2s">
                                            <a href="images/our-gallery-1.png" data-fancybox="gallery"> <img src="images/our-gallery-1.png" alt="img" /></a>
                                        </div>
                                    </div>
                                    <div className="col-lg-6 col-md-6 col-12">
                                        <div className="our-gallery-one-box wow fadeInDown" data-wow-duration="2s">
                                            <a href="images/our-gallery-2.png" data-fancybox="gallery"> <img src="images/our-gallery-2.png" alt="img" /></a>
                                        </div>
                                    </div>
                                </div>
                                <div className="our-gallery-boxs wow fadeInLeft" data-wow-duration="2s">
                                        <h2>{cms[12]?.title}</h2>
                                      <p>{cms[12]?.subtitle}</p>
                                </div>
                            </div>
                            <div className="col-lg-6 col-md-6 col-12">
                                <div className="our-products-two-box wow fadeInRight" data-wow-duration="2s">
                                    <a href="images/our-gallery-3.png" data-fancybox="gallery"><img src="images/our-gallery-3.png" alt="img" /></a>
                                </div>
                                <div className="row">
                                    <div className="col-lg-6 col-md-6 col-12">
                                        <div className="our-gallery-one-box wow fadeInUp" data-wow-duration="2s">
                                            <a href="images/our-gallery-4.png" data-fancybox="gallery"><img src="images/our-gallery-4.png" alt="img" /></a>
                                        </div>
                                    </div>
                                    <div className="col-lg-6 col-md-6 col-12">
                                        <div className="our-gallery-one-box wow fadeInDown" data-wow-duration="2s">
                                            <a href="images/our-gallery-5.png" data-fancybox="gallery"> <img src="images/our-gallery-5.png" alt="img" /></a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>  */}
    </>
  )
}

export default Home