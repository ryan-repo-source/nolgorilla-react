import React, { useRef, useEffect, useState } from 'react';
import { parsePolygonPoints, getPolygonBounds, isValidPolygon } from '../helpers/polygonUtils';

const PolygonOverlay = ({ 
  baseImageUrl, 
  customImageUrl, 
  polygonPoints, 
  onImageLoad,
  imageScale = 1,
  imagePosition = { x: 0, y: 0 }
}) => {
  const canvasRef = useRef(null);
  const [baseImage, setBaseImage] = useState(null);
  const [customImage, setCustomImage] = useState(null);
  const [canvasSize, setCanvasSize] = useState({ width: 500, height: 500 });



  // Load base image
  useEffect(() => {
    if (!baseImageUrl) return;
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setBaseImage(img);
      setCanvasSize({ width: img.width, height: img.height });
      if (onImageLoad) onImageLoad(img);
    };
    img.src = baseImageUrl;
  }, [baseImageUrl, onImageLoad]);

  // Load custom image
  useEffect(() => {
    if (!customImageUrl) {
      setCustomImage(null);
      return;
    }
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setCustomImage(img);
    img.src = customImageUrl;
  }, [customImageUrl]);

  // Draw on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImage) return;

    const ctx = canvas.getContext('2d');
    const points = parsePolygonPoints(polygonPoints);
    
    // Set canvas size
    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw base image
    ctx.drawImage(baseImage, 0, 0);
    
    // Draw custom image within polygon if available
    if (customImage && points.length > 0 && isValidPolygon(points)) {
      ctx.save();
      
      // Create clipping path
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.closePath();
      ctx.clip();
      
      // Calculate image dimensions and position
      const polygonBounds = getPolygonBounds(points);
      const scaledWidth = customImage.width * imageScale;
      const scaledHeight = customImage.height * imageScale;
      
      // Center image in polygon bounds with offset
      const x = polygonBounds.x + imagePosition.x + (polygonBounds.width - scaledWidth) / 2;
      const y = polygonBounds.y + imagePosition.y + (polygonBounds.height - scaledHeight) / 2;
      
      // Draw custom image
      ctx.drawImage(customImage, x, y, scaledWidth, scaledHeight);
      
      ctx.restore();
    }
  }, [baseImage, customImage, polygonPoints, canvasSize, imageScale, imagePosition]);



  return (
    <div className="polygon-overlay">
      <canvas
        ref={canvasRef}
        style={{
          maxWidth: '100%',
          height: 'auto',
          borderRadius: '8px'
        }}
      />
    </div>
  );
};

export default PolygonOverlay;