import React from 'react';

const VariantSelector = ({
  variants,
  selectedVariants,
  onVariantChange,
  basePrice,
  onImageVariantSelect // New callback for image variant selection
}) => {

  // Calculate total additional price from selected variants
  const calculateAdditionalPrice = () => {
    let total = 0;
    selectedVariants.forEach(selected => {
      const variant = variants.find(v => v.id === selected.variant_id);
      if (variant) {
        const option = variant.options.find(opt => opt.id === selected.option_id);
        if (option) {
          total += parseFloat(option.additional_price || 0);
        }
      }
    });
    return total;
  };

  // Get selected option for a variant
  const getSelectedOption = (variantId) => {
    const selected = selectedVariants.find(s => s.variant_id === variantId);
    return selected ? selected.option_id : null;
  };

  // Get stock for selected option
  const getOptionStock = (variant, optionId) => {
    const option = variant.options.find(opt => opt.id === optionId);
    return option ? option.stock : 0;
  };

  // Handle variant option selection
  const handleOptionSelect = (variant, option) => {
    if (!option.is_active || option.stock <= 0) {
      return; // Don't allow selection of inactive or out-of-stock options
    }

    const variantSelection = {
      variant_id: variant.id,
      variant_name: variant.name,
      option_id: option.id,
      option_name: option.name,
      additional_price: parseFloat(option.additional_price || 0),
      image_path: option.image_path // Include image path in selection
    };

    onVariantChange(variantSelection);

    // Call image variant callback if option has an image
    if (option.image_path && onImageVariantSelect) {
      onImageVariantSelect(variantSelection);
    }
  };

  // Check if all variants are selected
  const allVariantsSelected = variants.length === selectedVariants.length;

  // Check if variant has any options with images
  const variantHasImages = (variant) => {
    return variant.options.some(option => option.image_path);
  };

  // Check if variant has polygon customization
  const variantHasPolygon = (variant) => {
    return variant.options.some(option => option.polygon_shape && option.polygon_shape.trim() !== '');
  };

  // Render variant options based on variant name and image availability
  const renderVariantOptions = (variant) => {
    const variantNameLower = variant.name.toLowerCase();
    const selectedOptionId = getSelectedOption(variant.id);
    const hasImages = variantHasImages(variant);

    // Image-based selection (when variant has images)
    if (hasImages) {
      return (
        <div className="image-options d-flex gap-3 flex-wrap">
          {variant.options.map(option => {
            const isSelected = selectedOptionId === option.id;
            const isAvailable = option.is_active && option.stock > 0;
            const hasImage = option.image_path;

            return (
              <button
                key={option.id}
                type="button"
                className={`image-option-btn ${isSelected ? 'selected' : ''} ${!isAvailable ? 'disabled' : ''}`}
                onClick={() => handleOptionSelect(variant, option)}
                disabled={!isAvailable}
                title={`${option.name} ${parseFloat(option.additional_price || 0) > 0 ? `(+£${parseFloat(option.additional_price).toFixed(2)})` : 'no additonal price'} - ${option.stock} in stock`}
              >
                <div className="image-option-content">
                  {hasImage ? (
                    <img
                      src={`${process.env.REACT_APP_UPLOAD_URI}/${option.image_path}`}
                      alt={option.name}
                      className="option-image"
                    />
                  ) : (
                    <div className="option-text-placeholder">
                      {option.name}
                    </div>
                  )}
                  <div className="option-info">
                    <span className="option-name">{option.name}</span>
                    {parseFloat(option.additional_price || 0) > 0 ? (
                      <span className="option-price">+£{parseFloat(option.additional_price).toFixed(2)}</span>
                    ) : (
                      <span className="option-price">+0</span>
                    )}
                    {/* {isSelected && hasImage && (
                      <span className="selected-indicator">
                        <i className="fas fa-check-circle" style={{ color: '#c89d3d', fontSize: '12px' }}></i>
                      </span>
                    )} */}
                  </div>
                  {!isAvailable && (
                    <div className="out-of-stock-overlay">
                      <span>Out of Stock</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      );
    }

    // Color swatches (when no images but color variant)
    if (variantNameLower.includes('color') || variantNameLower.includes('colour')) {
      return (
        <div className="color-options d-flex gap-2 flex-wrap">
          {variant.options.map(option => {
            const isSelected = selectedOptionId === option.id;
            const isAvailable = option.is_active && option.stock > 0;
            const colorClass = option.name.toLowerCase().replace(/\s+/g, '-');

            return (
              <button
                key={option.id}
                type="button"
                className={`color-swatch ${isSelected ? 'selected' : ''} ${!isAvailable ? 'disabled' : ''}`}
                onClick={() => handleOptionSelect(variant, option)}
                disabled={!isAvailable}
                title={`${option.name} ${parseFloat(option.additional_price || 0) > 0 ? `(+£${parseFloat(option.additional_price).toFixed(2)})` : ''} - ${option.stock} in stock`}
              >
                {!isAvailable && (
                  <span className="cross-mark">✕</span>
                )}
              </button>
            );
          })}
        </div>
      );
    }

    // Size buttons
    if (variantNameLower.includes('size')) {
      return (
        <div className="size-options d-flex gap-2 flex-wrap">
          {variant.options.map(option => {
            const isSelected = selectedOptionId === option.id;
            const isAvailable = option.is_active && option.stock > 0;

            return (
              <button
                key={option.id}
                type="button"
                className={`btn size-btn ${isSelected ? 'btn-dark' : 'btn-outline-secondary'} ${!isAvailable ? 'disabled' : ''}`}
                onClick={() => handleOptionSelect(variant, option)}
                disabled={!isAvailable}
                title={`${option.name} ${parseFloat(option.additional_price || 0) > 0 ? `(+£${parseFloat(option.additional_price).toFixed(2)})` : ''} - ${option.stock} in stock`}
              >
                {option.name}
              </button>
            );
          })}
        </div>
      );
    }

    // Default: Dropdown for other variants
    return (
      <select
        className="form-select"
        value={selectedOptionId || ''}
        onChange={(e) => {
          const optionId = parseInt(e.target.value);
          const option = variant.options.find(opt => opt.id === optionId);
          if (option) {
            handleOptionSelect(variant, option);
          }
        }}
      >
        <option value="">Select {variant.name}</option>
        {variant.options.map(option => {
          const isAvailable = option.is_active && option.stock > 0;
          return (
            <option
              key={option.id}
              value={option.id}
              disabled={!isAvailable}
            >
              {option.name}
              {parseFloat(option.additional_price || 0) > 0 ? ` (+£${parseFloat(option.additional_price).toFixed(2)})` : ''}
              {!isAvailable ? ' - Out of Stock' : ` - ${option.stock} available`}
            </option>
          );
        })}
      </select>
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
      'grey': '#808080',
      'navy': '#000080',
      'teal': '#008080',
      'maroon': '#800000',
      'olive': '#808000',
      'lime': '#00FF00',
      'aqua': '#00FFFF',
      'silver': '#C0C0C0',
      'gold': '#FFD700'
    };

    const normalizedName = colorName.toLowerCase().trim();
    return colorMap[normalizedName] || '#CCCCCC';
  };

  if (!variants || variants.length === 0) {
    return null;
  }

  const additionalPrice = calculateAdditionalPrice();
  const totalPrice = parseFloat(basePrice) + additionalPrice;

  return (
    <div className="variant-selector mb-4">
      <style jsx>{`
        .image-options {
          margin-top: 10px;
        }
        
        .image-option-btn {
          border: 2px solid #ddd;
          border-radius: 8px;
          padding: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          min-width: 100px;
        }
        
        .image-option-btn:hover:not(.disabled) {
          border-color: #999;
          transform: translateY(-2px);
        }
        
        .image-option-btn.selected {
          border-color: #c89d3d;
          background: #e3f2fd;
          box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
        }
        
        .image-option-btn.disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
        
        .image-option-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        
        .option-image {
          width: 80px;
          height: 80px;
          object-fit: cover;
          border-radius: 6px;
        }
        
        .option-text-placeholder {
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border: 1px solid #dee2e6;
          border-radius: 6px;
          font-size: 12px;
          text-align: center;
          padding: 5px;
        }
        
        .option-info {
          text-align: center;
        }
        
        .option-name {
          display: block;
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 2px;
        }
        
        .option-price {
          display: block;
          font-size: 11px;
          color: #28a745;
          font-weight: 500;
        }
        
        .selected-indicator {
          display: block;
          margin-top: 2px;
        }
        
        .out-of-stock-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 500;
        }

        .color-swatch {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid #ddd;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }
        
        .color-swatch:hover:not(.disabled) {
          transform: scale(1.1);
        }
        
        .color-swatch.selected {
          border: 3px solid #000;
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

        .size-btn {
          min-width: 60px;
          position: relative;
          transition: all 0.2s;
        }
        
        .size-btn:hover:not(.disabled) {
          transform: translateY(-2px);
        }
        
        .size-btn.disabled {
          text-decoration: line-through;
        }

        .price-breakdown {
          border-left: 4px solid #c89d3d;
        }
      `}</style>

      {variants.map(variant => (
        <div key={variant.id} className="variant-group mb-4">
          <label className="form-label fw-bold d-flex align-items-center">
            {variant.name}
            {getSelectedOption(variant.id) && (
              <span className="text-muted ms-2" style={{ fontWeight: 'normal', fontSize: '0.9rem' }}>
                ({selectedVariants.find(s => s.variant_id === variant.id)?.option_name})
              </span>
            )}
            {variantHasImages(variant) && (
              <span className="badge bg-info ms-2" style={{ fontSize: '0.7rem' }}>
                Visual Selection
              </span>
            )}
            {variantHasPolygon(variant) && (
              <span className="badge bg-warning ms-2" style={{ fontSize: '0.7rem' }}>
                🎨 Customizable
              </span>
            )}
          </label>
          {renderVariantOptions(variant)}
        </div>
      ))}

      {/* Price breakdown */}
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

          <hr />

          <div className="d-flex justify-content-between">
            <span className="fw-bold fs-5">Total Price:</span>
            <span className="fw-bold fs-5 text-primary">£{totalPrice.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Validation message */}
      {!allVariantsSelected && (
        <div className="alert alert-warning mt-3" role="alert">
          <small>Please select all options before adding to cart</small>
        </div>
      )}
    </div>
  );
};

export default VariantSelector;