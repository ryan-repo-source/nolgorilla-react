import React, { createContext, useContext, useEffect, useState } from 'react';

// Create context
const CartContext = createContext();

// Custom hook to use the cart context
export const useCart = () => useContext(CartContext);

// Image cache with size limits and cleanup
class ImageCache {
  constructor(maxSize = 5 * 1024 * 1024) { // 5MB default limit
    this.cache = new Map();
    this.maxSize = maxSize;
    this.currentSize = 0;
  }

  set(key, base64String) {
    const size = this.getBase64Size(base64String);
    
    // Check if adding this would exceed max size
    if (this.currentSize + size > this.maxSize) {
      this.cleanup(); // Remove oldest items
    }

    this.cache.set(key, {
      data: base64String,
      timestamp: Date.now(),
      size: size
    });
    this.currentSize += size;
  }

  get(key) {
    const item = this.cache.get(key);
    if (item) {
      // Update timestamp for LRU
      item.timestamp = Date.now();
      return item.data;
    }
    return null;
  }

  delete(key) {
    const item = this.cache.get(key);
    if (item) {
      this.currentSize -= item.size;
      this.cache.delete(key);
    }
  }

  cleanup() {
    // Convert to array and sort by timestamp (oldest first)
    const entries = Array.from(this.cache.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp);

    // Remove oldest items until we're under 80% of max size
    const targetSize = this.maxSize * 0.8;
    while (this.currentSize > targetSize && entries.length > 0) {
      const [key, item] = entries.shift();
      this.currentSize -= item.size;
      this.cache.delete(key);
    }
  }

  getBase64Size(base64String) {
    // Approximate base64 size calculation
    if (!base64String) return 0;
    return base64String.length * 0.75; // Base64 is ~33% larger than binary
  }

  clear() {
    this.cache.clear();
    this.currentSize = 0;
  }
}

// CartProvider component
export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Use in-memory cache instead of sessionStorage
  const [imageCache] = useState(() => new ImageCache(3 * 1024 * 1024)); // 3MB limit

  // Save cart to localStorage (without image data)
  useEffect(() => {
    const cartForStorage = cartItems.map(item => ({
      ...item,
      custom_image_base64: undefined,
      custom_image_preview: undefined,
      composite_image_base64: undefined,
      composite_image_preview: undefined,
      has_custom_image: !!item.custom_image_key,
      has_composite_image: !!item.composite_image_key
    }));

    try {
      localStorage.setItem('cart', JSON.stringify(cartForStorage));
    } catch (error) {
      console.warn('Failed to save cart to localStorage:', error);
      // Continue without saving - cart will persist in memory
    }
  }, [cartItems]);

  // Helper function to generate unique cart key
  const getCartItemKey = (product, customImageKey = '') => {
    if (!product.selected_variants || product.selected_variants.length === 0) {
      return `product-${product.id}-${customImageKey}`;
    }
    const variantKey = product.selected_variants
      .map(v => `${v.variant_id}-${v.option_id}`)
      .sort()
      .join('_');
    return `product-${product.id}_${variantKey}_${customImageKey}`;
  };

  // Helper function to check if two variant selections are the same
  const areSameVariants = (variants1, variants2) => {
    if (!variants1 && !variants2) return true;
    if (!variants1 || !variants2) return false;
    if (variants1.length !== variants2.length) return false;

    const sorted1 = [...variants1].sort((a, b) => a.variant_id - b.variant_id);
    const sorted2 = [...variants2].sort((a, b) => a.variant_id - b.variant_id);

    return sorted1.every((v1, index) => {
      const v2 = sorted2[index];
      return v1.variant_id === v2.variant_id && v1.option_id === v2.option_id;
    });
  };

  // Create a very small image preview (thumbnail)
  const createImageThumbnail = (file, maxWidth = 100, maxHeight = 100) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;

          // Calculate new dimensions
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Get highly compressed base64
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.5); // 50% quality
          resolve(compressedBase64);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  // Helper function to convert File to base64
  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  // Helper function to compare custom images
  const areSameCustomImages = (img1, img2) => {
    if (!img1 && !img2) return true;
    if (!img1 || !img2) return false;
    return img1 === img2;
  };

  // Add a product to the cart
  const addToCart = async (product) => {
    console.log('🛒 Adding to cart:', {
      hasCustomImage: !!product.custom_image,
      customImageType: product.custom_image?.constructor?.name,
      hasCompositeImage: !!product.composite_image,
      compositeImageType: product.composite_image?.constructor?.name
    });

    let customImageThumbnail = null;
    let customImageKey = null;
    let compositeImageThumbnail = null;
    let compositeImageKey = null;

    // Handle original custom image
    if (product.custom_image) {
      try {
        console.log('📸 Processing custom image...');
        // Create a very small thumbnail for display and comparison
        customImageThumbnail = await createImageThumbnail(product.custom_image, 80, 80);

        // Store full base64 in memory cache with a unique key
        const fullBase64 = await convertFileToBase64(product.custom_image);
        customImageKey = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        imageCache.set(customImageKey, fullBase64);
        console.log('✅ Custom image stored:', customImageKey, 'Size:', fullBase64.length);

      } catch (error) {
        console.error('❌ Error processing custom image:', error);
        // Continue without the image
        customImageThumbnail = null;
        customImageKey = null;
      }
    } else {
      console.log('⚠️ No custom image provided');
    }

    // Handle composite image (edited with polygon overlay)
    if (product.composite_image) {
      try {
        console.log('🎨 Processing composite image...');
        // Create thumbnail for composite image
        compositeImageThumbnail = await createImageThumbnail(product.composite_image, 80, 80);

        // Store full base64 in memory cache with a unique key
        const fullBase64 = await convertFileToBase64(product.composite_image);
        compositeImageKey = `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        imageCache.set(compositeImageKey, fullBase64);
        console.log('✅ Composite image stored:', compositeImageKey, 'Size:', fullBase64.length);

      } catch (error) {
        console.error('❌ Error processing composite image:', error);
        // Continue without the composite image
        compositeImageThumbnail = null;
        compositeImageKey = null;
      }
    } else {
      console.log('⚠️ No composite image provided');
    }

    setCartItems((prevItems) => {
      // Find existing item with same product ID, variant selection, and custom image
      const existingItem = prevItems.find(item =>
        item.id === product.id &&
        areSameVariants(item.selected_variants, product.selected_variants) &&
        areSameCustomImages(item.custom_image_thumbnail, customImageThumbnail)
      );

      if (existingItem) {
        // Update quantity of existing item
        return prevItems.map(item =>
          item.id === product.id &&
            areSameVariants(item.selected_variants, product.selected_variants) &&
            areSameCustomImages(item.custom_image_thumbnail, customImageThumbnail)
            ? {
                ...item,
                quantity: item.quantity + product.quantity,
                custom_image_key: customImageKey || item.custom_image_key,
                custom_image_thumbnail: customImageThumbnail || item.custom_image_thumbnail,
                composite_image_key: compositeImageKey || item.composite_image_key,
                composite_image_thumbnail: compositeImageThumbnail || item.composite_image_thumbnail
              }
            : item
        );
      } else {
        // Add new item with unique cart key
        const cartKey = getCartItemKey(product, customImageThumbnail?.substring(0, 10) || '');
        return [...prevItems, {
          ...product,
          cartKey,
          custom_image_key: customImageKey, // Store reference key to memory cache
          custom_image_thumbnail: customImageThumbnail, // Store tiny thumbnail for display
          custom_image_name: product.custom_image ? product.custom_image.name : null,
          composite_image_key: compositeImageKey, // Store reference key for composite image
          composite_image_thumbnail: compositeImageThumbnail, // Store composite thumbnail
          composite_image_name: product.composite_image ? product.composite_image.name : null
        }];
      }
    });
  };

  // Get image URL for display
  const getImageUrl = (item) => {
    // Prefer composite image (edited with polygon overlay) if available
    if (item.composite_image_thumbnail) {
      return item.composite_image_thumbnail;
    }

    // Fall back to custom image thumbnail
    if (item.custom_image_thumbnail) {
      return item.custom_image_thumbnail;
    }

    // Fall back to product image
    return `${process.env.REACT_APP_UPLOAD_URI}/${item.image}`;
  };

  // Get full image for order submission (from memory cache)
  const getFullImageForOrder = (item) => {
    if (item.custom_image_key) {
      return imageCache.get(item.custom_image_key);
    }
    return null;
  };

  // Remove a product from the cart
  const removeFromCart = (cartKey) => {
    setCartItems(prevItems => {
      const itemToRemove = prevItems.find(item => item.cartKey === cartKey);

      // Clean up image cache if this item had images
      if (itemToRemove?.custom_image_key) {
        imageCache.delete(itemToRemove.custom_image_key);
      }
      if (itemToRemove?.composite_image_key) {
        imageCache.delete(itemToRemove.composite_image_key);
      }

      return prevItems.filter(item => item.cartKey !== cartKey);
    });
  };

  // Update the quantity of a product in the cart
  const updateQuantity = (cartKey, quantity) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.cartKey === cartKey ? { ...item, quantity } : item
      )
    );
  };

  // Clear the cart and image cache
  const clearCart = () => {
    setCartItems([]);
    imageCache.clear();
  };

  // Get cart items with resolved images for order submission
  const getCartItemsForOrder = () => {
    console.log('📦 Getting cart items for order...');
    return cartItems.map((item, index) => {
      const customImageBase64 = item.custom_image_key ? imageCache.get(item.custom_image_key) : null;
      const compositeImageBase64 = item.composite_image_key ? imageCache.get(item.composite_image_key) : null;

      console.log(`Item ${index + 1}:`, {
        hasCustomKey: !!item.custom_image_key,
        customKey: item.custom_image_key,
        hasCustomBase64: !!customImageBase64,
        customBase64Length: customImageBase64?.length || 0,
        hasCompositeKey: !!item.composite_image_key,
        compositeKey: item.composite_image_key,
        hasCompositeBase64: !!compositeImageBase64,
        compositeBase64Length: compositeImageBase64?.length || 0
      });

      return {
        ...item,
        custom_image_base64: customImageBase64,
        composite_image_base64: compositeImageBase64,
        // Remove internal fields
        custom_image_key: undefined,
        custom_image_thumbnail: undefined,
        composite_image_key: undefined,
        composite_image_thumbnail: undefined,
        cartKey: undefined
      };
    });
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getImageUrl,
        getCartItemsForOrder
      }}
    >
      {children}
    </CartContext.Provider>
  );
};