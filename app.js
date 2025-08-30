// Main application class for particle morphing system
class ParticleMorpher {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.particles = null;
        this.material = null;
        this.currentShape = 0;
        this.shapes = ['sphere', 'torus', 'cube', 'pyramid', 'terrain'];
        this.particleCount = this.getAdaptiveParticleCount();
        this.positions = new Float32Array(this.particleCount * 3);
        this.targetPositions = new Float32Array(this.particleCount * 3);
        this.sizes = new Float32Array(this.particleCount);
        this.morphProgress = 0;

        // Gradient presets
        this.gradients = {
            rainbow: { start: [1, 0, 0], end: [0.5, 0, 1] }, // Red to Purple
            fire: { start: [1, 0, 0], end: [1, 1, 0] }, // Red to Yellow
            ocean: { start: [0, 0, 1], end: [0, 1, 1] }, // Blue to Cyan
            sunset: { start: [1, 0.5, 0], end: [1, 0, 0.5] }, // Orange to Pink
            monochrome: { start: [1, 1, 1], end: [0.5, 0.5, 0.5] } // White to Gray
        };
        this.currentGradient = 'rainbow';

        this.init();
        this.createParticles();
        this.setupEventListeners();
        this.animate();
    }

    // Adaptive particle count based on device performance
    getAdaptiveParticleCount() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isLowEnd = navigator.hardwareConcurrency <= 2;
        const isVeryLowEnd = navigator.hardwareConcurrency <= 1;

        if (isVeryLowEnd) return 5000;
        if (isMobile || isLowEnd) return 12000;
        return 40000;
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);

        // Camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 5;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas'), antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
    }

    async createParticles() {
        // Load shaders
        const vertexShader = await this.loadShader('shaders/vertex.glsl');
        const fragmentShader = await this.loadShader('shaders/fragment.glsl');

        // Shader material
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                uSize: { value: 1.0 },
                morphProgress: { value: 0 },
                gradientStart: { value: new THREE.Vector3(...this.gradients[this.currentGradient].start) },
                gradientEnd: { value: new THREE.Vector3(...this.gradients[this.currentGradient].end) }
            },
            vertexShader: vertexShader,
            fragmentShader: fragmentShader,
            transparent: true,
            blending: THREE.NormalBlending,
            depthWrite: false
        });

        // Geometry
        const geometry = new THREE.BufferGeometry();

        // Initialize attributes
        for (let i = 0; i < this.particleCount; i++) {
            this.positions[i * 3] = (Math.random() - 0.5) * 10;
            this.positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
            this.positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

            this.sizes[i] = Math.random() * 2 + 1;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(this.sizes, 1));
        geometry.setAttribute('targetPosition', new THREE.BufferAttribute(this.targetPositions, 3));

        // Points
        this.particles = new THREE.Points(geometry, this.material);
        this.scene.add(this.particles);

        // Set initial shape
        this.setShape('sphere');
    }

    async loadShader(path) {
        const response = await fetch(path);
        return await response.text();
    }

    setShape(shapeName) {
        const positions = this.generateShape(shapeName);
        const geometry = this.particles.geometry;

        // Update target positions
        for (let i = 0; i < this.particleCount; i++) {
            if (i < positions.length) {
                this.targetPositions[i * 3] = positions[i].x;
                this.targetPositions[i * 3 + 1] = positions[i].y;
                this.targetPositions[i * 3 + 2] = positions[i].z;
            } else {
                // Random positions for extra particles with increased spacing
                this.targetPositions[i * 3] = (Math.random() - 0.5) * 6;
                this.targetPositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
                this.targetPositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
            }
        }

        geometry.attributes.targetPosition.needsUpdate = true;

        // Animate morphing with Anime.js
        anime({
            targets: this,
            morphProgress: 1,
            duration: 2000, // 2 seconds for smooth transition
            easing: 'easeInOutQuad',
            complete: () => {
                // After animation, update position to target and reset progress
                for (let i = 0; i < this.particleCount; i++) {
                    this.positions[i * 3] = this.targetPositions[i * 3];
                    this.positions[i * 3 + 1] = this.targetPositions[i * 3 + 1];
                    this.positions[i * 3 + 2] = this.targetPositions[i * 3 + 2];
                }
                geometry.attributes.position.needsUpdate = true;
                this.morphProgress = 0;
                this.material.uniforms.morphProgress.value = 0;
            }
        });

        // Update UI
        document.getElementById('current-shape').textContent = shapeName.charAt(0).toUpperCase() + shapeName.slice(1);
    }

    generateShape(shapeName) {
        const positions = [];
        const radius = 3; // Increased for better particle spacing

        switch (shapeName) {
            case 'sphere':
                for (let i = 0; i < this.particleCount; i++) {
                    const phi = Math.acos(-1 + (2 * i) / this.particleCount);
                    const theta = Math.sqrt(this.particleCount * Math.PI) * phi;
                    positions.push(new THREE.Vector3(
                        radius * Math.cos(theta) * Math.sin(phi),
                        radius * Math.sin(theta) * Math.sin(phi),
                        radius * Math.cos(phi)
                    ));
                }
                break;

            case 'torus':
                const majorRadius = radius; // Distance from center to tube center
                const minorRadius = 0.8; // Tube radius
                for (let i = 0; i < this.particleCount; i++) {
                    // Random angle around the major circle
                    const u = Math.random() * Math.PI * 2;
                    // Random distance from center (between majorRadius - minorRadius and majorRadius + minorRadius)
                    const tubeDistance = majorRadius + (Math.random() - 0.5) * 2 * minorRadius;
                    // Random angle within the tube cross-section
                    const v = Math.random() * Math.PI * 2;
                    // Random radius within the tube
                    const tubeRadius = Math.random() * minorRadius;

                    positions.push(new THREE.Vector3(
                        (tubeDistance + tubeRadius * Math.cos(v)) * Math.cos(u),
                        (tubeDistance + tubeRadius * Math.cos(v)) * Math.sin(u),
                        tubeRadius * Math.sin(v)
                    ));
                }
                break;

            case 'cube':
                const cubeSize = 5; // Larger cube for better visibility
                for (let i = 0; i < this.particleCount; i++) {
                    positions.push(new THREE.Vector3(
                        (Math.random() - 0.5) * cubeSize,
                        (Math.random() - 0.5) * cubeSize,
                        (Math.random() - 0.5) * cubeSize
                    ));
                }
                break;

            case 'pyramid':
                const baseWidth = 6; // Increased size
                const pyramidHeight = 4; // Increased height
                for (let i = 0; i < this.particleCount; i++) {
                    // Random Y position from base to apex
                    const y = (Math.random() - 0.5) * pyramidHeight;
                    // Calculate width at this Y level (smaller at top)
                    const progress = (y + pyramidHeight / 2) / pyramidHeight;
                    const width = baseWidth * (1 - progress);
                    // Random X and Z within the cross-section
                    const x = (Math.random() - 0.5) * width;
                    const z = (Math.random() - 0.5) * width;
                    positions.push(new THREE.Vector3(x, y, z));
                }
                break;

            case 'terrain':
                // Calculate grid size to use ALL particles for the surface
                const gridSize = Math.ceil(Math.sqrt(this.particleCount));
                const terrainWidth = 8; // Width of the terrain plane
                const waveFrequency = 0.8; // Controls wave density
                const amplitude = 2.5; // Controls wave height

                for (let i = 0; i < this.particleCount; i++) {
                    // Create grid positions using all particles
                    const gridX = i % gridSize;
                    const gridZ = Math.floor(i / gridSize);

                    // Convert to world coordinates
                    const x = (gridX / (gridSize - 1) - 0.5) * terrainWidth;
                    const z = (gridZ / (gridSize - 1) - 0.5) * terrainWidth;

                    // Generate height using mathematical surface: z = sin(x) * cos(y)
                    const y = amplitude * Math.sin(x * waveFrequency) * Math.cos(z * waveFrequency);

                    positions.push(new THREE.Vector3(x, y, z));
                }
                break;
        }

        return positions;
    }

    setGradient(gradientName) {
        if (this.gradients[gradientName]) {
            this.currentGradient = gradientName;
            this.material.uniforms.gradientStart.value.set(...this.gradients[gradientName].start);
            this.material.uniforms.gradientEnd.value.set(...this.gradients[gradientName].end);
        }
    }

    setupEventListeners() {
        // Button event listeners
        document.getElementById('button-sphere').addEventListener('click', (e) => {
            e.stopPropagation();
            this.currentShape = 0;
            this.setShape('sphere');
        });
        document.getElementById('button-torus').addEventListener('click', (e) => {
            e.stopPropagation();
            this.currentShape = 1;
            this.setShape('torus');
        });
        document.getElementById('button-cube').addEventListener('click', (e) => {
            e.stopPropagation();
            this.currentShape = 2;
            this.setShape('cube');
        });
        document.getElementById('button-pyramid').addEventListener('click', (e) => {
            e.stopPropagation();
            this.currentShape = 3;
            this.setShape('pyramid');
        });
        document.getElementById('button-terrain').addEventListener('click', (e) => {
            e.stopPropagation();
            this.currentShape = 4;
            this.setShape('terrain');
        });

        // Color button event listeners
        document.getElementById('button-rainbow').addEventListener('click', (e) => {
            e.stopPropagation();
            this.setGradient('rainbow');
        });
        document.getElementById('button-fire').addEventListener('click', (e) => {
            e.stopPropagation();
            this.setGradient('fire');
        });
        document.getElementById('button-ocean').addEventListener('click', (e) => {
            e.stopPropagation();
            this.setGradient('ocean');
        });
        document.getElementById('button-sunset').addEventListener('click', (e) => {
            e.stopPropagation();
            this.setGradient('sunset');
        });
        document.getElementById('button-monochrome').addEventListener('click', (e) => {
            e.stopPropagation();
            this.setGradient('monochrome');
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Update uniforms
        if (this.material) {
            this.material.uniforms.time.value += 0.01;
            this.material.uniforms.morphProgress.value = this.morphProgress;
        }

        // Update controls
        this.controls.update();

        // Render
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ParticleMorpher();
});
