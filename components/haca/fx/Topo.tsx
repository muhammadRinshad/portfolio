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

// Contour lines of a slowly drifting height field. The pointer raises a small hill,
// so nearby lines ring around it and light up.
const fragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;      // CSS pixels
uniform float uScale;   // CSS pixels per field unit (the viewport height)
uniform vec2 uMouse;    // CSS pixels, y up
uniform float uHover;   // 0..1, eased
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
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
    return v;
}

float field(vec2 p, vec2 m) {
    float t = uTime * 0.035;
    float n = fbm(p * 1.3 + vec2(t, t * 0.4)) * 0.75
            + fbm(p * 0.6 - vec2(t * 0.55, -t * 0.25) + 7.3) * 0.45;
    vec2 d = p - m;
    n += uHover * 0.2 * exp(-dot(d, d) / 0.018);
    return n;
}

void main() {
    vec2 px = vUv * uRes;
    vec2 p = px / uScale;
    vec2 m = uMouse / uScale;
    float e = 1.0 / uScale;           // one CSS pixel in field units
    const float N = 15.0;             // contour density

    float v  = field(p, m) * N;
    float vx = field(p + vec2(e, 0.0), m) * N;
    float vy = field(p + vec2(0.0, e), m) * N;
    float g = length(vec2(vx - v, vy - v)) + 1e-4;   // change per pixel

    float k = floor(v + 0.5);
    float major = step(mod(k, 5.0), 0.5);
    float dist = abs(fract(v + 0.5) - 0.5) / g;      // pixels to the nearest line
    float line = 1.0 - smoothstep(0.3 + major * 0.35, 1.2 + major * 0.45, dist);

    vec2 dm = p - m;
    float near = uHover * exp(-dot(dm, dm) / 0.05);

    vec2 c = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float vign = smoothstep(1.25, 0.2, length(c * vec2(0.8, 1.15)));
    float amt = clamp(uIntensity / 0.55, 0.6, 1.6);

    vec3 bg = vec3(0.102, 0.102, 0.114);
    // soft glow from the top, like the page's old gradient
    bg += uA * 0.10 * smoothstep(0.9, 0.0, length((vUv - vec2(0.5, 1.05)) * vec2(1.0, 1.6))) * amt;
    bg += uB * 0.05 * near;

    vec3 lineCol = mix(uA, uB, smoothstep(0.0, 1.0, vUv.x * 0.7 + vUv.y * 0.3));
    float alpha = (0.09 + 0.09 * major) * vign * amt + 0.42 * near;
    vec3 col = bg + mix(lineCol, vec3(0.75, 0.85, 1.0), near * 0.35) * line * alpha;
    gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * Topographic contour lines that drift slowly and bend around the pointer.
 * `fixed` covers the viewport behind the page and follows the section theme from
 * the store; otherwise it fills its parent and uses `theme`.
 */
export default function Topo({ fixed = false, theme = "blue" }: { fixed?: boolean; theme?: AuroraTheme }) {
    const wrapRef = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();

    useEffect(() => {
        const wrap = wrapRef.current;
        if (!wrap) return;

        let renderer: Renderer;
        try {
            renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 1.5), alpha: false, antialias: false });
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
                uScale: { value: 900 },
                uMouse: { value: [-9999, -9999] },
                uHover: { value: 0 },
                uA: { value: cur.a },
                uB: { value: cur.b },
                uIntensity: { value: cur.i },
            },
        });
        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        let w = 1, h = 1;
        const resize = () => {
            w = fixed ? window.innerWidth : wrap.clientWidth;
            h = fixed ? window.innerHeight : wrap.clientHeight;
            renderer.setSize(w, h);
            program.uniforms.uRes.value = [w, h];
            // Same line spacing everywhere: a tall section should not zoom the pattern in.
            program.uniforms.uScale.value = window.innerHeight;
            if (reduce) renderer.render({ scene: mesh });
        };
        resize();
        window.addEventListener("resize", resize);

        // Pointer in the canvas' own pixels, y up.
        const mouse = { x: w / 2, y: h / 2, tx: w / 2, ty: h / 2, hover: 0, thover: 0 };
        const onMove = (e: PointerEvent) => {
            const r = fixed ? { left: 0, top: 0 } : wrap.getBoundingClientRect();
            mouse.tx = e.clientX - r.left;
            mouse.ty = h - (e.clientY - r.top);
            if (mouse.thover === 0) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
            mouse.thover = 1;
        };
        const onLeave = () => (mouse.thover = 0);
        const onUp = (e: PointerEvent) => { if (e.pointerType !== "mouse") onLeave(); };
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onMove, { passive: true });
        window.addEventListener("pointerup", onUp, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);

        let visible = true;
        const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
        io.observe(wrap);

        let raf = 0;
        let last = performance.now();
        let time = 20; // start mid-drift so the first frame already looks settled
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
            const km = 1 - Math.pow(0.0005, dt);
            mouse.x += (mouse.tx - mouse.x) * km;
            mouse.y += (mouse.ty - mouse.y) * km;
            mouse.hover += (mouse.thover - mouse.hover) * (1 - Math.pow(0.05, dt));
            program.uniforms.uTime.value = time;
            program.uniforms.uMouse.value = [mouse.x, mouse.y];
            program.uniforms.uHover.value = mouse.hover;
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
            window.removeEventListener("pointerdown", onMove);
            window.removeEventListener("pointerup", onUp);
            document.documentElement.removeEventListener("pointerleave", onLeave);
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
                background: "radial-gradient(ellipse at 50% 20%, rgba(59,130,246,0.18) 0%, #1A1A1D 60%)",
            }}
        />
    );
}
