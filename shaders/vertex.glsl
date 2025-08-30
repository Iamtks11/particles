// Vertex shader for particle positioning and effects
attribute float size;
attribute vec3 targetPosition;

uniform float time;
uniform float uSize;
uniform float morphProgress;

varying vec3 vPosition;
varying float vSize;

void main() {
    // Smooth interpolation for morphing effect using Anime.js controlled progress
    vec3 pos = mix(position, targetPosition, morphProgress);

    // Add some wave motion for dynamic feel
    pos.y += sin(time + position.x * 0.1) * 0.2;
    pos.x += cos(time + position.z * 0.1) * 0.2;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

    // Distinct hovering particles with good visibility
    vSize = size * uSize * 0.08 * (1.0 + sin(time * 2.0 + position.x) * 0.05);

    gl_PointSize = vSize * (120.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;

    vPosition = pos;
}
