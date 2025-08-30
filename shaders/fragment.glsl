// Fragment shader for solid particle effects with gradient
varying vec3 vPosition;
varying float vSize;

uniform float time;
uniform vec3 gradientStart;
uniform vec3 gradientEnd;

void main() {
    // Create sharp circular particle with no glow
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);

    // Discard pixels outside the circle for sharp edges
    if (dist > 0.5) discard;

    // Solid particle with no glow effects
    float alpha = 1.0;

    // Gradient based on Y position (from -3 to 3, normalized to 0-1)
    float t = (vPosition.y + 3.0) / 6.0;
    t = clamp(t, 0.0, 1.0);
    vec3 finalColor = mix(gradientStart, gradientEnd, t);

    // No depth fade - particles remain solid
    gl_FragColor = vec4(finalColor, alpha);
}
