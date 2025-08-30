```markdown
# Particle Morphing 3D Shapes

A modern, interactive web application featuring thousands of particles that smoothly morph between various 3D shapes using WebGL, custom GLSL shaders, and smooth animations.

## 🚀 Features

- **Adaptive Particle System**: Automatically adjusts particle count (5000-40000) based on device performance for optimal distinctness
- **5 Morphing Shapes**: Sphere, Torus, Cube, Pyramid, Terrain
- **Gradient Color System**: 5 preset gradients (Rainbow, Fire, Ocean, Sunset, Monochrome) applied to entire shapes
- **Smooth Animations**: 2-second morphing transitions powered by Anime.js
- **Interactive Controls**:
  - Mouse: Orbit around the shape
  - Click or Spacebar: Cycle through shapes
  - Color buttons: Apply gradient presets instantly
- **Custom GLSL Shaders**:
  - Vertex shader: 3D positioning, morphing interpolation, wave motion, optimized particle sizing
  - Fragment shader: Gradient color application, depth-based color interpolation
- **Responsive Design**: Full-screen canvas that adapts to window resize
- **Performance Optimized**: Efficient WebGL rendering with reduced particle count for better distinctness

## 🛠️ Technologies Used

- **Three.js**: 3D rendering and scene management
- **Anime.js**: Smooth morphing animations
- **GLSL**: Custom vertex and fragment shaders
- **WebGL**: Hardware-accelerated graphics rendering

## 📁 Project Structure
```

particles/ ├── index.html # Main HTML file ├── styles.css # Responsive styling ├── app.js # Main application logic ├── shaders/ │ ├── vertex.glsl # Vertex shader for positioning │ └── fragment.glsl # Fragment shader for effects └── README.md # This file

````javascript

## 🎮 How to Use

1. **Controls**:
   - **Mouse**: Drag to rotate the camera around the particle shape
   - **Click** or **Spacebar**: Morph to the next shape
   - **Scroll**: Zoom in/out (OrbitControls)
   - **Color Buttons**: Apply gradient presets (Rainbow, Fire, Ocean, Sunset, Monochrome)

2. **Shapes Cycle**:
   - Sphere → Torus → Cube → Pyramid → Terrain → Sphere...

3. **Color Gradients**:
   - **Rainbow**: Red to Purple gradient
   - **Fire**: Red to Yellow gradient
   - **Ocean**: Blue to Cyan gradient
   - **Sunset**: Orange to Pink gradient
   - **Monochrome**: White to Gray gradient

## 🏃‍♂️ Running the Project

Since the application loads GLSL shaders via fetch(), you need to serve the files through a local web server to avoid CORS restrictions.

### Option 1: Python (Recommended)
```bash
python -m http.server 8000
````

### Option 2: Node.js

```bash
npx http-server
```

### Option 3: VS Code Live Server

Install the "Live Server" extension and click "Go Live" in the status bar.

Then open `http://localhost:8000/index.html` in your browser.

## 🎨 Shader Details

### Vertex Shader (`shaders/vertex.glsl`)

- __Morphing__: Uses `mix()` function with `morphProgress` uniform for smooth interpolation
- __Wave Motion__: Adds dynamic movement with sine/cosine functions
- __Optimized Sizing__: Smaller, more distinct particles with reduced visual density
- __Perspective__: Proper point size calculation for 3D depth

### Fragment Shader (`shaders/fragment.glsl`)

- __Gradient Colors__: Applies preset gradients to entire shapes based on particle Y-position
- __Color Interpolation__: Smooth color transitions using `mix()` function
- __Depth-Based Coloring__: Particles colored according to their vertical position in the shape
- __Circular Particles__: Clean particle edges with proper alpha blending

## 🔧 Technical Implementation

### Particle System

- Uses Three.js `Points` geometry with custom `ShaderMaterial`
- Buffer attributes for position, size, and target position (no per-particle colors)
- Adaptive particle count optimized for distinctness (5000-40000 particles)
- Gradient colors applied uniformly to entire shapes via shader uniforms

### Morphing Logic

- Pre-calculates target positions for each shape
- Anime.js animates a `morphProgress` uniform from 0 to 1
- GLSL shader interpolates between current and target positions
- After animation completes, updates base positions for next morph

### Shape Generation

- __Sphere__: Fibonacci spiral distribution for even coverage
- __Torus__: Volume-filled toroidal distribution for solid appearance
- __Cube__: Enhanced size (5x5x5) for better visibility and presence
- __Pyramid__: Solid volume distribution with increased size (6x4)
- __Terrain__: Mathematical surface using z = sin(x) * cos(y) with adaptive grid sizing

### Gradient Color System

- **5 Preset Gradients**: Rainbow, Fire, Ocean, Sunset, Monochrome
- **Uniform Application**: Colors applied to entire shapes, not individual particles
- **Y-Axis Interpolation**: Color transitions based on particle vertical position
- **Instant Switching**: Real-time gradient changes without morphing animation

### Performance Optimizations

- Adaptive particle count (very low-end: 5000, mobile/low-end: 12000, desktop: 40000)
- Reduced particle density for better distinctness and performance
- Optimized particle sizing for clear visibility
- Efficient gradient uniform updates

## 🎯 Browser Support

- Modern browsers with WebGL support
- Chrome 51+, Firefox 45+, Safari 10+, Edge 79+
- Mobile browsers (with reduced particle count)

## 📝 Code Quality

- __Modular Design__: Separate classes for different concerns
- __Clean Code__: Well-commented, readable JavaScript
- __Error Handling__: Graceful fallbacks for missing features
- __Performance__: Optimized for 60fps on most devices

## 🚀 Future Enhancements

- Add more shape types (icosahedron, mobius strip, etc.)
- Implement particle trails/ribbons
- Add audio-reactive morphing
- Include preset animation sequences
- Add GUI controls for shader parameters

## 📄 License

This project is open source and available under the MIT License.

---

Built with ❤️ using Three.js, GLSL, and Anime.js

```
```
