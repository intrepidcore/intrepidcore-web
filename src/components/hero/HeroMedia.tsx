"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Fond de l'ouverture. Trois niveaux, du plus sûr au plus riche :
 * 1. l'image fixe, légèrement floutée : toujours présente, affichée tout de suite ;
 * 2. la vidéo commandée, quand ses fichiers sont fournis (sans son, en boucle) ;
 * 3. à défaut de vidéo, l'image animée par un petit programme WebGL : flou
 *    gaussien et ondulation lente.
 * Avec la réduction des animations, ou si WebGL manque, l'image fixe reste seule.
 * Remplacer l'image par la vidéo : renseigner `video` là où le composant est utilisé.
 */
export type HeroVideo = {
  /** Vidéo ordinateur, WebM (AV1 ou VP9). */
  webm?: string;
  /** Vidéo ordinateur, MP4 (H.264), pour Safari. */
  mp4: string;
  /** Vidéo portrait pour téléphone, MP4. */
  mobileMp4?: string;
  /** Image d'affiche, affichée avant la lecture. */
  poster: string;
};

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
uniform sampler2D u_tex;uniform vec2 u_res;uniform vec2 u_img;uniform float u_t;varying vec2 v;
vec2 cover(vec2 uv){float rs=u_res.x/u_res.y,is=u_img.x/u_img.y;
 if(rs>is){uv.y=(uv.y-.5)*is/rs+.5;}else{uv.x=(uv.x-.5)*rs/is+.5;}return uv;}
void main(){
 vec2 uv=cover(v);
 float t=u_t;
 uv+=.010*vec2(sin(uv.y*5.2+t*.31),cos(uv.x*4.6+t*.27));
 uv+=.005*vec2(sin((uv.x+uv.y)*9.+t*.47),cos((uv.x-uv.y)*8.+t*.41));
 uv=(uv-.5)*.94+.5+.015*vec2(sin(t*.07),cos(t*.05));
 vec3 c=vec3(0.);float w=0.;
 for(int i=-2;i<=2;i++){for(int j=-2;j<=2;j++){
  float k=exp(-float(i*i+j*j)/4.5);c+=k*texture2D(u_tex,uv+vec2(float(i),float(j))*.0032).rgb;w+=k;}}
 c/=w;
 float glow=.05*sin(t*.2+uv.x*3.);c+=glow*vec3(.85,.95,1.);
 gl_FragColor=vec4(c,1.);}`;

function startShader(canvas: HTMLCanvasElement, src: string, onReady: () => void) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sh = (type: number, s: string) => {
    const o = gl.createShader(type)!;
    gl.shaderSource(o, s);
    gl.compileShader(o);
    return o;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, "u_res");
  const uImg = gl.getUniformLocation(prog, "u_img");
  const uT = gl.getUniformLocation(prog, "u_t");

  let raf = 0;
  let running = false;
  let ready = false;
  let last = 0;
  const t0 = performance.now();
  const img = new window.Image();
  img.decoding = "async";
  img.onload = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform2f(uImg, img.naturalWidth, img.naturalHeight);
    ready = true;
    if (running) loop(performance.now());
  };
  img.src = src;

  const resize = () => {
    // Rendu à résolution réduite : l'image est floue, la finesse ne sert à rien.
    const scale = window.innerWidth < 768 ? 0.45 : 0.6;
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  resize();

  let first = true;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return; // 30 images par seconde suffisent à un mouvement lent
    last = now;
    gl.uniform1f(uT, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (first) {
      first = false;
      onReady();
    }
  };
  return {
    play() {
      if (running) return;
      running = true;
      if (ready) raf = requestAnimationFrame(loop);
    },
    pause() {
      running = false;
      cancelAnimationFrame(raf);
    },
    resize,
    destroy() {
      cancelAnimationFrame(raf);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export function HeroMedia({ image, texture, video, alt }: { image: string; texture: string; video?: HeroVideo; alt: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"image" | "shader" | "video">("image");
  const [live, setLive] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return;
    const id = requestAnimationFrame(() => setMode(video ? "video" : "shader"));
    return () => cancelAnimationFrame(id);
  }, [video]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || mode === "image") return;
    let ctl: ReturnType<typeof startShader> = null;
    if (mode === "shader" && canvasRef.current) {
      ctl = startShader(canvasRef.current, texture, () => setLive(true));
      if (!ctl) {
        const id = requestAnimationFrame(() => setMode("image"));
        return () => cancelAnimationFrame(id);
      }
    }
    let inView = true;
    const sync = () => {
      const on = inView && !document.hidden;
      if (ctl) {
        if (on) ctl.play();
        else ctl.pause();
      }
      const v = videoRef.current;
      if (v) {
        if (on) v.play().catch(() => undefined);
        else v.pause();
      }
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const onResize = () => ctl?.resize();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("resize", onResize);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("resize", onResize);
      ctl?.destroy();
    };
  }, [mode, texture]);

  return (
    <div ref={wrap} aria-hidden className="absolute inset-0 overflow-hidden bg-paper-2">
      <Image src={image} alt={alt} fill priority sizes="100vw" className="scale-[1.06] object-cover blur-[6px]" />
      {mode === "shader" ? (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full transition-opacity duration-1000"
          style={{ opacity: live ? 1 : 0 }}
        />
      ) : null}
      {mode === "video" && video ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000"
          style={{ opacity: live ? 1 : 0 }}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          poster={video.poster}
          onPlaying={() => setLive(true)}
        >
          {video.mobileMp4 ? <source src={video.mobileMp4} type="video/mp4" media="(max-width: 767px)" /> : null}
          {video.webm ? <source src={video.webm} type="video/webm" /> : null}
          <source src={video.mp4} type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}
