"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./AboutPage.module.css";

const TRAIL_COUNT = 12;

const VERTEX_SHADER_SRC = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uTrail[${TRAIL_COUNT}];
uniform float uTrailStrength;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

vec3 flowPalette(float t) {
  // Luminous FrameLab palette cycling smoothly through copper, amber, cyan, and teal
  vec3 copper = vec3(0.910, 0.596, 0.431);
  vec3 gold = vec3(0.950, 0.720, 0.480);
  vec3 teal = vec3(0.325, 0.733, 0.729);
  vec3 cyan = vec3(0.240, 0.640, 0.780);
  float w = fract(t);
  if (w < 0.33) return mix(copper, gold, w * 3.0);
  if (w < 0.66) return mix(gold, teal, (w - 0.33) * 3.0);
  return mix(teal, cyan, (w - 0.66) * 3.0);
}

float fluidField(vec2 p, vec2 warp, float t) {
  vec2 q = vec2(
    fbm(p + warp + vec2(0.0, t * 0.09)),
    fbm(p - warp * 0.7 + vec2(5.2, -t * 0.07))
  );
  vec2 r = vec2(
    fbm(p + 2.5 * q + vec2(1.7, 9.2) + 0.14 * t),
    fbm(p + 2.5 * q + vec2(8.3, 2.8) - 0.11 * t)
  );
  return fbm(p + 2.2 * r);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.2;

  // Build colorful swirling wake along the trailing mouse path
  vec2 wakeWarp = vec2(0.0);
  vec3 wakeColor = vec3(0.0);
  float wakeEnergy = 0.0;

  if (uTrailStrength > 0.002) {
    for (int i = 0; i < ${TRAIL_COUNT}; i++) {
      float age = float(i) / float(${TRAIL_COUNT - 1});
      vec2 tp = (uTrail[i] - 0.5) * vec2(aspect, 1.0) * 2.2;
      vec2 d = p - tp;
      float dist = length(d);
      float radius = mix(0.24, 0.52, age);
      float falloff = exp(-(dist * dist) / (radius * radius));
      float weight = (1.0 - age * 0.85) * falloff;

      // Subtle fluid swirl outward along the cursor wake
      vec2 swirl = vec2(-d.y, d.x) * 0.45 + d * 0.55;
      wakeWarp += swirl * weight * 0.42;

      float ripple = 0.65 + 0.35 * sin(dist * 14.0 - uTime * 3.8 + age * 4.5);
      vec3 tint = flowPalette(age * 0.85 - uTime * 0.16);
      wakeColor += tint * weight * ripple;
      wakeEnergy += weight;
    }
    wakeWarp *= uTrailStrength;
    wakeColor *= uTrailStrength;
    wakeEnergy = clamp(wakeEnergy * uTrailStrength, 0.0, 1.8);
  }

  float e = 0.014;
  float h = fluidField(p, wakeWarp, uTime);
  float hx = fluidField(p + vec2(e, 0.0), wakeWarp, uTime);
  float hy = fluidField(p + vec2(0.0, e), wakeWarp, uTime);
  vec3 normal = normalize(vec3((h - hx) / e, (h - hy) / e, 1.25));

  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 lightCopper = normalize(vec3(0.65, 0.45, 0.65));
  vec3 lightTeal = normalize(vec3(-0.7, -0.35, 0.62));

  float specCopper = pow(max(dot(reflect(-lightCopper, normal), viewDir), 0.0), 16.0);
  float specTeal = pow(max(dot(reflect(-lightTeal, normal), viewDir), 0.0), 12.0);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.5);

  vec3 petrolVoid = vec3(0.027, 0.047, 0.055);
  vec3 petrolMetal = vec3(0.072, 0.118, 0.140);
  vec3 copperCol = vec3(0.910, 0.596, 0.431);
  vec3 tealCol = vec3(0.325, 0.733, 0.729);

  // Flowing dark-petrol liquid metal base
  vec3 col = mix(petrolVoid, petrolMetal, smoothstep(0.24, 0.78, h));
  col += copperCol * specCopper * 0.28;
  col += tealCol * specTeal * 0.24;
  col += mix(tealCol, copperCol, smoothstep(-0.6, 0.6, normal.x)) * fresnel * 0.14;

  // Colorful iridescent liquid flow following the mouse
  float shimmer = smoothstep(0.2, 0.9, h) * 0.65 + 0.35;
  col += (wakeColor / max(1.0, wakeEnergy * 0.9)) * shimmer * 0.30;
  col += wakeColor * specCopper * 0.18;

  // Gentle vignette so foreground editorial typography stays effortless to read
  float vig = smoothstep(1.38, 0.25, length(vUv - 0.5));
  col *= mix(0.58, 0.98, vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function LiquidMetalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setUseFallback(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      setUseFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setUseFallback(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setUseFallback(true);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTrail = gl.getUniformLocation(program, "uTrail[0]");
    const uTrailStrength = gl.getUniformLocation(program, "uTrailStrength");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    // Smooth chained trail points following the mouse cursor
    const trail = new Float32Array(TRAIL_COUNT * 2);
    for (let i = 0; i < TRAIL_COUNT; i += 1) {
      trail[i * 2] = 0.5;
      trail[i * 2 + 1] = 0.5;
    }

    let pointerX = 0.5;
    let pointerY = 0.5;
    let targetStrength = 0;
    let trailStrength = 0;
    let lastMoveTime = 0;
    let hasMovedOnce = false;

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== "mouse") return;
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = 1.0 - e.clientY / Math.max(window.innerHeight, 1);

      if (!hasMovedOnce) {
        hasMovedOnce = true;
        for (let i = 0; i < TRAIL_COUNT; i += 1) {
          trail[i * 2] = nx;
          trail[i * 2 + 1] = ny;
        }
      }

      pointerX = nx;
      pointerY = ny;
      targetStrength = 1;
      lastMoveTime = performance.now();
    };

    const onPointerLeave = () => {
      targetStrength = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    let rafId = 0;
    let scrollTimeout = 0;
    let paused = false;
    const startTime = performance.now();

    const drawFrame = (elapsed: number, now: number) => {
      // Gently fade the colorful wake when the cursor rests
      if (now - lastMoveTime > 900) {
        targetStrength = 0;
      }
      trailStrength += (targetStrength - trailStrength) * 0.055;

      // Head glides toward cursor; each trailing node follows the previous like liquid silk
      trail[0] += (pointerX - trail[0]) * 0.24;
      trail[1] += (pointerY - trail[1]) * 0.24;
      for (let i = 1; i < TRAIL_COUNT; i += 1) {
        const follow = 0.32 - i * 0.012;
        const idx = i * 2;
        const prevIdx = (i - 1) * 2;
        trail[idx] += (trail[prevIdx] - trail[idx]) * follow;
        trail[idx + 1] += (trail[prevIdx + 1] - trail[idx + 1]) * follow;
      }

      gl.uniform1f(uTime, elapsed);
      gl.uniform2fv(uTrail, trail);
      gl.uniform1f(uTrailStrength, trailStrength);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    if (reducedMotion) {
      drawFrame(1.2, performance.now());
    } else {
      const loop = (now: number) => {
        if (paused) return;

        drawFrame((now - startTime) * 0.001, now);
        rafId = window.requestAnimationFrame(loop);
      };

      const pauseWhileScrolling = () => {
        paused = true;
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(scrollTimeout);
        scrollTimeout = window.setTimeout(() => {
          paused = false;
          rafId = window.requestAnimationFrame(loop);
        }, 140);
      };

      rafId = window.requestAnimationFrame(loop);
      window.addEventListener("scroll", pauseWhileScrolling, { passive: true });

      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(scrollTimeout);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("mouseleave", onPointerLeave);
        window.removeEventListener("scroll", pauseWhileScrolling);
        if (buffer) gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      };
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div className={styles.webglStage} aria-hidden="true">
      {useFallback ? (
        <Image
          src="/images/about-sculpture.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.fallbackImage}
        />
      ) : (
        <canvas ref={canvasRef} className={styles.webglCanvas} />
      )}
      <div className={styles.webglScrim} />
    </div>
  );
}
