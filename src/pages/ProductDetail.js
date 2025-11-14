import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useCart } from '../context/CartContext';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Slider from 'react-slick';
import api from '../helpers/api';
import VariantSelector from '../components/VariantSelector';
import CombinationVariantSelector from '../components/CombinationVariantSelector';
import PolygonPreviewModal from '../components/PolygonPreviewModal';
import { hasCombinations, findCombinationData, generateCombinationKey, getCombinationImageUrl, calculateCombinationPrice } from '../helpers/combinationUtils';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // PRODUCT STATE
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // USER STATE
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(false);

  // REVIEWS STATE
  const [reviews, setReviews] = useState([]);
  const [reviewsMeta, setReviewsMeta] = useState({ count: 0, avgRating: null });
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    first_name: '',
    email: '',
    rating: 0,
    comment: '',
  });
  const [justSubmittedMsg, setJustSubmittedMsg] = useState('');

  // QUANTITY
  const [count, setCount] = useState(1);

  // VARIANTS STATE
  const [selectedVariants, setSelectedVariants] = useState([]);
  const [currentCombination, setCurrentCombination] = useState(null);

  // IMAGE UPLOAD STATE (for ask_image functionality)
  const [customImage, setCustomImage] = useState(null);
  const [customImagePreview, setCustomImagePreview] = useState(null);
  const [compositeImage, setCompositeImage] = useState(null);
  const [compositeImagePreview, setCompositeImagePreview] = useState(null);
  const [showPolygonModal, setShowPolygonModal] = useState(false);
  const [polygonSettings, setPolygonSettings] = useState({ scale: 1, position: { x: 0, y: 0 } });

  // IMAGE SLIDER STATE
  const [mainSlider, setMainSlider] = useState(null);
  const [thumbSlider, setThumbSlider] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Calculate full stars for rating
  const fullStars = useMemo(() => {
    const avg = Number(reviewsMeta?.avgRating || 0);
    return Math.round(avg);
  }, [reviewsMeta]);

  // Build images array including variant images and combination images
  const images = useMemo(() => {
    const arr = [];
    if (product?.image_path) arr.push(product.image_path);
    if (product?.additionalImages && Array.isArray(product.additionalImages)) {
      product.additionalImages.forEach((img) => {
        // Handle both string and object formats
        const imagePath = typeof img === 'string' ? img : img.image_path;
        if (imagePath) arr.push(imagePath);
      });
    }

    // Add variant images to the slider
    if (product?.variants && Array.isArray(product.variants)) {
      product.variants.forEach(variant => {
        if (variant.options && Array.isArray(variant.options)) {
          variant.options.forEach(option => {
            if (option.image_path && !arr.includes(option.image_path)) {
              arr.push(option.image_path);
            }

            // Add combination images to the slider
            if (option.combinations && typeof option.combinations === 'object') {
              Object.values(option.combinations).forEach(combo => {
                if (combo.image_path && !arr.includes(combo.image_path)) {
                  arr.push(combo.image_path);
                }
              });
            }
          });
        }
      });
    }

    return arr;
  }, [product]);

  // Slider settings
  const mainSliderSettings = {
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    fade: true,
    adaptiveHeight: true,
    asNavFor: thumbSlider,
    beforeChange: (current, next) => setCurrentImageIndex(next),
    nextArrow: <SlickArrow direction="next" />,
    prevArrow: <SlickArrow direction="prev" />,
  };

  const thumbSliderSettings = {
    slidesToShow: 4,
    slidesToScroll: 1,
    asNavFor: mainSlider,
    dots: false,
    arrows: false,
    centerMode: false,
    focusOnSelect: true,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
        },
      },
    ],
  };

  // Custom arrow component
  function SlickArrow({ direction, onClick }) {
    return (
      <button
        className={`slick-arrow-custom slick-${direction}`}
        onClick={onClick}
        aria-label={direction === 'next' ? 'Next' : 'Previous'}
      >
        <i className={`fas fa-chevron-${direction === 'next' ? 'right' : 'left'}`} />
      </button>
    );
  }

  // QUANTITY HANDLERS
  const handleMinus = () => setCount((p) => (p - 1 < 1 ? 1 : p - 1));
  const handlePlus = () => {
    const maxStock = getAvailableStock();
    setCount((p) => (p + 1 > maxStock ? maxStock : p + 1));
  };

  // VARIANT HANDLERS
  const handleVariantChange = (variantSelection) => {
    setSelectedVariants((prev) => {
      const filtered = prev.filter(v => v.variant_id !== variantSelection.variant_id);
      return [...filtered, variantSelection];
    });

    // If variant has an image, switch to that image in the main slider
    if (variantSelection.image_path && mainSlider) {
      const imageIndex = images.findIndex(img => img === variantSelection.image_path);
      if (imageIndex !== -1) {
        mainSlider.slickGoTo(imageIndex);
      }
    }
  };

  // COMBINATION HANDLERS
  const handleCombinationChange = useCallback((combinationData) => {
    setCurrentCombination(combinationData);

    // Switch to combination image in slider if available
    if (combinationData?.image_path && mainSlider) {
      const imageIndex = images.findIndex(img => img === combinationData.image_path);
      if (imageIndex !== -1) {
        mainSlider.slickGoTo(imageIndex);
      }
    }
  }, [mainSlider, images]);

  // CUSTOM IMAGE HANDLERS
  const handleCustomImageChange = (file) => {
    if (file) {
      setCustomImage(file);
      setCustomImagePreview(URL.createObjectURL(file));
    } else {
      setCustomImage(null);
      setCustomImagePreview(null);
    }
  };

  const removeCustomImage = () => {
    setCustomImage(null);
    setCustomImagePreview(null);
    setCompositeImage(null);
    setCompositeImagePreview(null);
    setPolygonSettings({ scale: 1, position: { x: 0, y: 0 } });
    // Clear the file input
    const fileInput = document.getElementById('customImageInput');
    if (fileInput) fileInput.value = '';
  };

  // Calculate total price with variants and combinations
  const calculateTotalPrice = () => {
    const basePrice = parseFloat(product?.selling_price || 0);
    
    // Use combination pricing if available
    if (currentCombination) {
      return calculateCombinationPrice(basePrice, selectedVariants, currentCombination);
    }
    
    // Fallback to regular variant pricing
    let total = basePrice;
    selectedVariants.forEach(variant => {
      total += parseFloat(variant.additional_price || 0);
    });
    return total;
  };

  // Check if all variants are selected
  const allVariantsSelected = () => {
    if (!product?.variants || product.variants.length === 0) return true;
    return product.variants.length === selectedVariants.length;
  };

  // Get available stock for selected variant combination
  const getAvailableStock = () => {
    if (!product?.variants || product.variants.length === 0) {
      return product?.stock || 0;
    }

    let minStock = product.stock || 999999;
    selectedVariants.forEach(selected => {
      const variant = product.variants.find(v => v.id === selected.variant_id);
      if (variant) {
        const option = variant.options.find(opt => opt.id === selected.option_id);
        if (option && option.stock < minStock) {
          minStock = option.stock;
        }
      }
    });
    return minStock === 999999 ? product?.stock || 0 : minStock;
  };

  // Check if custom image is required and not provided
  const isCustomImageRequired = () => {
    return product?.ask_image === 1 && !customImage;
  };

  // Check if variant selection is required for image upload
  const canUploadImage = () => {
    if (!requiresCustomImage) return false;
    if (!hasVariants) return true;
    return allVariantsSelected();
  };

  // Get current variant with polygon data (combination-aware)
  const getCurrentPolygonVariant = () => {
    // Check combination first
    if (currentCombination && currentCombination.polygon_shape) {
      return {
        polygon_shape: currentCombination.polygon_shape,
        image_path: currentCombination.image_path,
        variant_name: 'Combination',
        combination_key: currentCombination.combinationKey
      };
    }
    
    // Fallback to individual variant polygon
    if (!selectedVariants.length) return null;
    
    for (const selected of selectedVariants) {
      const variant = product?.variants?.find(v => v.id === selected.variant_id);
      if (variant) {
        const option = variant.options?.find(opt => opt.id === selected.option_id);
        if (option?.polygon_shape && option.polygon_shape.trim() !== '') {
          return { ...option, variant_name: variant.name };
        }
      }
    }
    return null;
  };

  // Get current main image URL
  const getCurrentImageUrl = () => {
    if (images.length === 0) return null;
    const currentImg = images[currentImageIndex];
    return `${process.env.REACT_APP_UPLOAD_URI}/${currentImg}`;
  };

  // Get the correct base image URL for polygon overlay (combination-aware)
  const getPolygonBaseImageUrl = () => {
    const polygonVariant = getCurrentPolygonVariant();
    if (!polygonVariant) return getCurrentImageUrl();

    // Use combination image first
    if (currentCombination && currentCombination.image_path) {
      return `${process.env.REACT_APP_UPLOAD_URI}/${currentCombination.image_path}`;
    }

    // Use the variant option's image if it has one
    if (polygonVariant.image_path) {
      return `${process.env.REACT_APP_UPLOAD_URI}/${polygonVariant.image_path}`;
    }

    // Fallback to current image
    return getCurrentImageUrl();
  };

  // Check if an image is from a variant option
  const isVariantImage = (imagePath) => {
    if (!product?.variants) return false;
    return product.variants.some(variant =>
      variant.options?.some(option => option.image_path === imagePath)
    );
  };

  // Get variant info for an image
  const getVariantInfoForImage = (imagePath) => {
    if (!product?.variants) return null;
    for (const variant of product.variants) {
      if (variant.options) {
        for (const option of variant.options) {
          if (option.image_path === imagePath) {
            return { variant, option };
          }
        }
      }
    }
    return null;
  };

  // ADD TO CART HANDLER
  const handleAddToCart = async () => {
    if (!product) return;

    if (product.variants && product.variants.length > 0 && !allVariantsSelected()) {
      alert('Please select all product options before adding to cart');
      return;
    }

    // Check if custom image is required
    if (isCustomImageRequired()) {
      alert('Please upload your custom image before adding to cart');
      return;
    }

    const totalPrice = calculateTotalPrice();
    const availableStock = getAvailableStock();

    if (count > availableStock) {
      alert(`Only ${availableStock} items available in stock`);
      return;
    }

    setLoading(true);

    console.log('🛍️ ProductDetail - Adding to cart:', {
      customImage: customImage,
      customImageType: customImage?.constructor?.name,
      customImageSize: customImage?.size,
      compositeImage: compositeImage,
      compositeImageType: compositeImage?.constructor?.name,
      compositeImageSize: compositeImage?.size
    });

    try {
      await addToCart({
        id: product.id,
        name: product.name,
        price: totalPrice,
        image: product.image_path,
        quantity: count,
        selected_variants: selectedVariants,
        custom_image: customImage,
        composite_image: compositeImage,
        polygon_settings: getCurrentPolygonVariant() ? polygonSettings : null,
        combination_data: currentCombination,
      });
      navigate('/cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add product to cart. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch user profile
  const fetchUserProfile = async () => {
    try {
      setUserLoading(true);
      const res = await api.get('/user/profile');
      setUser(res.data.data);
    } catch (err) {
      if (err.response?.status === 401) {
        setUser(null);
      }
    } finally {
      setUserLoading(false);
    }
  };

  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/product/get-product/${id}`);
        setProduct(res.data.data);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  // Fetch reviews
  const loadReviews = async () => {
    try {
      setReviewsLoading(true);
      const res = await api.get(`/review/product/${id}`);
      setReviews(res.data?.data || []);
      setReviewsMeta(res.data?.meta || { count: 0, avgRating: null });
      setReviewError(null);
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setReviewError('Failed to load reviews');
    } finally {
      setReviewsLoading(false);
    }
  };

  // Initialize
  useEffect(() => {
    fetchUserProfile();
  }, []);

  useEffect(() => {
    if (id) loadReviews();
  }, [id]);

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setJustSubmittedMsg('');
    if (!user) {
      navigate(`/account?next=/product/${id}`);
      return;
    }
    if (!reviewForm.rating || !reviewForm.comment.trim()) {
      setReviewError('Please provide a star rating and a comment.');
      return;
    }
    try {
      setSubmitBusy(true);
      await api.post('/review/submit', {
        product_id: product.id,
        first_name: user?.name || reviewForm.first_name || 'Anonymous',
        email: user?.email || reviewForm.email || '',
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
      });
      setReviewForm({ first_name: '', email: '', rating: 0, comment: '' });
      setJustSubmittedMsg('Thanks! Your review has been submitted.');
      await loadReviews();
      setReviewError(null);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate(`/account?next=/product/${id}`);
        return;
      }
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmitBusy(false);
    }
  };

  // LOADING & ERROR STATES
  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  if (!product) return null;

  const hasVariants = product.variants && product.variants.length > 0;
  const currentPrice = hasVariants && selectedVariants.length > 0
    ? calculateTotalPrice()
    : parseFloat(product.selling_price || 0);
  const stockAvailable = getAvailableStock();
  const isOutOfStock = stockAvailable <= 0;
  const requiresCustomImage = product?.ask_image === 1;

  return (
    <>
      {/* BANNER */}
      {/* <section>
        <div className="inner-banner-sec">
          <div className="container">
            <div className="row">
              <div className="col-lg-12">
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>Product Detail</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section> */}

      {/* PRODUCT DETAIL */}
      <section className="productdetailsec">
        <div className="container">
          <div className="row">
            {/* LEFT: Product Images */}
            <div className="col-lg-6 col-md-12 mb-4">
              <div className="product-images-wrapper wow fadeInUp" data-wow-duration="2s">
                {/* Main Image Slider */}
                <div className="main-image-slider mb-3">
                  {images.length > 0 ? (
                    <Slider
                      {...mainSliderSettings}
                      ref={slider => setMainSlider(slider)}
                    >
                      {images.map((imgSrc, idx) => (
                        <div key={idx} className="main-image-slide">
                          <div className="image-container">
                            <img
                              src={`${process.env.REACT_APP_UPLOAD_URI}/${imgSrc}`}
                              className="img-fluid"
                              alt={`${product.name} - ${idx + 1}`}
                              style={{
                                width: '100%',
                                height: 'auto',
                                borderRadius: '8px',
                                objectFit: 'cover',
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </Slider>
                  ) : (
                    <div className="no-image-placeholder">
                      <img src="/images/placeholder.png" alt="No image" className="img-fluid" />
                    </div>
                  )}
                </div>

                {/* Thumbnail Slider */}
                {images.length > 1 && (
                  <div className="thumbnail-slider">
                    <Slider
                      {...thumbSliderSettings}
                      ref={slider => setThumbSlider(slider)}
                    >
                      {images.map((imgSrc, idx) => {
                        const isVariant = isVariantImage(imgSrc);
                        const variantInfo = isVariant ? getVariantInfoForImage(imgSrc) : null;
                        const isActive = currentImageIndex === idx;

                        return (
                          <div key={idx} className="thumb-slide">
                            <div
                              className={`thumb-container ${isActive ? 'active' : ''} ${isVariant ? 'variant-thumb' : ''}`}
                              style={{
                                padding: '5px',
                                cursor: 'pointer',
                                position: 'relative',
                              }}
                            >
                              <img
                                src={`${process.env.REACT_APP_UPLOAD_URI}/${imgSrc}`}
                                className="img-fluid"
                                alt={variantInfo ? `${variantInfo.option.name}` : `Thumbnail ${idx + 1}`}
                                style={{
                                  borderRadius: '6px',
                                  border: isActive
                                    ? (isVariant ? '2px solid #c89d3d' : '2px solid #000')
                                    : '2px solid #ddd',
                                  transition: 'all 0.3s ease',
                                }}
                              />
                              {isVariant && (
                                <div
                                  className="variant-badge"
                                  style={{
                                    position: 'absolute',
                                    top: '2px',
                                    right: '2px',
                                    background: '#c89d3d',
                                    color: 'white',
                                    borderRadius: '50%',
                                    width: '16px',
                                    height: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '8px',
                                    fontWeight: 'bold'
                                  }}
                                  title={`Variant: ${variantInfo?.option.name}`}
                                >
                                  V
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </Slider>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Product Details */}
            <div className="col-lg-6 col-md-12">
              <div className="product-detail-content wow fadeInRight" data-wow-duration="2s">
                {/* Product Title */}
                <h1
                  className="product-title mb-3"
                  style={{
                    fontSize: '2.2rem',
                    fontWeight: '700',
                    lineHeight: '1.2',
                    color: '#1a1a1a',
                  }}
                >
                  {product.name}
                </h1>

                {/* Rating & Reviews */}
                <div className="product-rating mb-3 d-flex align-items-center">
                  <div className="stars me-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <i
                        key={i}
                        className={`${i < fullStars ? 'fas fa-star' : 'far fa-star'}`}
                        style={{
                          color: '#ffc107',
                          fontSize: '1rem',
                          marginRight: '3px',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                    {reviewsMeta.count} {reviewsMeta.count === 1 ? 'Review' : 'Reviews'}
                  </span>
                </div>

                {/* Price */}
                <div className="product-price mb-4 pb-4" style={{ borderBottom: '1px solid #e9ecef' }}>
                  <div className="d-flex align-items-baseline flex-wrap">
                    <h2
                      className="price mb-0 me-3"
                      style={{
                        fontSize: '2rem',
                        fontWeight: '700',
                        color: '#000',
                        textDecoration: 'line-through',
                        opacity: 0.5,
                      }}
                    >
                      £{parseInt(product.cut_price).toFixed(2)}
                    </h2>
                    <h2
                      className="price mb-0 me-2"
                      style={{
                        fontSize: '3rem',
                        fontWeight: '700',
                        color: '#000',
                      }}
                    >
                      £{currentPrice.toFixed(2)}
                    </h2>
                    {hasVariants && selectedVariants.length === 0 && (
                      <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                        Starting from
                      </span>
                    )}
                  </div>
                </div>

                {/* Short Description */}
                {product.short_details && (
                  <div className="product-description mb-4">
                    <p className="mb-0" style={{ fontSize: '0.95rem', lineHeight: '1.7', color: '#495057' }}>
                      {product.short_details}
                    </p>
                  </div>
                )}

                {/* Variant Selector */}
                {hasVariants && (
                  <div className="mb-4 pb-4" style={{ borderBottom: '1px solid #e9ecef' }}>
                    {hasCombinations(product.variants) ? (
                      <CombinationVariantSelector
                        variants={product.variants}
                        selectedVariants={selectedVariants}
                        onVariantChange={handleVariantChange}
                        basePrice={product.selling_price}
                        onImageVariantSelect={handleVariantChange}
                        onCombinationChange={handleCombinationChange}
                      />
                    ) : (
                      <VariantSelector
                        variants={product.variants}
                        selectedVariants={selectedVariants}
                        onVariantChange={handleVariantChange}
                        basePrice={product.selling_price}
                        onImageVariantSelect={handleVariantChange}
                      />
                    )}
                  </div>
                )}

                {/* Custom Image Upload Section */}
                {requiresCustomImage && (
                  <div className="custom-image-section mb-4 pb-4" style={{ borderBottom: '1px solid #e9ecef' }}>
                    <h5 className="mb-3" style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                      Upload Your Image
                      <span className="text-danger ms-1">*</span>
                      {hasVariants && !allVariantsSelected() && (
                        <small className="d-block text-warning" style={{ fontSize: '0.8rem', fontWeight: 'normal' }}>
                          Please select all variants first
                        </small>
                      )}
                    </h5>
                    <div className="custom-image-upload">
                      {customImagePreview ? (
                        <div>
                          <div className="d-flex gap-3 align-items-start">
                            {/* Base Product/Combination Image Preview */}
                            {getPolygonBaseImageUrl() && (
                              <div className="position-relative">
                                <small className="d-block mb-1" style={{ fontSize: '0.75rem', fontWeight: '600', color: '#28a745' }}>
                                  <i className="fas fa-tshirt me-1"></i>
                                  {currentCombination ? 'Combination' : 'Product'} Base
                                </small>
                                <img
                                  src={getPolygonBaseImageUrl()}
                                  alt="Base product"
                                  className="img-thumbnail"
                                  style={{
                                    width: '120px',
                                    height: '120px',
                                    objectFit: 'cover',
                                    borderRadius: '8px',
                                    border: '2px solid #28a745'
                                  }}
                                />
                                {currentCombination && (
                                  <span
                                    className="badge bg-success position-absolute"
                                    style={{
                                      fontSize: '0.6rem',
                                      top: '20px',
                                      left: '5px',
                                      padding: '2px 6px'
                                    }}
                                  >
                                    {currentCombination.combinationKey}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Original Uploaded Image */}
                            <div className="position-relative">
                              <small className="d-block mb-1" style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6c757d' }}>
                                Your Image
                              </small>
                              <img
                                src={customImagePreview}
                                alt="Custom preview"
                                className="img-thumbnail"
                                style={{
                                  width: '120px',
                                  height: '120px',
                                  objectFit: 'cover',
                                  borderRadius: '8px',
                                }}
                              />
                            </div>

                            {/* Composite Image (if available) */}
                            {compositeImagePreview && (
                              <div className="position-relative">
                                <small className="d-block mb-1" style={{ fontSize: '0.75rem', fontWeight: '600', color: '#c89d3d' }}>
                                  <i className="fas fa-check-circle me-1"></i>
                                  Final Preview
                                </small>
                                <img
                                  src={compositeImagePreview}
                                  alt="Composite preview"
                                  className="img-thumbnail"
                                  style={{
                                    width: '120px',
                                    height: '120px',
                                    objectFit: 'cover',
                                    borderRadius: '8px',
                                    border: '2px solid #c89d3d'
                                  }}
                                />
                              </div>
                            )}
                          </div>

                          <div className="mt-2">
                            {getCurrentPolygonVariant()?.polygon_shape && (
                              <button
                                type="button"
                                className="btn btn-sm btn-primary me-2"
                                onClick={() => setShowPolygonModal(true)}
                              >
                                <i className="fas fa-eye me-1" />
                                {compositeImagePreview ? 'Edit Preview' : 'Preview'}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              onClick={removeCustomImage}
                              title="Remove image"
                            >
                              <i className="fas fa-times me-1" />Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="upload-placeholder">
                          <div className="d-flex gap-3 align-items-start">
                            {/* Show base product/combination image preview only if polygon exists */}
                            {getPolygonBaseImageUrl() && canUploadImage() && getCurrentPolygonVariant()?.polygon_shape && (
                              <div className="position-relative">
                                <small className="d-block mb-2" style={{ fontSize: '0.75rem', fontWeight: '600', color: '#28a745' }}>
                                  <i className="fas fa-tshirt me-1"></i>
                                  You'll customize this {currentCombination ? 'combination' : 'product'}:
                                </small>
                                <img
                                  src={getPolygonBaseImageUrl()}
                                  alt="Base product preview"
                                  className="img-thumbnail"
                                  style={{
                                    width: '150px',
                                    height: '150px',
                                    objectFit: 'cover',
                                    borderRadius: '8px',
                                    border: '2px solid #28a745'
                                  }}
                                />
                                {currentCombination && (
                                  <span
                                    className="badge bg-success position-absolute"
                                    style={{
                                      fontSize: '0.65rem',
                                      top: '25px',
                                      left: '8px',
                                      padding: '3px 8px'
                                    }}
                                  >
                                    {currentCombination.combinationKey}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Upload button */}
                            <div>
                              <small className="d-block mb-2" style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6c757d' }}>
                                  Click to upload your image:
                                </small>
                              <input
                                type="file"
                                id="customImageInput"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files[0];
                                  handleCustomImageChange(file);
                                }}
                                disabled={!canUploadImage()}
                                className="d-none"
                              />
                              <label
                                htmlFor="customImageInput"
                                className="btn btn-outline-secondary d-flex flex-column align-items-center justify-content-center"
                                style={{
                                  width: '150px',
                                  height: '150px',
                                  border: `2px dashed ${canUploadImage() ? '#6c757d' : '#ccc'}`,
                                  borderRadius: '8px',
                                  cursor: canUploadImage() ? 'pointer' : 'not-allowed',
                                  transition: 'all 0.3s ease',
                                  opacity: canUploadImage() ? 1 : 0.5
                                }}
                                onMouseEnter={(e) => {
                                  if (canUploadImage()) {
                                    e.target.style.borderColor = '#000';
                                    e.target.style.backgroundColor = '#f8f9fa';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (canUploadImage()) {
                                    e.target.style.borderColor = '#6c757d';
                                    e.target.style.backgroundColor = 'transparent';
                                  }
                                }}
                              >
                                <i className="fas fa-cloud-upload-alt mb-2" style={{ fontSize: '2rem', color: '#6c757d' }} />
                              </label>
                            </div>
                          </div>
                        </div>
                      )}
                      <small className="text-muted d-block mt-2">
                        {!canUploadImage() 
                          ? 'Please select all product variants before uploading your image.'
                          : getCurrentPolygonVariant()?.polygon_shape
                            ? 'Please upload your custom image. This is required for this product.'
                            : 'Please upload your custom image. Preview not available (no polygon defined).'
                        }
                      </small>
                    </div>
                  </div>
                )}

                {/* Stock Status */}
                <div className="stock-status mb-4">
                  {isOutOfStock ? (
                    <div className="d-flex align-items-center">
                      <i className="fas fa-times-circle text-danger me-2" style={{ fontSize: '1.2rem' }} />
                      <span style={{ fontSize: '1rem', fontWeight: '600', color: '#dc3545' }}>
                        Out of Stock
                      </span>
                    </div>
                  ) : (
                    <div className="d-flex align-items-center">
                      <i className="fas fa-check-circle text-success me-2" style={{ fontSize: '1.2rem' }} />
                      <div>
                        <span style={{ fontSize: '1rem', fontWeight: '600', color: '#28a745' }}>
                          In Stock
                        </span>
                        <span className="ms-2 text-muted" style={{ fontSize: '0.9rem' }}>
                          ({stockAvailable} available)
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quantity & Add to Cart */}
                {!isOutOfStock && (
                  <div className="product-actions mb-4 pb-4" style={{ borderBottom: '1px solid #e9ecef' }}>
                    <div className="row g-3 align-items-end">
                      <div className="col-md-4">
                        <label className="form-label mb-2" style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                          Quantity
                        </label>
                        <div className="d-flex">
                          <button
                            onClick={handleMinus}
                            disabled={count <= 1}
                            style={{
                              width: '45px',
                              height: '50px',
                              border: '2px solid #000',
                              background: '#fff',
                              cursor: count <= 1 ? 'not-allowed' : 'pointer',
                              fontSize: '1.1rem',
                              fontWeight: '600',
                              opacity: count <= 1 ? 0.3 : 1,
                              transition: 'all 0.2s',
                            }}
                          >
                            -
                          </button>
                          <input
                            className="text-center"
                            type="text"
                            value={count}
                            readOnly
                            style={{
                              width: '70px',
                              height: '50px',
                              border: '2px solid #000',
                              borderLeft: 'none',
                              borderRight: 'none',
                              fontSize: '1.2rem',
                              fontWeight: '700',
                              background: '#fff',
                            }}
                          />
                          <button
                            onClick={handlePlus}
                            disabled={count >= stockAvailable}
                            style={{
                              width: '45px',
                              height: '50px',
                              border: '2px solid #000',
                              background: '#fff',
                              cursor: count >= stockAvailable ? 'not-allowed' : 'pointer',
                              fontSize: '1.1rem',
                              fontWeight: '600',
                              opacity: count >= stockAvailable ? 0.3 : 1,
                              transition: 'all 0.2s',
                            }}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="col-md-8">
                        <button
                          onClick={handleAddToCart}
                          className="w-100"
                          style={{
                            padding: '15px 30px',
                            fontSize: '1rem',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            background: '#000',
                            color: '#fff',
                            border: 'none',
                            transition: 'all 0.3s ease',
                            opacity: (hasVariants && !allVariantsSelected()) || isCustomImageRequired() ? 0.5 : 1,
                            cursor: (hasVariants && !allVariantsSelected()) || isCustomImageRequired() ? 'not-allowed' : 'pointer',
                          }}
                          disabled={(hasVariants && !allVariantsSelected()) || isCustomImageRequired()}
                          onMouseEnter={(e) => {
                            if (!(hasVariants && !allVariantsSelected()) && !isCustomImageRequired()) {
                              e.target.style.background = '#333';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!(hasVariants && !allVariantsSelected()) && !isCustomImageRequired()) {
                              e.target.style.background = '#000';
                            }
                          }}
                        >
                          <i className="fas fa-shopping-cart me-2" />
                          Add To Cart
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Product Meta */}
                <div className="product-meta">
                  <div className="mb-3">
                    <span style={{ fontSize: '0.85rem', color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      SKU:
                    </span>
                    <span className="ms-2" style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                      {product.sku}
                    </span>
                  </div>
                  <div className="mb-3">
                    <span style={{ fontSize: '0.85rem', color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Category:
                    </span>
                    <span className="ms-2" style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                      {product.category_name || 'Uncategorized'}
                    </span>
                  </div>
                  <div className="mt-4 pt-4" style={{ borderTop: '1px solid #e9ecef' }}>
                    <div className="d-flex align-items-center">
                      <span style={{ fontSize: '0.85rem', color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.5px', marginRight: '15px' }}>
                        Share:
                      </span>
                      <div className="social-share d-flex gap-2">
                        <Link
                          to="#"
                          style={{
                            width: '35px',
                            height: '35px',
                            border: '1px solid #000',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#000',
                            fontSize: '0.9rem',
                            transition: 'all 0.3s',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = '#000';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.color = '#000';
                          }}
                        >
                          <i className="fab fa-facebook-f" />
                        </Link>
                        <Link
                          to="#"
                          style={{
                            width: '35px',
                            height: '35px',
                            border: '1px solid #000',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#000',
                            fontSize: '0.9rem',
                            transition: 'all 0.3s',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = '#000';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.color = '#000';
                          }}
                        >
                          <i className="fab fa-twitter" />
                        </Link>
                        <Link
                          to="#"
                          style={{
                            width: '35px',
                            height: '35px',
                            border: '1px solid #000',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#000',
                            fontSize: '0.9rem',
                            transition: 'all 0.3s',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = '#000';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.color = '#000';
                          }}
                        >
                          <i className="fab fa-linkedin-in" />
                        </Link>
                        <Link
                          to="#"
                          style={{
                            width: '35px',
                            height: '35px',
                            border: '1px solid #000',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#000',
                            fontSize: '0.9rem',
                            transition: 'all 0.3s',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = '#000';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.color = '#000';
                          }}
                        >
                          <i className="fab fa-instagram" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT TABS */}
      <section className="description wow fadeInUp" data-wow-duration="2s">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <ul className="nav nav-tabs" id="productTabs" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className="nav-link active"
                    id="description-tab"
                    data-bs-toggle="tab"
                    data-bs-target="#description"
                    type="button"
                    role="tab"
                  >
                    Description
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className="nav-link"
                    id="additional-tab"
                    data-bs-toggle="tab"
                    data-bs-target="#additional"
                    type="button"
                    role="tab"
                  >
                    Additional Information
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className="nav-link"
                    id="reviews-tab"
                    data-bs-toggle="tab"
                    data-bs-target="#reviews"
                    type="button"
                    role="tab"
                  >
                    Reviews ({reviewsMeta.count})
                  </button>
                </li>
              </ul>

              <div className="tab-content mt-4">
                {/* Description Tab */}
                <div className="tab-pane fade show active" id="description" role="tabpanel">
                  <div className="description-content">
                    <p>{product.description || 'No description available.'}</p>
                  </div>
                </div>

                {/* Additional Information Tab */}
                <div className="tab-pane fade" id="additional" role="tabpanel">
                  <div className="additional-info">
                    <table className="table table-bordered">
                      <tbody>
                        <tr>
                          <th style={{ width: '200px' }}>Category</th>
                          <td>{product.category_name || 'N/A'}</td>
                        </tr>
                        <tr>
                          <th>SKU</th>
                          <td>{product.sku}</td>
                        </tr>
                        {product.additional_info && (
                          <tr>
                            <th>Additional Info</th>
                            <td>{product.additional_info}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Reviews Tab */}
                <div className="tab-pane fade" id="reviews" role="tabpanel">
                  {/* Login Gate */}
                  {!user && !userLoading && (
                    <div className="alert alert-info">
                      <i className="fas fa-info-circle me-2" />
                      Please <Link to={`/account?next=/product/${id}`} className="alert-link">login</Link> to submit a review.
                    </div>
                  )}

                  {/* Review Form */}
                  {user && (
                    <div className="review-form mb-5">
                      <h4 className="mb-3">Write a Review</h4>
                      <form onSubmit={handleSubmitReview}>
                        <div className="row">
                          <div className="col-md-6 mb-3">
                            <input
                              type="text"
                              className="form-control"
                              placeholder="First Name"
                              value={reviewForm.first_name}
                              onChange={(e) => setReviewForm((f) => ({ ...f, first_name: e.target.value }))}
                            />
                          </div>
                          <div className="col-md-6 mb-3">
                            <input
                              type="email"
                              className="form-control"
                              placeholder="Your Email"
                              value={reviewForm.email}
                              onChange={(e) => setReviewForm((f) => ({ ...f, email: e.target.value }))}
                            />
                          </div>
                          <div className="col-md-12 mb-3">
                            <label className="form-label">Your Rating</label>
                            <div className="rating-input">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <i
                                  key={n}
                                  className={`${reviewForm.rating >= n ? 'fas fa-star' : 'far fa-star'}`}
                                  onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                                  style={{
                                    cursor: 'pointer',
                                    fontSize: '1.5rem',
                                    color: '#ffc107',
                                    marginRight: '5px',
                                  }}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="col-md-12 mb-3">
                            <textarea
                              className="form-control"
                              placeholder="Write Your Review"
                              rows={5}
                              value={reviewForm.comment}
                              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                            />
                          </div>
                          {justSubmittedMsg && (
                            <div className="col-12 mb-3">
                              <div className="alert alert-success">{justSubmittedMsg}</div>
                            </div>
                          )}
                          {reviewError && (
                            <div className="col-12 mb-3">
                              <div className="alert alert-danger">{reviewError}</div>
                            </div>
                          )}
                          <div className="col-12">
                            <button type="submit" className="theme-btn-1" disabled={submitBusy}>
                              {submitBusy ? 'Submitting...' : 'Submit Review'}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Reviews List */}
                  <div className="reviews-list">
                    <h4 className="mb-4">Customer Reviews</h4>
                    {reviewsLoading && (
                      <div className="text-center py-4">
                        <div className="spinner-border" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    )}

                    {!reviewsLoading && reviews.length === 0 && (
                      <p className="text-muted">No reviews yet. Be the first to review this product!</p>
                    )}

                    {!reviewsLoading && reviews.map((rv) => (
                      <div className="review-item mb-4 pb-4" key={rv.id} style={{ borderBottom: '1px solid #eee' }}>
                        <div className="d-flex mb-2">
                          <div className="review-avatar me-3">
                            <div
                              className="avatar-circle"
                              style={{
                                width: '50px',
                                height: '50px',
                                borderRadius: '50%',
                                background: '#c89d3d',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem',
                                fontWeight: 'bold',
                              }}
                            >
                              {(rv.first_name || 'A')[0].toUpperCase()}
                            </div>
                          </div>
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <h6 className="mb-0">{rv.first_name || 'Anonymous'}</h6>
                                <small className="text-muted">
                                  {new Date(rv.created_at).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                  })}
                                </small>
                              </div>
                              <div className="review-stars">
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <i
                                    key={n}
                                    className={`${rv.rating >= n ? 'fas fa-star' : 'far fa-star'}`}
                                    style={{ color: '#ffc107', fontSize: '0.9rem' }}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="mt-2 mb-0">{rv.comment}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Polygon Preview Modal */}
      <PolygonPreviewModal
        show={showPolygonModal}
        onHide={() => setShowPolygonModal(false)}
        baseImageUrl={getPolygonBaseImageUrl()}
        customImageUrl={customImagePreview}
        polygonPoints={getCurrentPolygonVariant()?.polygon_shape || '[]'}
        initialSettings={polygonSettings}
        onSave={(settings) => {
          setPolygonSettings(settings);
          if (settings.compositeImage) {
            setCompositeImage(settings.compositeImage);
            setCompositeImagePreview(URL.createObjectURL(settings.compositeImage));
          }
        }}
      />

      {/* Custom Styles */}
      <style jsx>{`
        .slick-arrow-custom {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 10;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.5);
          color: white;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .slick-arrow-custom:hover {
          background: rgba(0, 0, 0, 0.8);
        }
        .slick-prev {
          left: 10px;
        }
        .slick-next {
          right: 10px;
        }
        .thumb-container:hover img {
          opacity: 0.8;
        }
        .variant-thumb {
          position: relative;
        }
        .variant-thumb:hover .variant-badge {
          transform: scale(1.1);
        }
        .variant-badge {
          transition: transform 0.2s ease;
        }
      `}</style>
    </>
  );
};

export default ProductDetail;