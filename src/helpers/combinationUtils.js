/**
 * Utility functions for handling product variant combinations
 */

/**
 * Generate combination key from selected variants
 * @param {Array} selectedVariants - Array of selected variant objects
 * @returns {string} - Combination key (e.g., "black-vertical")
 */
export const generateCombinationKey = (selectedVariants) => {
  if (!selectedVariants || selectedVariants.length === 0) return null;
  
  // Sort by variant_id to ensure consistent key generation
  const sortedSelections = [...selectedVariants].sort((a, b) => a.variant_id - b.variant_id);
  return sortedSelections
    .map(s => s.option_name.toLowerCase().replace(/\s+/g, '-'))
    .join('-');
};

/**
 * Find combination data from product variants
 * @param {Array} variants - Product variants array
 * @param {string} combinationKey - Combination key to search for
 * @returns {Object|null} - Combination data or null if not found
 */
export const findCombinationData = (variants, combinationKey) => {
  if (!variants || !combinationKey) return null;

  for (const variant of variants) {
    if (variant.options) {
      for (const option of variant.options) {
        if (option.combinations && option.combinations[combinationKey]) {
          return {
            key: combinationKey,
            data: option.combinations[combinationKey],
            baseOption: option,
            variant: variant
          };
        }
      }
    }
  }
  return null;
};

/**
 * Get all available combinations from product variants
 * @param {Array} variants - Product variants array
 * @returns {Array} - Array of all available combinations
 */
export const getAllCombinations = (variants) => {
  const combinations = [];
  const seenKeys = new Set();

  if (!variants) return combinations;

  for (const variant of variants) {
    if (variant.options) {
      for (const option of variant.options) {
        if (option.combinations) {
          Object.keys(option.combinations).forEach(key => {
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              combinations.push({
                key,
                data: option.combinations[key],
                baseOption: option,
                variant: variant
              });
            }
          });
        }
      }
    }
  }

  return combinations;
};

/**
 * Check if a product has combination-based variants
 * @param {Array} variants - Product variants array
 * @returns {boolean} - True if product has combinations
 */
export const hasCombinations = (variants) => {
  if (!variants) return false;

  // Check if there are at least 2 variants enabled for combinations
  const enabledVariants = variants.filter(variant => variant.enableCombinations !== false);
  if (enabledVariants.length < 2) return false;

  // Check if any variant has combination data
  return variants.some(variant => 
    variant.options && variant.options.some(option => 
      option.combinations && Object.keys(option.combinations).length > 0
    )
  );
};

/**
 * Validate combination data structure
 * @param {Object} combinationData - Combination data to validate
 * @returns {boolean} - True if valid
 */
export const isValidCombination = (combinationData) => {
  if (!combinationData || typeof combinationData !== 'object') return false;
  
  // Must have at least image_path or polygon_shape
  return !!(combinationData.image_path || combinationData.polygon_shape);
};

/**
 * Get combination image URL
 * @param {Object} combinationData - Combination data
 * @param {string} uploadUri - Base upload URI
 * @returns {string|null} - Full image URL or null
 */
export const getCombinationImageUrl = (combinationData, uploadUri) => {
  if (!combinationData?.image_path || !uploadUri) return null;
  return `${uploadUri}/${combinationData.image_path}`;
};

/**
 * Calculate total price including combination pricing
 * @param {number} basePrice - Base product price
 * @param {Array} selectedVariants - Selected variants with prices
 * @param {Object} combinationData - Combination data with additional pricing
 * @returns {number} - Total calculated price
 */
export const calculateCombinationPrice = (basePrice, selectedVariants, combinationData) => {
  let total = parseFloat(basePrice || 0);
  
  // Add individual variant prices
  if (selectedVariants) {
    selectedVariants.forEach(selected => {
      total += parseFloat(selected.additional_price || 0);
    });
  }

  // Add combination-specific pricing
  if (combinationData?.additional_price) {
    total += parseFloat(combinationData.additional_price);
  }

  return total;
};

/**
 * Generate combination matrix for admin/debugging
 * @param {Array} variants - Product variants array
 * @returns {Array} - Matrix of all possible combinations
 */
export const generateCombinationMatrix = (variants) => {
  if (!variants || variants.length === 0) return [];

  // Get all options for each variant
  const variantOptions = variants.map(variant => ({
    variant_id: variant.id,
    variant_name: variant.name,
    options: variant.options || []
  }));

  // Generate all possible combinations
  const combinations = [];
  
  function generateCombos(currentCombo, remainingVariants) {
    if (remainingVariants.length === 0) {
      const key = generateCombinationKey(currentCombo);
      combinations.push({
        key,
        selections: [...currentCombo]
      });
      return;
    }

    const [currentVariant, ...restVariants] = remainingVariants;
    
    currentVariant.options.forEach(option => {
      const selection = {
        variant_id: currentVariant.variant_id,
        variant_name: currentVariant.variant_name,
        option_id: option.id,
        option_name: option.name,
        additional_price: option.additional_price || 0
      };
      
      generateCombos([...currentCombo, selection], restVariants);
    });
  }

  generateCombos([], variantOptions);
  return combinations;
};

/**
 * Example combination data structure for reference
 */
export const EXAMPLE_COMBINATION_DATA = {
  // This would be stored in the database as JSON in a variant option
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
    },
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
};