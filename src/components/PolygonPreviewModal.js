import React, { useRef, useEffect, useState } from 'react';
import { parsePolygonPoints, getPolygonBounds } from '../helpers/polygonUtils';

const PolygonPreviewModal = ({
  show,
  onHide,
  baseImageUrl,
  customImageUrl,
  polygonPoints,
  initialSettings = { scale: 1, position: { x: 0, y: 0 } },
  onSave
}) => {
  const canvasRef = useRef(null);
  const [baseImage, setBaseImage] = useState(null);
  const [customImage, setCustomImage] = useState(null);
  const [imageScale, setImageScale] = useState(initialSettings.scale);
  const [imagePosition, setImagePosition] = useState(initialSettings.position);
  const [imageOpacity, setImageOpacity] = useState(0.5);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!baseImageUrl) return;

    // Fetch image as blob to bypass CORS restrictions
    const loadImageAsBlob = async () => {
      try {
        const response = await fetch(baseImageUrl);
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const img = new Image();
        img.onload = () => {
          setBaseImage(img);
          // Clean up object URL after image loads
          URL.revokeObjectURL(objectUrl);
        };
        img.onerror = () => {
          console.error('Failed to load base image:', baseImageUrl);
          URL.revokeObjectURL(objectUrl);
        };
        img.src = objectUrl;
      } catch (error) {
        console.error('Failed to fetch base image:', error);
      }
    };

    loadImageAsBlob();
  }, [baseImageUrl]);

  useEffect(() => {
    if (!customImageUrl) {
      setCustomImage(null);
      return;
    }
    // Custom image is already a blob URL from file upload, no CORS issue
    const img = new Image();
    img.onload = () => setCustomImage(img);
    img.onerror = () => console.error('Failed to load custom image');
    img.src = customImageUrl;
  }, [customImageUrl]);

  useEffect(() => {
    if (show) {
      // When modal opens, initialize with saved settings
      setImageScale(initialSettings.scale || 1);
      setImagePosition(initialSettings.position || { x: 0, y: 0 });
    }
  }, [show, initialSettings]);

  useEffect(() => {
    if (show) {
      drawCanvas(false); // Preview mode with adjustable opacity
    }
  }, [show, baseImage, customImage, imageScale, imagePosition, imageOpacity, polygonPoints]);

  const drawCanvas = (forSaving = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let points = parsePolygonPoints(polygonPoints);

    if (baseImage) {
      // Match PolygonDrawer's canvas sizing logic
      const maxWidth = 600;
      const maxHeight = 400;
      let width = baseImage.width;
      let height = baseImage.height;

      // Scale down to fit within max dimensions while maintaining aspect ratio
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      // Set canvas to scaled dimensions (same as PolygonDrawer)
      canvas.width = width;
      canvas.height = height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(baseImage, 0, 0, width, height);

      // If no polygon points, create a test rectangle in center
      if (points.length === 0) {
        const centerX = width / 2;
        const centerY = height / 2;
        const size = Math.min(width, height) * 0.3;
        points = [
          { x: centerX - size/2, y: centerY - size/2 },
          { x: centerX + size/2, y: centerY - size/2 },
          { x: centerX + size/2, y: centerY + size/2 },
          { x: centerX - size/2, y: centerY + size/2 }
        ];
      }

      if (points.length > 0) {
        // Draw custom image within polygon
        if (customImage) {
          ctx.save();
          ctx.beginPath();
          points.forEach((point, index) => {
            if (index === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
          });
          ctx.closePath();
          ctx.clip();

          const bounds = getPolygonBounds(points);
          const customWidth = customImage.width * imageScale;
          const customHeight = customImage.height * imageScale;

          // Center the custom image in the polygon with user adjustments
          const customX = bounds.x + imagePosition.x + (bounds.width - customWidth) / 2;
          const customY = bounds.y + imagePosition.y + (bounds.height - customHeight) / 2;

          // Set opacity: adjustable for preview, same for saving
          ctx.globalAlpha = forSaving ? imageOpacity : imageOpacity;
          ctx.drawImage(customImage, customX, customY, customWidth, customHeight);
          ctx.restore();
        }
      }
    } else {
      // Loading state
      canvas.width = 500;
      canvas.height = 400;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#666';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Loading image...', canvas.width / 2, canvas.height / 2);
    }
  };

  // Helper to convert screen coordinates to canvas coordinates
  const getCanvasCoordinates = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    // Calculate scale factor between canvas internal size and displayed size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    // Convert screen coordinates to canvas coordinates
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    return { x, y };
  };

  const handleMouseDown = (e) => {
    if (!customImage) return;
    const canvasCoords = getCanvasCoordinates(e.clientX, e.clientY);
    setIsDragging(true);
    setDragStart({
      x: canvasCoords.x - imagePosition.x,
      y: canvasCoords.y - imagePosition.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !customImage) return;

    const canvasCoords = getCanvasCoordinates(e.clientX, e.clientY);
    const newX = canvasCoords.x - dragStart.x;
    const newY = canvasCoords.y - dragStart.y;
    setImagePosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !customImage) {
      onSave({ scale: imageScale, position: imagePosition, compositeImage: null });
      onHide();
      return;
    }

    try {
      // Create a temporary canvas for the final composite at 100% opacity
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');

      // Copy dimensions from original canvas
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;

      // Parse polygon points
      let points = parsePolygonPoints(polygonPoints);

      // Calculate canvas sizing (same as drawCanvas)
      const maxWidth = 600;
      const maxHeight = 400;
      let width = baseImage.width;
      let height = baseImage.height;

      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      // Draw base image
      tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.drawImage(baseImage, 0, 0, width, height);

      // Create default polygon if needed
      if (points.length === 0) {
        const centerX = width / 2;
        const centerY = height / 2;
        const size = Math.min(width, height) * 0.3;
        points = [
          { x: centerX - size/2, y: centerY - size/2 },
          { x: centerX + size/2, y: centerY - size/2 },
          { x: centerX + size/2, y: centerY + size/2 },
          { x: centerX - size/2, y: centerY + size/2 }
        ];
      }

      // Draw custom image at 100% opacity
      if (points.length > 0 && customImage) {
        tempCtx.save();
        tempCtx.beginPath();
        points.forEach((point, index) => {
          if (index === 0) tempCtx.moveTo(point.x, point.y);
          else tempCtx.lineTo(point.x, point.y);
        });
        tempCtx.closePath();
        tempCtx.clip();

        const bounds = getPolygonBounds(points);
        const customWidth = customImage.width * imageScale;
        const customHeight = customImage.height * imageScale;
        const customX = bounds.x + imagePosition.x + (bounds.width - customWidth) / 2;
        const customY = bounds.y + imagePosition.y + (bounds.height - customHeight) / 2;

        // Draw at user-defined opacity
        tempCtx.globalAlpha = imageOpacity;
        tempCtx.drawImage(customImage, customX, customY, customWidth, customHeight);
        tempCtx.restore();
      }

      // Convert temporary canvas to blob
      tempCanvas.toBlob((blob) => {
        if (blob) {
          const compositeFile = new File([blob], 'composite-image.png', { type: 'image/png' });
          console.log('Composite image created:', compositeFile.size, 'bytes');
          onSave({
            scale: imageScale,
            position: imagePosition,
            compositeImage: compositeFile
          });
        } else {
          console.error('Failed to create blob from canvas');
          onSave({ scale: imageScale, position: imagePosition, compositeImage: null });
        }
        onHide();
      }, 'image/png', 0.95);

    } catch (error) {
      console.error('Error generating composite image:', error);
      onSave({ scale: imageScale, position: imagePosition, compositeImage: null });
      onHide();
    }
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
      <div className="modal-dialog modal-lg" style={{ maxWidth: '750px' }}>
        <div className="modal-content" style={{
          borderRadius: '8px',
          border: 'none',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          {/* Header */}
          <div className="modal-header" style={{
            borderBottom: '1px solid #e9ecef',
            padding: '16px 24px',
            background: '#000',
            borderRadius: '8px 8px 0 0'
          }}>
            <div>
              <h5 className="modal-title mb-0" style={{
                fontSize: '1.2rem',
                fontWeight: '700',
                color: '#fff',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                <i className="fas fa-image me-2" style={{ color: '#c89d3d' }}></i>
                Image Preview
              </h5>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onHide}
              style={{ opacity: 0.8 }}
            ></button>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ padding: '20px' }}>
            {/* Instructions */}
            <div className="alert" style={{
              background: '#f8f9fa',
              border: '1px solid #e9ecef',
              borderLeft: '3px solid #c89d3d',
              borderRadius: '6px',
              padding: '10px 14px',
              marginBottom: '16px'
            }}>
              <div className="d-flex align-items-center">
                <i className="fas fa-info-circle me-2" style={{
                  color: '#c89d3d',
                  fontSize: '1rem'
                }}></i>
                <small style={{
                  fontSize: '0.8rem',
                  color: '#495057',
                  lineHeight: '1.5'
                }}>
                  <strong style={{ color: '#1a1a1a' }}>Drag</strong> to reposition • <strong style={{ color: '#1a1a1a' }}>Use sliders</strong> to adjust size and position
                </small>
              </div>
            </div>

            {/* Canvas Preview */}
            <div className="text-center mb-3">
              <div style={{
                display: 'inline-block',
                padding: '6px',
                background: '#fff',
                borderRadius: '6px',
                border: '1px solid #e9ecef',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
              }}>
                <canvas
                  ref={canvasRef}
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    borderRadius: '4px',
                    cursor: customImage ? (isDragging ? 'grabbing' : 'grab') : 'default',
                    backgroundColor: '#fff'
                  }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                />
              </div>
              {customImage && (
                <p className="mb-0 mt-2" style={{
                  fontSize: '0.75rem',
                  color: '#6c757d',
                  fontWeight: '500'
                }}>
                  <i className="fas fa-hand-pointer me-1" style={{ color: '#c89d3d' }}></i>
                  Click and drag to move
                </p>
              )}
            </div>

            {/* Controls */}
            <div className="controls" style={{
              background: '#f8f9fa',
              borderRadius: '6px',
              padding: '16px',
              border: '1px solid #e9ecef'
            }}>
              <h6 className="mb-2" style={{
                fontSize: '0.8rem',
                fontWeight: '700',
                color: '#1a1a1a',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <i className="fas fa-sliders-h me-2" style={{ color: '#c89d3d' }}></i>
                Adjustment Controls
              </h6>

              {/* Size Control */}
              <div className="mb-3 pb-2" style={{ borderBottom: '1px solid #e9ecef' }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label mb-0" style={{
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    color: '#495057',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    <i className="fas fa-search-plus me-1" style={{ color: '#c89d3d', fontSize: '0.7rem' }}></i>
                    Size
                  </label>
                  <span style={{
                    background: '#c89d3d',
                    color: '#fff',
                    padding: '3px 10px',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {Math.round(imageScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  className="form-range"
                  min="0.01"
                  max="3"
                  step="0.01"
                  value={imageScale}
                  onChange={(e) => setImageScale(parseFloat(e.target.value))}
                  style={{
                    cursor: 'pointer',
                    height: '4px'
                  }}
                />
              </div>

              {/* Opacity Control */}
              <div className="mb-3 pb-2" style={{ borderBottom: '1px solid #e9ecef' }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label mb-0" style={{
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    color: '#495057',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    <i className="fas fa-adjust me-1" style={{ color: '#c89d3d', fontSize: '0.7rem' }}></i>
                    Opacity
                  </label>
                  <span style={{
                    background: '#c89d3d',
                    color: '#fff',
                    padding: '3px 10px',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {Math.round(imageOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  className="form-range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={imageOpacity}
                  onChange={(e) => setImageOpacity(parseFloat(e.target.value))}
                  style={{
                    cursor: 'pointer',
                    height: '4px'
                  }}
                />
              </div>

              {/* Position Controls */}
              <div className="row g-2">
                <div className="col-md-6">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label mb-0" style={{
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      color: '#495057',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      <i className="fas fa-arrows-alt-h me-1" style={{ color: '#c89d3d', fontSize: '0.7rem' }}></i>
                      Horizontal
                    </label>
                    <span style={{
                      background: '#e9ecef',
                      color: '#495057',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      minWidth: '50px',
                      textAlign: 'center',
                      border: '1px solid #dee2e6'
                    }}>
                      {Math.round(imagePosition.x)}px
                    </span>
                  </div>
                  <input
                    type="range"
                    className="form-range"
                    min={-300}
                    max={300}
                    value={imagePosition.x}
                    onChange={(e) => setImagePosition(prev => ({
                      ...prev,
                      x: parseFloat(e.target.value)
                    }))}
                    style={{
                      cursor: 'pointer',
                      height: '4px'
                    }}
                  />
                </div>
                <div className="col-md-6">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label mb-0" style={{
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      color: '#495057',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      <i className="fas fa-arrows-alt-v me-1" style={{ color: '#c89d3d', fontSize: '0.7rem' }}></i>
                      Vertical
                    </label>
                    <span style={{
                      background: '#e9ecef',
                      color: '#495057',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      minWidth: '50px',
                      textAlign: 'center',
                      border: '1px solid #dee2e6'
                    }}>
                      {Math.round(imagePosition.y)}px
                    </span>
                  </div>
                  <input
                    type="range"
                    className="form-range"
                    min={-300}
                    max={300}
                    value={imagePosition.y}
                    onChange={(e) => setImagePosition(prev => ({
                      ...prev,
                      y: parseFloat(e.target.value)
                    }))}
                    style={{
                      cursor: 'pointer',
                      height: '4px'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer" style={{
            borderTop: '1px solid #e9ecef',
            padding: '14px 20px',
            background: '#f8f9fa',
            borderRadius: '0 0 8px 8px'
          }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={onHide}
              style={{
                padding: '8px 20px',
                fontSize: '0.85rem',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                border: '2px solid #e9ecef',
                background: '#fff',
                color: '#6c757d',
                borderRadius: '6px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#000';
                e.target.style.color = '#000';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = '#e9ecef';
                e.target.style.color = '#6c757d';
              }}
            >
              <i className="fas fa-times me-1"></i>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setImageScale(1);
                setImagePosition({ x: 0, y: 0 });
                setImageOpacity(0.5);
              }}
              style={{
                padding: '8px 20px',
                fontSize: '0.85rem',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                border: '2px solid #c89d3d',
                background: '#fff',
                color: '#c89d3d',
                borderRadius: '6px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#c89d3d';
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#fff';
                e.target.style.color = '#c89d3d';
              }}
            >
              <i className="fas fa-undo me-1"></i>
              Reset
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleSave}
              style={{
                padding: '8px 24px',
                fontSize: '0.85rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                border: 'none',
                background: '#000',
                color: '#fff',
                borderRadius: '6px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#333';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#000';
              }}
            >
              <i className="fas fa-check me-1"></i>
              Apply Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolygonPreviewModal;