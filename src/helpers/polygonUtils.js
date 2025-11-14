// Polygon utility functions

/**
 * Parse polygon points from JSON string or array
 * @param {string|Array} points - Polygon points as JSON string or array
 * @returns {Array} Array of {x, y} coordinates
 */
export const parsePolygonPoints = (points) => {
  if (typeof points === 'string') {
    try {
      return JSON.parse(points);
    } catch (e) {
      console.error('Error parsing polygon points:', e);
      return [];
    }
  }
  return Array.isArray(points) ? points : [];
};

/**
 * Get bounding box of polygon
 * @param {Array} points - Array of {x, y} coordinates
 * @returns {Object} Bounding box with x, y, width, height
 */
export const getPolygonBounds = (points) => {
  if (!points || points.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
};

/**
 * Check if a point is inside a polygon using ray casting algorithm
 * @param {Object} point - Point with x, y coordinates
 * @param {Array} polygon - Array of {x, y} coordinates
 * @returns {boolean} True if point is inside polygon
 */
export const isPointInPolygon = (point, polygon) => {
  const { x, y } = point;
  let inside = false;
  
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  
  return inside;
};

/**
 * Scale polygon points by a factor
 * @param {Array} points - Array of {x, y} coordinates
 * @param {number} scale - Scale factor
 * @returns {Array} Scaled polygon points
 */
export const scalePolygon = (points, scale) => {
  return points.map(point => ({
    x: point.x * scale,
    y: point.y * scale
  }));
};

/**
 * Translate polygon points by offset
 * @param {Array} points - Array of {x, y} coordinates
 * @param {Object} offset - Offset with x, y properties
 * @returns {Array} Translated polygon points
 */
export const translatePolygon = (points, offset) => {
  return points.map(point => ({
    x: point.x + offset.x,
    y: point.y + offset.y
  }));
};

/**
 * Validate polygon points
 * @param {Array} points - Array of {x, y} coordinates
 * @returns {boolean} True if polygon is valid
 */
export const isValidPolygon = (points) => {
  if (!Array.isArray(points) || points.length < 3) {
    return false;
  }
  
  return points.every(point => 
    typeof point === 'object' && 
    typeof point.x === 'number' && 
    typeof point.y === 'number' &&
    !isNaN(point.x) && 
    !isNaN(point.y)
  );
};