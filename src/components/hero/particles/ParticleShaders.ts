export const simulationVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const noiseChunk = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  vec3 curlNoise(vec3 p) {
    const float e = 0.1;
    float n1 = snoise(vec3(p.x, p.y + e, p.z));
    float n2 = snoise(vec3(p.x, p.y - e, p.z));
    float n3 = snoise(vec3(p.x, p.y, p.z + e));
    float n4 = snoise(vec3(p.x, p.y, p.z - e));
    float n5 = snoise(vec3(p.x + e, p.y, p.z));
    float n6 = snoise(vec3(p.x - e, p.y, p.z));
    float x = n2 - n1 - (snoise(vec3(p.x, p.y, p.z + e)) - snoise(vec3(p.x, p.y, p.z - e)));
    float y = (snoise(vec3(p.x, p.y, p.z + e)) - snoise(vec3(p.x, p.y, p.z - e))) - (n6 - n5);
    float z = n6 - n5 - (n2 - n1);
    // Proper curl components
    float cx = (snoise(vec3(p.x, p.y + e, p.z)) - snoise(vec3(p.x, p.y - e, p.z))) - (snoise(vec3(p.x, p.y, p.z + e)) - snoise(vec3(p.x, p.y, p.z - e)));
    float cy = (snoise(vec3(p.x, p.y, p.z + e)) - snoise(vec3(p.x, p.y, p.z - e))) - (snoise(vec3(p.x + e, p.y, p.z)) - snoise(vec3(p.x - e, p.y, p.z)));
    float cz = (snoise(vec3(p.x + e, p.y, p.z)) - snoise(vec3(p.x - e, p.y, p.z))) - (snoise(vec3(p.x, p.y + e, p.z)) - snoise(vec3(p.x, p.y - e, p.z)));
    return vec3(cx, cy, cz);
  }
`;

export const positionSimulationFragmentShader = /* glsl */ `
  uniform sampler2D uPositions;
  uniform sampler2D uVelocities;
  uniform float uDelta;
  varying vec2 vUv;

  void main() {
    vec3 pos = texture2D(uPositions, vUv).xyz;
    vec3 vel = texture2D(uVelocities, vUv).xyz;
    pos += vel * uDelta;
    gl_FragColor = vec4(pos, 1.0);
  }
`;

export const velocitySimulationFragmentShader = /* glsl */ `
  uniform sampler2D uPositions;
  uniform sampler2D uVelocities;
  uniform sampler2D uOrigins;
  uniform float uTime;
  uniform float uDelta;
  uniform float uFlowSpeed;
  uniform float uNoiseStrength;
  uniform float uDamping;
  uniform float uInteractionRadius;
  uniform float uInteractionStrength;
  uniform vec3 uMouse;
  uniform float uMouseActive;
  varying vec2 vUv;

  ${noiseChunk}

  void main() {
    vec3 pos = texture2D(uPositions, vUv).xyz;
    vec3 vel = texture2D(uVelocities, vUv).xyz;
    vec3 origin = texture2D(uOrigins, vUv).xyz;

    // Multi-scale curl noise field for organic shared flow.
    float t = uTime * 0.08;
    vec3 np = pos * 0.55 + vec3(t, t * 0.6, -t * 0.4);
    vec3 field = curlNoise(np) * uNoiseStrength;
    vec3 field2 = curlNoise(np * 1.9 + vec3(3.1, 1.7, 2.3)) * (uNoiseStrength * 0.45);
    vec3 flow = vec3(uFlowSpeed, 0.0, 0.0);
    vec3 targetVel = flow + field + field2;

    // Soft pull back toward the elongated stream envelope (prevents drift, no teleport).
    vec3 toOrigin = origin - pos;
    vec3 envelope = toOrigin * vec3(0.18, 0.35, 0.35);

    // Gentle vertical undulation to keep a wavy band.
    envelope.y += sin(pos.x * 0.8 + uTime * 0.25 + origin.z * 2.0) * 0.015;

    vec3 accel = (targetVel - vel) * 0.8 + envelope;

    // Mouse repulsion + swirl accumulate separately so they can react faster than the flow.
    vec3 mouseForce = vec3(0.0);
    if (uMouseActive > 0.5) {
      vec2 d2 = pos.xy - uMouse.xy;
      float dist = length(d2) + 0.0001;
      if (dist < uInteractionRadius) {
        float falloff = 1.0 - (dist / uInteractionRadius);
        falloff = falloff * falloff;
        vec2 dir = d2 / dist;
        // Strong repulsion + swirl to visibly "cut" the stream.
        vec3 push = vec3(dir, 0.0) * (uInteractionStrength * falloff);
        vec3 swirl = vec3(-dir.y, dir.x, 0.0) * (uInteractionStrength * 0.55 * falloff);
        mouseForce = push + swirl;
        // Dampen incoming flow near the cursor so the gap reads clearly.
        vel *= mix(1.0, 0.55, falloff);
      }
    }

    vel += accel * uDelta;
    // Apply mouse force with a much larger response factor: near-instant reaction.
    vel += mouseForce * uDelta * 5.0;
    vel *= uDamping;

    // Clamp to keep motion smooth.
    float maxSpeed = 3.5;
    float speed = length(vel);
    if (speed > maxSpeed) vel = vel * (maxSpeed / speed);

    gl_FragColor = vec4(vel, 1.0);
  }
`;

export const renderVertexShader = /* glsl */ `
  uniform sampler2D uPositions;
  uniform float uPointSize;
  uniform float uPixelRatio;
  uniform float uDepthRange;
  attribute float aRandom;
  varying float vAlpha;
  varying float vShade;

  void main() {
    vec3 pos = texture2D(uPositions, uv).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Depth-based size/brightness for volume.
    float depth = clamp((pos.z / uDepthRange) * 0.5 + 0.5, 0.0, 1.0);
    float size = uPointSize * (0.55 + aRandom * 0.9);
    size *= mix(0.75, 1.25, depth);
    float atten = 120.0 / max(40.0, -mvPosition.z * 60.0);
    gl_PointSize = clamp(size * atten * uPixelRatio, 0.5, 5.5);

    // Denser/brighter near center, softer at edges (uses x/y envelope).
    // Keep left spread; make right side a bit denser/more visible (photo side).
    float xCoeff = pos.x < 0.0 ? 0.32 : 0.28;
    float center = exp(-dot(pos.xy * vec2(xCoeff, 0.9), pos.xy * vec2(xCoeff, 0.9)) * 0.35);
    vAlpha = (0.18 + 0.62 * center) * (0.75 + aRandom * 0.35);
    vAlpha *= pos.x > 0.0 ? 1.12 : 1.0;
    vShade = mix(0.55, 1.0, 0.45 + 0.55 * depth) * (0.75 + aRandom * 0.25);
  }
`;

export const renderFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vShade;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float dist = length(c);
    if (dist > 0.5) discard;
    // Soft luminous disc.
    float core = smoothstep(0.5, 0.05, dist);
    float glow = smoothstep(0.5, 0.2, dist) * 0.35;
    float alpha = (core + glow) * vAlpha * uOpacity;
    vec3 color = vec3(vShade);
    gl_FragColor = vec4(color, alpha);
  }
`;
