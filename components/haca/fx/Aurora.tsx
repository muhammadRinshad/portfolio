"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { Renderer, Program, Mesh, Triangle } from "ogl";
import { fx, THEMES, type AuroraTheme } from "./store";

const vertex = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec3 uA;
uniform vec3 uB;
uniform float uIntensity;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
}

void main() {
    vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float t = uTime * 0.045;
    vec2 m = (uMouse - 0.5) * 0.35;
    vec2 q = vec2(fbm(p * 1.3 + t + m), fbm(p * 1.3 - t + vec2(4.2, 1.3) - m));
    float n = fbm(p * 1.1 + q * 1.7 + vec2(t * 1.4, -t));
    float band = smoothstep(0.38, 0.9, n);
    vec3 col = mix(uA, uB, smoothstep(0.2, 0.85, q.x));
    float vign = smoothstep(1.3, 0.15, length(p * vec2(0.75, 1.1)));
    vec3 bg = vec3(0.102, 0.102, 0.114);
    gl_FragColor = vec4(bg + col * band * uIntensity * vign, 1.0);
}
`;

/**
 * Flowing WebGL light. `fixed` covers the viewport behind the page and follows
 * the section theme from the store; otherwise it fills its parent and uses `theme`.
 */
export default function Aurora({ fixed = false, theme = "blue" }: { fixed?: boolean; theme?: AuroraTheme }) {
    const wrapRef = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();

    useEffect(() => {
        const wrap = wrapRef.current;
        if (!wrap) return;

        let renderer: Renderer;
        try {
            renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 1) * 0.6, alpha: false, antialias: false });
        } catch {
            return; // No WebGL: the CSS gradient fallback stays visible.
        }
        const gl = renderer.gl;
        gl.clearColor(0.102, 0.102, 0.114, 1);
        const canvas = gl.canvas as HTMLCanvasElement;
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
        wrap.appendChild(canvas);

        const start = THEMES[fixed ? fx.theme : theme];
        const cur = { a: [...start.a], b: [...start.b], i: start.intensity };
        const program = new Program(gl, {
            vertex,
            fragment,
            uniforms: {
                uTime: { value: 0 },
                uRes: { value: [1, 1] },
                uMouse: { value: [0.5, 0.5] },
                uA: { value: cur.a },
                uB: { value: cur.b },
                uIntensity: { value: cur.i },
            },
        });
        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        const resize = () => {
            const w = fixed ? window.innerWidth : wrap.clientWidth;
            const h = fixed ? window.innerHeight : wrap.clientHeight;
            renderer.setSize(w, h);
            program.uniforms.uRes.value = [w, h];
        };
        resize();
        window.addEventListener("resize", resize);

        const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
        const onMove = (e: PointerEvent) => {
            mouse.tx = e.clientX / window.innerWidth;
            mouse.ty = 1 - e.clientY / window.innerHeight;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        let visible = true;
        const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
        io.observe(wrap);

        let raf = 0;
        let last = performance.now();
        let time = 12; // start mid-flow so the first frame already looks alive
        const frame = (now: number) => {
            raf = requestAnimationFrame(frame);
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            if (!visible || document.hidden) return;
            time += dt;
            const target = THEMES[fixed ? fx.theme : theme];
            const k = 1 - Math.pow(0.001, dt); // frame-rate independent easing
            for (let j = 0; j < 3; j++) {
                cur.a[j] += (target.a[j] - cur.a[j]) * k;
                cur.b[j] += (target.b[j] - cur.b[j]) * k;
            }
            cur.i += (target.intensity - cur.i) * k;
            mouse.x += (mouse.tx - mouse.x) * k;
            mouse.y += (mouse.ty - mouse.y) * k;
            program.uniforms.uTime.value = time;
            program.uniforms.uMouse.value = [mouse.x, mouse.y];
            program.uniforms.uIntensity.value = cur.i;
            renderer.render({ scene: mesh });
        };

        if (reduce) {
            program.uniforms.uTime.value = time;
            renderer.render({ scene: mesh });
        } else {
            raf = requestAnimationFrame(frame);
        }

        return () => {
            cancelAnimationFrame(raf);
            io.disconnect();
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onMove);
            canvas.remove();
            gl.getExtension("WEBGL_lose_context")?.loseContext();
        };
    }, [fixed, theme, reduce]);

    return (
        <div
            ref={wrapRef}
            aria-hidden="true"
            className={`${fixed ? "fixed" : "absolute"} inset-0 pointer-events-none overflow-hidden`}
            style={{
                zIndex: 0,
                background: "radial-gradient(ellipse at 50% 20%, rgba(59,130,246,0.22) 0%, #1A1A1D 60%)",
            }}
        />
    );
}
