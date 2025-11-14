# Polygon-Based Image Overlay System

This system allows customers to visualize custom images within defined polygon shapes over product variant images.

## Features

- **Polygon Visualization**: Overlay custom images within polygon boundaries
- **Interactive Controls**: Scale and position custom images within polygons
- **Real-time Preview**: See how custom images will look on products
- **Responsive Design**: Works on mobile and desktop
- **Drag & Drop Upload**: Easy image upload interface

## Components

### 1. PolygonOverlay
Core component that handles image clipping and rendering within polygon boundaries.

**Props:**
- `baseImageUrl`: URL of the base product image
- `customImageUrl`: URL of the custom image to overlay
- `polygonPoints`: JSON string or array of {x, y} coordinates
- `imageScale`: Scale factor for the custom image (default: 1)
- `imagePosition`: Position offset {x, y} for the custom image

### 2. PolygonPreviewModal
Modal component for previewing and adjusting custom images within polygon boundaries.

**Props:**
- `show`: Boolean to show/hide modal
- `onHide`: Callback when modal is closed
- `baseImageUrl`: URL of the base product image
- `customImageUrl`: URL of the custom image to overlay
- `polygonPoints`: JSON string or array of {x, y} coordinates
- `onSave`: Callback when settings are saved

## Data Structure

Variant options with polygon data should have this structure:

```javascript
{
  id: 123,
  name: "Large",
  image_path: "variant_image.jpg",
  polygon_shape: '[{"x":100,"y":50},{"x":200,"y":50},{"x":200,"y":150},{"x":100,"y":150}]'
}
```

## Usage

### 1. Basic Integration

```jsx
import PolygonPreviewModal from './components/PolygonPreviewModal';

const ProductDetail = () => {
  const [customImage, setCustomImage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  const polygonVariant = {
    id: 1,
    name: "Large",
    polygon_shape: '[{"x":100,"y":50},{"x":300,"y":50},{"x":300,"y":200},{"x":100,"y":200}]'
  };

  return (
    <>
      {/* Existing image upload UI */}
      <input type="file" onChange={handleImageUpload} />
      {customImage && (
        <button onClick={() => setShowModal(true)}>
          Preview
        </button>
      )}
      
      <PolygonPreviewModal
        show={showModal}
        onHide={() => setShowModal(false)}
        baseImageUrl="/path/to/product-image.jpg"
        customImageUrl={customImage}
        polygonPoints={polygonVariant.polygon_shape}
        onSave={(settings) => console.log(settings)}
      />
    </>
  );
};
```

### 2. Variant Selector Integration

The system automatically detects variants with polygon data and shows a "🎨 Customizable" badge.

### 3. Cart Integration

Custom images are included in cart data:

```javascript
await addToCart({
  id: product.id,
  name: product.name,
  price: totalPrice,
  image: product.image_path,
  quantity: count,
  selected_variants: selectedVariants,
  custom_image: customImage, // File object for processing
});
```

## Utility Functions

### polygonUtils.js

- `parsePolygonPoints(points)`: Parse polygon coordinates from JSON string
- `getPolygonBounds(points)`: Get bounding box of polygon
- `isPointInPolygon(point, polygon)`: Check if point is inside polygon
- `scalePolygon(points, scale)`: Scale polygon by factor
- `translatePolygon(points, offset)`: Translate polygon by offset
- `isValidPolygon(points)`: Validate polygon points

## Styling

Custom CSS classes are available in `polygon-customizer.css`:

- `.polygon-customizer`: Main container
- `.customizer-header`: Header section
- `.customizer-body`: Body section
- `.custom-image-uploader`: Upload area
- `.preview-toggle`: Preview toggle button
- `.controls`: Control panel
- `.polygon-overlay`: Canvas container

## Browser Support

- Modern browsers with Canvas API support
- File API for image upload
- CSS Grid for responsive layout

## Performance Considerations

- Images are processed on the client side using Canvas API
- Large images are automatically scaled for performance
- Polygon validation prevents rendering errors
- CSS transitions provide smooth interactions

## Future Enhancements

- Multiple polygon support per variant
- Advanced image editing tools (crop, rotate, filters)
- Server-side image processing
- 3D polygon visualization
- Batch upload for multiple images
- Image quality optimization
- Undo/redo functionality

## Troubleshooting

### Common Issues

1. **Polygon not showing**: Check if `polygon_shape` data is valid JSON
2. **Image not loading**: Verify image URLs and CORS settings
3. **Performance issues**: Reduce image size or polygon complexity
4. **Mobile issues**: Ensure touch events are properly handled

### Debug Mode

Enable debug logging by setting:
```javascript
localStorage.setItem('polygon-debug', 'true');
```

## API Integration

The system expects variant data from your backend API with this structure:

```json
{
  "variants": [
    {
      "id": 1,
      "name": "Size",
      "options": [
        {
          "id": 1,
          "name": "Large",
          "image_path": "variant-large.jpg",
          "polygon_shape": "[{\"x\":100,\"y\":50},{\"x\":200,\"y\":50},{\"x\":200,\"y\":150},{\"x\":100,\"y\":150}]",
          "additional_price": 0,
          "stock": 10
        }
      ]
    }
  ]
}
```

## Testing

Use the `PolygonDemo` component to test polygon functionality:

```jsx
import PolygonDemo from './components/PolygonDemo';

// Add to your routes for testing
<Route path="/polygon-demo" element={<PolygonDemo />} />
```