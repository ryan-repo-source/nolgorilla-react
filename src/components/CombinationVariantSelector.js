import React, { useState, useEffect, useRef } from 'react';

const CombinationVariantSelector = ({
  variants,
  selectedVariants,
  onVariantChange,
  basePrice,
  onImageVariantSelect,
  onCombinationChange // New callback for combination changes
}) => {
  const prevCombinationKeyRef = useRef(null);

  // Get the current combination key (e.g., "black-vertical")
  const getCurrentCombinationKey = () => {
    if (selectedVariants.length === 0) return null;
    
    // Only include variants that are enabled for combinations
    const enabledVariants = variants.filter(v => v.enableCombinations !== false);
    const enabledSelections = selectedVariants.filter(s => 
      enabledVariants.some(v => v.id === s.variant_id)
    );
    
    if (enabledSelections.length < 2) return null;
    
    // Sort variants by ID to ensure consistent key generation
    const sortedSelections = [...enabledSelections].sort((a, b) => a.variant_id - b.variant_id);
    return sortedSelections.map(s => s.option_name.toLowerCase().replace(/\s+/g, '-')).join('-');
  };

  // Find combination data for current selection
  const getCurrentCombination = () => {
    const combinationKey = getCurrentCombinationKey();
    console.log(combinationKey)
    if (!combinationKey) return null;

    // Look for combination data in any variant option
    for (const variant of variants) {
      for (const option of variant.options) {
        if (option.combinations && option.combinations[combinationKey]) {
          return {
            key: combinationKey,
            data: option.combinations[combinationKey],
            baseOption: option
          };
        }
      }
    }
    return null;
  };

  // Check if all required variants are selected
  const allVariantsSelected = () => {
    return variants.length === selectedVariants.length;
  };

  // Check if all combination-enabled variants are selected
  const allCombinationVariantsSelected = () => {
    const enabledVariants = variants.filter(v => v.enableCombinations !== false);
    const enabledSelections = selectedVariants.filter(s => 
      enabledVariants.some(v => v.id === s.variant_id)
    );
    return enabledVariants.length === enabledSelections.length && enabledVariants.length >= 2;
  };

  // Handle variant option selection
  const handleOptionSelect = (variant, option) => {
    if (!option.is_active || option.stock <= 0) {
      return;
    }

    const variantSelection = {
      variant_id: variant.id,
      variant_name: variant.name,
      option_id: option.id,
      option_name: option.name,
      additional_price: parseFloat(option.additional_price || 0),
      image_path: option.image_path
    };

    onVariantChange(variantSelection);
  };

  // Effect to handle combination changes
  useEffect(() => {
    if (allCombinationVariantsSelected() && onCombinationChange) {
      const combination = getCurrentCombination();
      const currentKey = combination ? combination.key : null;

      // Only call onCombinationChange if the combination actually changed
      if (currentKey !== prevCombinationKeyRef.current) {
        prevCombinationKeyRef.current = currentKey;

        if (combination) {
          onCombinationChange({
            combinationKey: combination.key,
            image_path: combination.data.image_path,
            polygon_shape: combination.data.polygon_shape,
            additional_price: combination.data.additional_price || 0
          });
        } else {
          onCombinationChange(null);
        }
      }
    } else if (!allCombinationVariantsSelected() && prevCombinationKeyRef.current !== null) {
      // Reset when not all combination variants are selected
      prevCombinationKeyRef.current = null;
      if (onCombinationChange) {
        onCombinationChange(null);
      }
    }
  }, [selectedVariants, onCombinationChange]);

  // Get selected option for a variant
  const getSelectedOption = (variantId) => {
    const selected = selectedVariants.find(s => s.variant_id === variantId);
    return selected ? selected.option_id : null;
  };

  // Calculate total price including combination pricing
  const calculateTotalPrice = () => {
    let total = parseFloat(basePrice || 0);
    
    // Add individual variant prices
    selectedVariants.forEach(selected => {
      total += parseFloat(selected.additional_price || 0);
    });

    // Add combination-specific pricing
    const combination = getCurrentCombination();
    if (combination && combination.data.additional_price) {
      total += parseFloat(combination.data.additional_price);
    }

    return total;
  };

  // Render variant options
  const renderVariantOptions = (variant) => {
    const selectedOptionId = getSelectedOption(variant.id);
    const variantNameLower = variant.name.toLowerCase();

    // Color swatches for color variants
    if (variantNameLower.includes('color') || variantNameLower.includes('colour')) {
      return (
        <div className="color-options d-flex gap-2 flex-wrap">
          {variant.options.map(option => {
            const isSelected = selectedOptionId === option.id;
            const isAvailable = option.is_active && option.stock > 0;

            return (
              <button
                key={option.id}
                type="button"
                className={`color-swatch ${isSelected ? 'selected' : ''} ${!isAvailable ? 'disabled' : ''}`}
                onClick={() => handleOptionSelect(variant, option)}
                disabled={!isAvailable}
                title={`${option.name} - ${option.stock} in stock`}
                style={{
                  backgroundColor: getColorValue(option.name),
                  border: isSelected ? '3px solid #c89d3d' : '2px solid #ddd'
                }}
              >
                {!isAvailable && <span className="cross-mark">✕</span>}
              </button>
            );
          })}
        </div>
      );
    }

    // Button selection for other variants (size, orientation, etc.)
    return (
      <div className="button-options d-flex gap-2 flex-wrap">
        {variant.options.map(option => {
          const isSelected = selectedOptionId === option.id;
          const isAvailable = option.is_active && option.stock > 0;

          return (
            <button
              key={option.id}
              type="button"
              className={`btn option-btn ${isSelected ? 'btn-dark' : 'btn-outline-secondary'} ${!isAvailable ? 'disabled' : ''}`}
              onClick={() => handleOptionSelect(variant, option)}
              disabled={!isAvailable}
              title={`${option.name} - ${option.stock} in stock`}
            >
              {option.name}
            </button>
          );
        })}
      </div>
    );
  };

  // Helper function to get color value from name
  const getColorValue = (colorName) => {
    const colorMap = {
      'black': '#000000',
      'white': '#FFFFFF',
      'red': '#FF0000',
      'blue': '#0000FF',
      'green': '#00FF00',
      'yellow': '#FFFF00',
      'orange': '#FFA500',
      'purple': '#800080',
      'pink': '#FFC0CB',
      'brown': '#A52A2A',
      'gray': '#808080',
      'grey': '#808080'
    };

    const normalizedName = colorName.toLowerCase().trim();
    return colorMap[normalizedName] || '#CCCCCC';
  };

  if (!variants || variants.length === 0) {
    return null;
  }

  const totalPrice = calculateTotalPrice();
  const currentCombination = getCurrentCombination();

  return (
    <div className="combination-variant-selector mb-4">
      <style jsx>{`
        .color-swatch {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }
        
        .color-swatch:hover:not(.disabled) {
          transform: scale(1.1);
        }
        
        .color-swatch.disabled {
          cursor: not-allowed;
          opacity: 0.4;
        }
        
        .cross-mark {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #fff;
          font-size: 20px;
          text-shadow: 0 0 3px #000;
        }

        .option-btn {
          min-width: 80px;
          transition: all 0.2s;
        }
        
        .option-btn:hover:not(.disabled) {
          transform: translateY(-2px);
        }
        
        .option-btn.disabled {
          text-decoration: line-through;
        }

        .combination-preview {
          border: 2px solid #c89d3d;
          border-radius: 8px;
          background: linear-gradient(135deg, #fff9e6 0%, #f0f8ff 100%);
        }

        .combination-badge {
          background: linear-gradient(135deg, #c89d3d 0%, #e6b800 100%);
          color: white;
          font-weight: 600;
        }
      `}</style>

      {/* Variant Selection */}
      {variants.map(variant => (
        <div key={variant.id} className="variant-group mb-4">
          <label className="form-label fw-bold d-flex align-items-center">
            {variant.name}
            {getSelectedOption(variant.id) && (
              <span className="text-muted ms-2" style={{ fontWeight: 'normal', fontSize: '0.9rem' }}>
                ({selectedVariants.find(s => s.variant_id === variant.id)?.option_name})
              </span>
            )}
          </label>
          {renderVariantOptions(variant)}
        </div>
      ))}

      {/* Combination Preview */}
      {console.log(currentCombination)}
      {allCombinationVariantsSelected() && currentCombination && (
        <div className="combination-preview p-3 mb-4">
          <div className="d-flex align-items-center mb-3">
            <span className="badge combination-badge me-2">
              <i className="fas fa-magic me-1"></i>
              Combination Selected
            </span>
            <span className="fw-bold text-capitalize">
              {currentCombination.key.replace(/-/g, ' ')}
            </span>
          </div>

          <div className="row align-items-center">
            {/* Combination Image Preview */}
            {currentCombination.data.image_path && (
              <div className="col-md-4">
                <div className="combination-image-preview">
                  <img
                    src={`${process.env.REACT_APP_UPLOAD_URI}/${currentCombination.data.image_path}`}
                    alt={`${currentCombination.key} combination`}
                    className="img-fluid rounded"
                    style={{ maxHeight: '120px', objectFit: 'cover' }}
                  />
                  {currentCombination.data.polygon_shape && (
                    <div className="mt-2">
                      <span className="badge bg-success">
                        <i className="fas fa-draw-polygon me-1"></i>
                        Customizable
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Combination Details */}
            <div className="col-md-8">
              <div className="combination-details">
                <h6 className="mb-2">Selected Combination:</h6>
                <ul className="list-unstyled mb-0">
                  {selectedVariants.map((selected, index) => (
                    <li key={index} className="d-flex justify-content-between">
                      <span>{selected.variant_name}:</span>
                      <span className="fw-bold">{selected.option_name}</span>
                    </li>
                  ))}
                </ul>
                {currentCombination.data.polygon_shape && (
                  <div className="mt-2">
                    <small className="text-success">
                      <i className="fas fa-info-circle me-1"></i>
                      This combination supports custom image overlay
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Price Breakdown */}
      {selectedVariants.length > 0 && (
        <div className="price-breakdown mt-4 p-3 bg-light rounded">
          <div className="d-flex justify-content-between mb-2">
            <span>Base Price:</span>
            <span className="fw-bold">£{parseFloat(basePrice).toFixed(2)}</span>
          </div>

          {selectedVariants.map((selected, index) => (
            parseFloat(selected.additional_price || 0) > 0 && (
              <div key={index} className="d-flex justify-content-between mb-2 text-muted">
                <span>{selected.variant_name} ({selected.option_name}):</span>
                <span>+£{parseFloat(selected.additional_price).toFixed(2)}</span>
              </div>
            )
          ))}

          {currentCombination && currentCombination.data.additional_price && (
            <div className="d-flex justify-content-between mb-2 text-info">
              <span>Combination Bonus:</span>
              <span>+£{parseFloat(currentCombination.data.additional_price).toFixed(2)}</span>
            </div>
          )}

          <hr />

          <div className="d-flex justify-content-between">
            <span className="fw-bold fs-5">Total Price:</span>
            <span className="fw-bold fs-5 text-primary">£{totalPrice.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Validation Message */}
      {!allVariantsSelected() && (
        <div className="alert alert-warning mt-3" role="alert">
          <small>
            <i className="fas fa-exclamation-triangle me-1"></i>
            Please select all options to see the final combination
          </small>
        </div>
      )}
    </div>
  );
};

export default CombinationVariantSelector;