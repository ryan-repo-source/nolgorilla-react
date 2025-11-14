import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../helpers/api'; // Your custom Axios instance

const Products = () => {
  const [values, setValues] = useState([0, 500]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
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

          api.get('/cms/get-cms/product'),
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


  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const searchQuery = searchParams.get('search')?.trim() || '';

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

  const handleChange = (index, newValue) => {
    let newValues = [...values];
    newValues[index] = parseFloat(newValue);
    if (newValues[0] > newValues[1]) {
      newValues = [newValues[1], newValues[0]];
    }
    setValues(newValues);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let response;

      // 🔍 Use search API if search query exists
      if (searchQuery) {
        response = await api.get(`/product/search?query=${encodeURIComponent(searchQuery)}`);
      } else {
        response = await api.get('/product/get-products');
      }

      setProducts(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/category/get-categories');
      setCategories(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [searchQuery]); // re-run on search term change

  // ✅ Client-side filters for price and category
  const filteredProducts = products.filter((p) => {
    const price = parseFloat(p.selling_price);
    const inPriceRange = price >= values[0] && price <= values[1];
    const inSelectedCategory = selectedCategory ? p.category_id === selectedCategory : true;
    return inPriceRange && inSelectedCategory;
  });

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
      <section>
        <div className="inner-banner-sec" style={{ backgroundImage: `url(${process.env.REACT_APP_UPLOAD_URI}/${cms[0]?.image1})` }}>
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading  wow fadeInLeft" data-wow-duration="2s">
                  <h2> {cms[0]?.title}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="Inner_Product_Sec">
        <div className="container">
          <div className="row">
            {/* Sidebar */}
            <div className="col-lg-3">
              <div className="bannertabs">
                <h5>Price Filter</h5>
                <div className="range-slider">
                  <input type="range" min={0} max={500} step={5} value={values[0]} onChange={(e) => handleChange(0, e.target.value)} />
                  <input type="range" min={0} max={500} step={5} value={values[1]} onChange={(e) => handleChange(1, e.target.value)} />
                  <span className="rangeValues">Range: £{values[0]} - £{values[1]}</span>
                </div>

                <div className="shop-by-categories">
                  <h5>Shop By Categories</h5>
                  <div className="nav1 stroke">
                    <ul>
                      <li>
                        <Link
                          to="#"
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedCategory(null);
                          }}
                          className={selectedCategory === null ? 'active' : ''}
                        >
                          All
                        </Link>
                      </li>
                      {categories.map((category) => (
                        <li key={category.id}>
                          <Link
                            to="#"
                            onClick={(e) => {
                              e.preventDefault();
                              setSelectedCategory(category.id);
                            }}
                            className={selectedCategory === category.id ? 'active' : ''}
                          >
                            {category.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Listing */}
            <div className="col-lg-9">
              <div className="product_top_bar">
                <div className="row align-items-center">
                  <div className="col-lg-6">
                    <h4>{filteredProducts.length} Products found</h4>
                    {searchQuery && <p>Showing results for: <strong>{searchQuery}</strong></p>}
                  </div>
                </div>
              </div>

              <div className="product_main_box">
                <div className="row">
                  {loading ? (
                    <div className="col-12"><p>Loading...</p></div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="col-12"><p>No products found.</p></div>
                  ) : (
                    filteredProducts.map(product => {
                      // Check if product has variants
                      const hasVariants = product.variants && product.variants.length > 0;
                      const variantCount = hasVariants ? product.variants.reduce((total, v) => total + (v.option_count || 0), 0) : 0;

                      return (
                        <div key={product.id} className="col-lg-3 col-md-4 col-12">
                          <div className="our-products-boxs inner" style={{ position: 'relative' }}>
                            {/* Variant Badge */}
                            {hasVariants && (
                              <span
                                className="badge bg-primary"
                                style={{
                                  position: 'absolute',
                                  top: '10px',
                                  right: '10px',
                                  zIndex: 1,
                                  fontSize: '0.75rem'
                                }}
                              >
                                {product.variants.length} variant{product.variants.length > 1 ? 's' : ''}
                              </span>
                            )}

                            <Link to={`/product-detail/${product.id}`}>
                              <img
                                src={`${process.env.REACT_APP_UPLOAD_URI}/${product.image_path}`}
                                alt={product.name}
                              />
                            </Link>
                            <h2><Link to={`/product-detail/${product.id}`}>{product.name}</Link></h2>
                            <p>SKU: {product.sku}</p>
                            <ul aria-label="rating">
                              {renderProductStars(product.average_rating).map((star, idx) => (
                                <li key={idx}>{star}</li>
                              ))}
                              <li><span>({product.review_count || 0})</span></li>
                            </ul>
                            <h3>
                              {product.cut_price && <span style={{ textDecoration: 'line-through', color: '#999', marginRight: '10px', fontSize: '0.9em' }}>
                                £{parseFloat(product.cut_price).toFixed(2)}
                              </span>}
                              £{product.selling_price}
                            </h3>
                            <Link to={`/product-detail/${product.id}`} className="theme-btn-1">
                              {hasVariants ? 'View Options' : 'Add To Cart'}
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Products;
