import React, { useState } from 'react';
import CombinationVariantSelector from './CombinationVariantSelector';
import PolygonPreviewModal from './PolygonPreviewModal';

const CombinationDemo = () => {
  const [selectedVariants, setSelectedVariants] = useState([]);
  const [currentCombination, setCurrentCombination] = useState(null);
  const [customImage, setCustomImage] = useState(null);
  const [customImagePreview, setCustomImagePreview] = useState(null);
  const [showPolygonModal, setShowPolygonModal] = useState(false);

  // Demo product data with combinations
  const demoProduct = {
    id: 1,
    name: "Custom Art Board",
    selling_price: 25.00,
    variants: [
      {
        id: 1,
        name: "Color",
        options: [
          {
            id: 1,
            name: "Black",
            additional_price: 0,
            stock: 20,
            is_active: true,
            combinations: {
              "black-vertical": {
                image_path: "artboard-black-vertical.jpg",
                polygon_shape: '[{"x":100,"y":50},{"x":300,"y":50},{"x":300,"y":400},{"x":100,"y":400}]',
                additional_price: 0,
                stock: 10
              },
              "black-horizontal": {
                image_path: "artboard-black-horizontal.jpg",
                polygon_shape: '[{"x":50,"y":100},{"x":400,"y":100},{"x":400,"y":300},{"x":50,"y":300}]',
                additional_price: 0,
                stock: 8
              }
            }
          },
          {
            id: 2,
            name: "White",
            additional_price: 5,
            stock: 25,
            is_active: true,
            combinations: {
              "white-vertical": {
                image_path: "artboard-white-vertical.jpg",
                polygon_shape: '[{"x":100,"y":50},{"x":300,"y":50},{"x":300,"y":400},{"x":100,"y":400}]',
                additional_price: 5,
                stock: 15
              },
              "white-horizontal": {
                image_path: "artboard-white-horizontal.jpg",
                polygon_shape: '[{"x":50,"y":100},{"x":400,"y":100},{"x":400,"y":300},{"x":50,"y":300}]',
                additional_price: 5,
                stock: 12
              }
            }
          }
        ]
      },
      {
        id: 2,
        name: "Orientation",
        options: [
          {
            id: 3,
            name: "Vertical",
            additional_price: 0,
            stock: 25,
            is_active: true
          },
          {
            id: 4,
            name: "Horizontal",
            additional_price: 0,
            stock: 20,
            is_active: true
          }
        ]
      }
    ]
  };

  const handleVariantChange = (variantSelection) => {
    setSelectedVariants((prev) => {
      const filtered = prev.filter(v => v.variant_id !== variantSelection.variant_id);
      return [...filtered, variantSelection];
    });
  };

  const handleCombinationChange = (combinationData) => {
    setCurrentCombination(combinationData);
    console.log('Combination changed:', combinationData);
  };

  const handleCustomImageChange = (file) => {
    if (file) {
      setCustomImage(file);
      setCustomImagePreview(URL.createObjectURL(file));
    } else {
      setCustomImage(null);
      setCustomImagePreview(null);
    }
  };

  const getCombinationImageUrl = () => {
    if (!currentCombination?.image_path) return null;
    // For demo, we'll use placeholder images
    return `https://via.placeholder.com/400x300/000000/FFFFFF?text=${currentCombination.combinationKey.replace('-', '+').toUpperCase()}`;
  };

  return (
    <div className="combination-demo">
      <style jsx>{`
        .combination-demo {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        
        .demo-header {
          background: linear-gradient(135deg, #c89d3d 0%, #e6b800 100%);
          color: white;
          padding: 30px;
          border-radius: 12px;
          margin-bottom: 30px;
          text-align: center;
        }
        
        .demo-section {
          background: white;
          border-radius: 8px;
          padding: 25px;
          margin-bottom: 20px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .combination-display {
          border: 3px solid #c89d3d;
          border-radius: 12px;
          padding: 20px;
          background: linear-gradient(135deg, #fff9e6 0%, #f0f8ff 100%);
        }
        
        .demo-image {
          max-width: 100%;
          height: 300px;
          object-fit: cover;
          border-radius: 8px;
          border: 2px solid #dee2e6;
        }
        
        .status-badge {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          margin: 5px;
        }
        
        .status-selected {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        
        .status-pending {
          background: #fff3cd;
          color: #856404;
          border: 1px solid #ffeaa7;
        }
        
        .status-ready {
          background: #d1ecf1;
          color: #0c5460;
          border: 1px solid #bee5eb;
        }
      `}</style>

      {/* Demo Header */}
      <div className="demo-header">
        <h1 className="mb-3">
          <i className="fas fa-magic me-3"></i>
          Product Combination System Demo
        </h1>
        <p className="mb-0 fs-5">
          Select different color and orientation combinations to see how the system works
        </p>
      </div>

      <div className="row">
        {/* Left Column - Variant Selection */}
        <div className="col-lg-6">
          <div className="demo-section">
            <h3 className="mb-4">
              <i className="fas fa-sliders-h me-2"></i>
              Product Variants
            </h3>
            
            <CombinationVariantSelector
              variants={demoProduct.variants}
              selectedVariants={selectedVariants}
              onVariantChange={handleVariantChange}
              basePrice={demoProduct.selling_price}
              onCombinationChange={handleCombinationChange}
            />

            {/* Custom Image Upload */}
            <div className="mt-4">
              <h5>Upload Custom Image</h5>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleCustomImageChange(e.target.files[0])}
                className="form-control mb-3"
              />
              
              {customImagePreview && (
                <div className="mb-3">
                  <img
                    src={customImagePreview}
                    alt="Custom preview"
                    style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                </div>
              )}

              {currentCombination && customImagePreview && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowPolygonModal(true)}
                >
                  <i className="fas fa-eye me-2"></i>
                  Preview with Polygon
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Combination Display */}
        <div className="col-lg-6">
          <div className="demo-section">
            <h3 className="mb-4">
              <i className="fas fa-image me-2"></i>
              Combination Result
            </h3>

            {/* Status Indicators */}
            <div className="mb-4">
              <span className={`status-badge ${selectedVariants.length > 0 ? 'status-selected' : 'status-pending'}`}>
                <i className="fas fa-check-circle me-1"></i>
                Variants: {selectedVariants.length}/{demoProduct.variants.length}
              </span>
              
              <span className={`status-badge ${currentCombination ? 'status-ready' : 'status-pending'}`}>
                <i className="fas fa-puzzle-piece me-1"></i>
                Combination: {currentCombination ? 'Ready' : 'Pending'}
              </span>
              
              {currentCombination?.polygon_shape && (
                <span className="status-badge status-ready">
                  <i className="fas fa-draw-polygon me-1"></i>
                  Customizable
                </span>
              )}
            </div>

            {/* Combination Display */}
            {currentCombination ? (
              <div className="combination-display">
                <h4 className="text-center mb-3 text-capitalize">
                  {currentCombination.combinationKey.replace('-', ' + ')}
                </h4>
                
                <div className="text-center mb-3">
                  <img
                    src={getCombinationImageUrl()}
                    alt={`${currentCombination.combinationKey} combination`}
                    className="demo-image"
                  />
                </div>

                <div className="row text-center">
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="fas fa-pound-sign text-success mb-1"></i>
                      <div className="small">Price</div>
                      <div className="fw-bold">£{(demoProduct.selling_price + (currentCombination.additional_price || 0)).toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="fas fa-boxes text-info mb-1"></i>
                      <div className="small">Stock</div>
                      <div className="fw-bold">{currentCombination.stock || 'N/A'}</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="fas fa-draw-polygon text-warning mb-1"></i>
                      <div className="small">Polygon</div>
                      <div className="fw-bold">{currentCombination.polygon_shape ? 'Yes' : 'No'}</div>
                    </div>
                  </div>
                </div>

                {currentCombination.polygon_shape && (
                  <div className="mt-3 p-2 bg-light rounded">
                    <small className="text-muted">
                      <i className="fas fa-info-circle me-1"></i>
                      This combination supports custom image overlay with polygon clipping
                    </small>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-5 text-muted">
                <i className="fas fa-arrow-left fa-3x mb-3"></i>
                <h5>Select all variants to see the combination</h5>
                <p>Choose both color and orientation to see the magic happen!</p>
              </div>
            )}
          </div>

          {/* Debug Info */}
          <div className="demo-section">
            <h5>
              <i className="fas fa-bug me-2"></i>
              Debug Information
            </h5>
            <div className="bg-light p-3 rounded">
              <div className="mb-2">
                <strong>Selected Variants:</strong>
                <pre className="small mt-1 mb-0">{JSON.stringify(selectedVariants, null, 2)}</pre>
              </div>
              {currentCombination && (
                <div>
                  <strong>Current Combination:</strong>
                  <pre className="small mt-1 mb-0">{JSON.stringify(currentCombination, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Polygon Preview Modal */}
      {showPolygonModal && currentCombination && (
        <PolygonPreviewModal
          show={showPolygonModal}
          onHide={() => setShowPolygonModal(false)}
          baseImageUrl={getCombinationImageUrl()}
          customImageUrl={customImagePreview}
          polygonPoints={currentCombination.polygon_shape || '[]'}
          onSave={(settings) => {
            console.log('Polygon settings saved:', settings);
            setShowPolygonModal(false);
          }}
        />
      )}
    </div>
  );
};

export default CombinationDemo;