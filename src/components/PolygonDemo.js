import React, { useState } from 'react';
import PolygonPreviewModal from './PolygonPreviewModal';

const PolygonDemo = () => {
  const [customImage, setCustomImage] = useState(null);
  const [customImagePreview, setCustomImagePreview] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Sample variant with polygon data
  const sampleVariant = {
    id: 1,
    name: "Large",
    polygon_shape: '[{"x":100,"y":50},{"x":300,"y":50},{"x":300,"y":200},{"x":100,"y":200}]'
  };

  const sampleBaseImage = '/images/sample-product.jpg';

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCustomImage(file);
      setCustomImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          <h2 className="mb-4">Polygon Overlay Demo</h2>
          <p className="mb-4">
            Upload an image and click preview to see it within the polygon boundaries.
          </p>
          
          <div className="mb-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="form-control mb-3"
            />
            
            {customImagePreview && (
              <div>
                <img 
                  src={customImagePreview} 
                  alt="Preview" 
                  style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                  className="img-thumbnail me-3"
                />
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowModal(true)}
                >
                  Preview in Polygon
                </button>
              </div>
            )}
          </div>
          
          <div className="mt-4">
            <h5>Sample Polygon Data:</h5>
            <pre className="bg-light p-3 rounded">
              <code>{sampleVariant.polygon_shape}</code>
            </pre>
          </div>
        </div>
      </div>
      
      <PolygonPreviewModal
        show={showModal}
        onHide={() => setShowModal(false)}
        baseImageUrl={sampleBaseImage}
        customImageUrl={customImagePreview}
        polygonPoints={sampleVariant.polygon_shape}
        onSave={(settings) => console.log('Saved settings:', settings)}
      />
    </div>
  );
};

export default PolygonDemo;