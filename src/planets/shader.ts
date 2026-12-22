export const vertexShader = `
attribute vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const fragmentShader = `
precision highp float;

uniform vec2 u_resolution;
uniform vec2 u_angles;
uniform float u_zoom;
uniform vec3 u_axis;
uniform vec3 u_atmosphere;
uniform int u_ringKind;
uniform bool u_emissive;
uniform bool u_clouds;
uniform sampler2D u_surface;
uniform sampler2D u_ringMap;
uniform sampler2D u_cloudMap;

const float PI = 3.14159265359;

vec2 longitudeLatitude(vec3 normal, vec3 axis) {
  vec3 east = normalize(cross(axis, vec3(0.0, 0.0, 1.0)));
  vec3 front = cross(east, axis);
  return vec2(
    fract(0.5 + atan(dot(normal, east), dot(normal, front)) / (2.0 * PI) + u_angles.x),
    0.5 - asin(clamp(dot(normal, axis), -1.0, 1.0)) / PI
  );
}

bool inShadow(vec3 point, vec3 light) {
  float nearest = -dot(point, light);
  return nearest > 0.0 && dot(point, point) - nearest * nearest < 0.97;
}

vec4 ringMaterial(float radius, float azimuth) {
  if (u_ringKind == 1 && radius > 1.13 && radius < 2.22) {
    float position = (radius - 1.13) / 1.09;
    vec4 sampleColor = texture2D(u_ringMap, vec2(position, 0.5));
    float grain = 0.94 + 0.045 * sin(radius * 330.0) + 0.017 * cos(azimuth * 17.0 + radius * 180.0);
    vec3 color = clamp(sampleColor.rgb * 0.83 + vec3(0.37, 0.29, 0.19), 0.0, 1.0);
    return vec4(color * grain, pow(sampleColor.a, 0.72));
  }
  if (u_ringKind == 2) {
    float opacity = exp(-pow((radius - 1.58) / 0.020, 2.0)) * 0.53
                  + exp(-pow((radius - 1.48) / 0.011, 2.0)) * 0.34
                  + exp(-pow((radius - 1.38) / 0.014, 2.0)) * 0.24
                  + exp(-pow((radius - 1.32) / 0.008, 2.0)) * 0.21;
    return vec4(0.59, 0.81, 0.84, opacity);
  }
  return vec4(0.0);
}

void main() {
  bool ringed = u_ringKind != 0;
  float widthLimit = u_ringKind == 1 ? 0.207 : (ringed ? 0.26 : 0.33);
  float radiusPixels = min(u_resolution.y * 0.322, u_resolution.x * widthLimit) * u_zoom;
  vec2 p = (gl_FragCoord.xy - u_resolution * 0.5) / radiusPixels;
  float distanceToCenter = length(p);
  if (distanceToCenter > (ringed ? 2.3 : 1.33)) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float c = cos(u_angles.y);
  float s = sin(u_angles.y);
  vec3 axis = normalize(vec3(u_axis.x, u_axis.y * c - u_axis.z * s, u_axis.y * s + u_axis.z * c));
  vec3 light = normalize(vec3(-0.59, 0.53, 0.70));
  float aa = 0.85 / radiusPixels;

  vec2 planetPoint = p;
  if (u_ringKind == 1) {
    vec2 projectedAxis = normalize(axis.xy);
    planetPoint += projectedAxis * dot(p, projectedAxis) * 0.065;
  }
  float surfaceDistance = length(planetPoint);
  float surfaceAlpha = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, surfaceDistance);
  float toLimb = max(distanceToCenter - 1.0, 0.0);
  float side = clamp(dot(p, light.xy) * 0.65 + 0.61, 0.16, 1.0);
  float halo = exp(-toLimb * 100.0) * 0.18 * side;
  vec3 haloColor = u_atmosphere;
  if (u_emissive) {
    float a = atan(p.y, p.x);
    float rays = 0.70 + sin(a * 11.0 + 0.7) * 0.12 + cos(a * 27.0) * 0.07 + sin(a * 47.0) * 0.035;
    halo = (exp(-toLimb * 31.0) * 0.80 + exp(-toLimb * 8.5) * 0.18) * rays;
  }
  float alpha = halo * max(max(haloColor.r, haloColor.g), haloColor.b);
  vec3 composite = haloColor * alpha;

  vec4 ring = vec4(0.0);
  float ringZ = 0.0;
  if (ringed && abs(axis.z) > 0.025) {
    ringZ = -dot(p, axis.xy) / axis.z;
    vec3 ringPoint = vec3(p, ringZ);
    ring = ringMaterial(length(ringPoint), atan(p.y, p.x));
    float ringLight = clamp(0.88 + dot(p, light.xy) * 0.12, 0.56, 1.12);
    ring.rgb *= ringLight * (inShadow(ringPoint, light) ? 0.26 : 1.0);
    if (ringZ < 0.0) {
      composite = mix(composite, ring.rgb, ring.a);
      alpha = mix(alpha, 1.0, ring.a);
    }
  }

  if (surfaceAlpha > 0.0) {
    float depth = sqrt(max(0.005, 1.0 - dot(planetPoint, planetPoint)));
    vec3 normal = normalize(vec3(planetPoint, depth));
    vec2 uv = longitudeLatitude(normal, axis);
    vec3 albedo = texture2D(u_surface, uv).rgb;
    if (u_clouds) {
      float cover = texture2D(u_cloudMap, vec2(fract(uv.x + 0.018), uv.y)).r;
      albedo = mix(albedo, vec3(0.90, 0.94, 1.0), smoothstep(0.16, 0.95, cover) * 0.77);
    }

    vec3 color;
    if (u_emissive) {
      color = min(vec3(1.0), albedo * vec3(1.25, 1.25, 0.99) + vec3(0.20, 0.026, 0.008));
      color *= 0.78 + depth * 0.22;
      color += vec3(0.35, 0.10, 0.01) * pow(1.0 - depth, 2.1);
    } else {
      float incidence = dot(normal, light);
      float illumination = 0.075 + 0.99 * pow(smoothstep(-0.19, 0.88, incidence), 0.74);
      color = albedo * illumination;
      color += u_atmosphere * pow(1.0 - normal.z, 2.7) * side * 0.63;
      if (u_ringKind == 1) {
        float ringIntersection = -dot(normal, axis) / dot(light, axis);
        if (ringIntersection > 0.0) {
          vec3 shadowPoint = normal + light * ringIntersection;
          color *= 1.0 - ringMaterial(length(shadowPoint), 0.0).a * 0.23;
        }
      }
    }
    composite = mix(composite, color, surfaceAlpha);
    alpha = mix(alpha, 1.0, surfaceAlpha);
  }

  if (ringZ >= 0.0) {
    composite = mix(composite, ring.rgb, ring.a);
    alpha = mix(alpha, 1.0, ring.a);
  }
  gl_FragColor = vec4(composite / max(alpha, 0.0001), alpha);
}
`;
