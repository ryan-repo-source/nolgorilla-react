# Admin Integration Example

This document shows how to integrate polygon functionality into your admin system.

## Database Schema

Add a `polygon_shape` column to your variant options table:

```sql
ALTER TABLE variant_options 
ADD COLUMN polygon_shape TEXT NULL;
```

## Admin Form Example

### HTML Form
```html
<div class="form-group">
    <label for="polygon_shape">Polygon Shape (JSON)</label>
    <textarea 
        id="polygon_shape" 
        name="polygon_shape" 
        class="form-control" 
        rows="4"
        placeholder='[{"x":100,"y":50},{"x":200,"y":50},{"x":200,"y":150},{"x":100,"y":150}]'
    ></textarea>
    <small class="form-text text-muted">
        Define polygon coordinates as JSON array. Leave empty if not customizable.
    </small>
</div>

<!-- Visual Polygon Editor (Optional) -->
<div class="form-group">
    <label>Visual Polygon Editor</label>
    <div id="polygon-editor" style="border: 1px solid #ddd; height: 400px;">
        <canvas id="polygon-canvas" width="500" height="400"></canvas>
    </div>
    <button type="button" id="clear-polygon" class="btn btn-secondary">Clear</button>
    <button type="button" id="add-rectangle" class="btn btn-info">Add Rectangle</button>
</div>
```

### JavaScript for Visual Editor
```javascript
class PolygonEditor {
    constructor(canvasId, textareaId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.textarea = document.getElementById(textareaId);
        this.points = [];
        this.isDragging = false;
        this.dragIndex = -1;
        
        this.setupEventListeners();
        this.loadFromTextarea();
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        
        this.textarea.addEventListener('input', () => this.loadFromTextarea());
    }
    
    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }
    
    handleClick(e) {
        if (this.isDragging) return;
        
        const pos = this.getMousePos(e);
        const clickedIndex = this.getPointAt(pos);
        
        if (clickedIndex === -1) {
            // Add new point
            this.points.push(pos);
        } else if (e.ctrlKey || e.metaKey) {
            // Remove point
            this.points.splice(clickedIndex, 1);
        }
        
        this.updateTextarea();
        this.draw();
    }
    
    handleMouseDown(e) {
        const pos = this.getMousePos(e);
        const clickedIndex = this.getPointAt(pos);
        
        if (clickedIndex !== -1) {
            this.isDragging = true;
            this.dragIndex = clickedIndex;
            this.canvas.style.cursor = 'grabbing';
        }
    }
    
    handleMouseMove(e) {
        const pos = this.getMousePos(e);
        
        if (this.isDragging && this.dragIndex !== -1) {
            this.points[this.dragIndex] = pos;
            this.updateTextarea();
            this.draw();
        } else {
            // Update cursor
            const hoverIndex = this.getPointAt(pos);
            this.canvas.style.cursor = hoverIndex !== -1 ? 'grab' : 'crosshair';
        }
    }
    
    handleMouseUp(e) {
        this.isDragging = false;
        this.dragIndex = -1;
        this.canvas.style.cursor = 'crosshair';
    }
    
    getPointAt(pos) {
        const threshold = 8;
        for (let i = 0; i < this.points.length; i++) {
            const point = this.points[i];
            const distance = Math.sqrt(
                Math.pow(pos.x - point.x, 2) + Math.pow(pos.y - point.y, 2)
            );
            if (distance <= threshold) {
                return i;
            }
        }
        return -1;
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.points.length === 0) return;
        
        // Draw polygon
        this.ctx.beginPath();
        this.ctx.moveTo(this.points[0].x, this.points[0].y);
        for (let i = 1; i < this.points.length; i++) {
            this.ctx.lineTo(this.points[i].x, this.points[i].y);
        }
        this.ctx.closePath();
        
        // Fill
        this.ctx.fillStyle = 'rgba(200, 157, 61, 0.3)';
        this.ctx.fill();
        
        // Stroke
        this.ctx.strokeStyle = '#c89d3d';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        // Draw points
        this.points.forEach((point, index) => {
            this.ctx.beginPath();
            this.ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
            this.ctx.fillStyle = '#c89d3d';
            this.ctx.fill();
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            // Point number
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(index + 1, point.x, point.y + 4);
        });
    }
    
    updateTextarea() {
        this.textarea.value = JSON.stringify(this.points);
    }
    
    loadFromTextarea() {
        try {
            const data = this.textarea.value.trim();
            if (data) {
                this.points = JSON.parse(data);
            } else {
                this.points = [];
            }
            this.draw();
        } catch (e) {
            console.error('Invalid JSON in textarea');
        }
    }
    
    clear() {
        this.points = [];
        this.updateTextarea();
        this.draw();
    }
    
    addRectangle() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const width = 200;
        const height = 150;
        
        this.points = [
            { x: centerX - width/2, y: centerY - height/2 },
            { x: centerX + width/2, y: centerY - height/2 },
            { x: centerX + width/2, y: centerY + height/2 },
            { x: centerX - width/2, y: centerY + height/2 }
        ];
        
        this.updateTextarea();
        this.draw();
    }
}

// Initialize editor when page loads
document.addEventListener('DOMContentLoaded', function() {
    const editor = new PolygonEditor('polygon-canvas', 'polygon_shape');
    
    document.getElementById('clear-polygon').addEventListener('click', () => {
        editor.clear();
    });
    
    document.getElementById('add-rectangle').addEventListener('click', () => {
        editor.addRectangle();
    });
});
```

## PHP Backend Example

### Save Polygon Data
```php
<?php
// In your variant option save/update controller

public function saveVariantOption(Request $request) {
    $data = $request->validate([
        'name' => 'required|string',
        'additional_price' => 'numeric',
        'stock' => 'integer',
        'polygon_shape' => 'nullable|string',
        // other fields...
    ]);
    
    // Validate polygon JSON if provided
    if (!empty($data['polygon_shape'])) {
        $polygonData = json_decode($data['polygon_shape'], true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            return response()->json([
                'error' => 'Invalid polygon JSON format'
            ], 400);
        }
        
        // Validate polygon structure
        if (!$this->isValidPolygon($polygonData)) {
            return response()->json([
                'error' => 'Invalid polygon coordinates'
            ], 400);
        }
    }
    
    // Save to database
    VariantOption::create($data);
    
    return response()->json(['success' => true]);
}

private function isValidPolygon($points) {
    if (!is_array($points) || count($points) < 3) {
        return false;
    }
    
    foreach ($points as $point) {
        if (!isset($point['x']) || !isset($point['y']) || 
            !is_numeric($point['x']) || !is_numeric($point['y'])) {
            return false;
        }
    }
    
    return true;
}
?>
```

### API Response Format
```php
<?php
// In your product API controller

public function getProduct($id) {
    $product = Product::with(['variants.options'])->find($id);
    
    // Ensure polygon_shape is properly formatted
    foreach ($product->variants as $variant) {
        foreach ($variant->options as $option) {
            if ($option->polygon_shape) {
                // Ensure it's valid JSON
                $polygonData = json_decode($option->polygon_shape, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $option->polygon_shape = json_encode($polygonData);
                } else {
                    $option->polygon_shape = null;
                }
            }
        }
    }
    
    return response()->json([
        'success' => true,
        'data' => $product
    ]);
}
?>
```

## Usage Instructions for Admin Users

### Creating Polygon Areas

1. **Upload Product Image**: First upload the base product image
2. **Add Variant Option**: Create a new variant option (e.g., "Large", "Medium")
3. **Define Polygon**: 
   - Use the visual editor to click points on the image
   - Or manually enter JSON coordinates
   - Minimum 3 points required for a valid polygon
4. **Test**: Preview how custom images will appear in the polygon area

### Visual Editor Controls

- **Click**: Add new point
- **Drag**: Move existing point
- **Ctrl+Click**: Remove point
- **Clear Button**: Remove all points
- **Add Rectangle**: Add a default rectangular polygon

### JSON Format

Polygon coordinates should be in this format:
```json
[
  {"x": 100, "y": 50},
  {"x": 200, "y": 50},
  {"x": 200, "y": 150},
  {"x": 100, "y": 150}
]
```

### Best Practices

1. **Keep polygons simple**: Complex shapes may impact performance
2. **Test on mobile**: Ensure polygons work well on smaller screens
3. **Consider image aspect ratios**: Design polygons that work with various image sizes
4. **Use meaningful coordinates**: Base coordinates on actual image dimensions
5. **Validate data**: Always validate polygon JSON before saving

## Database Migration

```sql
-- Add polygon support to existing variant_options table
ALTER TABLE variant_options 
ADD COLUMN polygon_shape TEXT NULL 
COMMENT 'JSON array of polygon coordinates for custom image overlay';

-- Index for faster queries (optional)
CREATE INDEX idx_variant_options_polygon ON variant_options(polygon_shape(100));
```

This integration allows admin users to easily define customizable areas on product variants, enabling customers to visualize their custom images within those defined boundaries.