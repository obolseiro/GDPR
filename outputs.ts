import { zipSync, strToU8 } from "fflate";
import { paint, type Art } from "./render";
import { snapshot, frame, type Scene } from "./studio";
import { tones, hex } from "./finish";
import { capsuleBackdrop } from "./palettes";

export function saveFile(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function project(scene: Scene) {
  saveFile(
    new Blob([JSON.stringify({ version: 1, ...scene }, null, 2)], {
      type: "application/json",
    }),
    "gradient.gdpr",
  );
}
export function codeFor({ art, size: [w, h] }: Scene, mode: string): string {
  const colors = tones(art).map(hex);
  if (mode === "JSON") {
    const tokens = (list: string[]) =>
      Object.fromEntries(
        list.map((c, i) => ["color-" + (i + 1), { $type: "color", $value: c }]),
      );
    const theme = (exposure: number) =>
      tokens(tones({ ...art, fx: { ...art.fx, exposure } }).map(hex));
    return JSON.stringify(
      { ...tokens(colors), light: theme(48), dark: theme(-48) },
      null,
      2,
    );
  }
  const start = (art.x + 0.5) * 100,
    top = (art.y + 0.5) * 100;
  const css =
    art.style === 7
      ? "radial-gradient(ellipse 61% 61% at " +
        start +
        "% " +
        top +
        "%, " +
        colors.join(", ") +
        ")"
      : "linear-gradient(" +
        ((art.angle + 90) % 360) +
        "deg, " +
        colors.join(", ") +
        ")";
  if (mode === "CSS") return "background: " + css + ";";
  if (mode === "Tailwind") return "bg-[" + css.replaceAll(" ", "_") + "]";
  if (mode === "React")
    return (
      'export default function Gradient() {\n  return <div style={{width:"100%", aspectRatio:"' +
      w +
      "/" +
      h +
      '", background:"' +
      css +
      '"}} />\n}'
    );
  if (mode === "HTML")
    return `<style>
.gdpr-art {width:100%;aspect-ratio:${w}/${h};background:${css};background-size:170% 170%;animation:gdpr-pan ${art.fx?.duration ?? 6}s ease-in-out infinite alternate}
.gdpr-embed input:checked ~ .gdpr-art{animation-play-state:paused}
@keyframes gdpr-pan {from{background-position:0% 50%}to{background-position:100% 50%}}
@media(prefers-reduced-motion:reduce){.gdpr-embed .gdpr-art{animation:none;background-size:cover}.gdpr-embed :is(label,input){display:none}}
</style>
<div class="gdpr-embed"><input type="checkbox" aria-label="Pause" id="gdpr-pause"><label for="gdpr-pause">Pause</label><div class="gdpr-art"></div></div>`;
  const dx = Math.cos((art.angle * Math.PI) / 180),
    dy = Math.sin((art.angle * Math.PI) / 180);
  if (mode === "WebGL")
    return `<!doctype html><meta charset="utf-8"><canvas width="${Math.min(1600, w)}" height="${Math.round((Math.min(1600, w) * h) / w) || 1}" style="max-width:100%"></canvas>
<script>
const canvas=document.querySelector("canvas"), gl=canvas.getContext("webgl2");
if(!gl) throw Error("WebGL 2 required");
const program=gl.createProgram();
function attach(type,source){
 const shader=gl.createShader(type);
 gl.shaderSource(shader,source);
 gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
 gl.attachShader(program,shader);
}
attach(gl.VERTEX_SHADER,"#version 300 es\\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0,0.0,1.0);}");
attach(gl.FRAGMENT_SHADER,${JSON.stringify("#version 300 es\nprecision highp float;out vec4 color;uniform vec2 size;\n" + codeFor({ art, size: [w, h] }, "GLSL") + "\nvoid main(){vec2 uv=gl_FragCoord.xy/size;color=vec4(gradient(vec2(uv.x,1.0-uv.y)),1.0);}")});
gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
gl.uniform2f(gl.getUniformLocation(program,"size"),canvas.width,canvas.height);
gl.drawArrays(gl.TRIANGLES,0,3);
</script>`;
  if (mode === "GLSL")
    return (
      "vec3 gradient(vec2 uv) {\n  float t = clamp(" +
      (art.style === 7
        ? "length(uv-vec2(" +
          [start / 100, top / 100].map((a) => a.toFixed(6)) +
          "))*1.65"
        : "0.5 + dot(uv-0.5,vec2(" +
          dx.toFixed(6) +
          "," +
          dy.toFixed(6) +
          "))/" +
          (Math.abs(dx) + Math.abs(dy)).toFixed(6)) +
      ",0.0,1.0);\n  vec3 c=vec3(0.0); float sum=0.0;\n" +
      tones(art)
        .map(
          (c, i) =>
            "  {float d=(t-" +
            (i / 4).toFixed(2) +
            ")/" +
            (0.16 * (0.42 + 0.011 * art.soft)).toFixed(6) +
            ";float a=exp(-d*d); c+=a*vec3(" +
            c.map((v) => (v / 255).toFixed(5)) +
            "); sum+=a;}",
        )
        .join("\n") +
      "\n  return c/sum;\n}"
    );
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    w +
    " " +
    h +
    '">';
  if (art.style === 9) {
    const count = art.bands || 10,
      pitch = 1 - art.flow * 0.0067,
      width = (0.678 * w) / (1 + (count - 1) * pitch),
      height = 0.66 * h;
    const bg =
      art.background === -1
        ? capsuleBackdrop(art.fx?.stops ?? art.colors)
        : "#" + art.background.toString(16).padStart(6, "0");
    return (
      svg +
      (art.fx?.alpha
        ? ""
        : '<rect width="100%" height="100%" fill="' + bg + '"/>') +
      Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1),
          p = t * (colors.length - 1),
          j = Math.floor(p),
          stops = tones(art);
        const color = hex(
          stops[j].map((v, k) => v + ((stops[j + 1]?.[k] ?? v) - v) * (p - j)),
        );
        return (
          '<rect x="' +
          ((0.161 + art.x) * w + i * width * pitch) +
          '" y="' +
          (0.17 +
            art.y +
            0.09 * art.ripple * Math.sin(art.seed + t * 2 * Math.PI)) *
            h +
          '" width="' +
          width +
          '" height="' +
          height +
          '" rx="' +
          (Math.min(width, height) * art.soft) / 200 +
          '" fill="' +
          color +
          '"/>'
        );
      }).join("") +
      "</svg>"
    );
  }
  const tag = art.style === 7 ? "radialGradient" : "linearGradient";
  const attr =
    art.style === 7
      ? 'cx="' + start + '%" cy="' + top + '%" r="61%"'
      : 'x1="' +
        (0.5 - dx * 0.5) +
        '" y1="' +
        (0.5 - dy * 0.5) +
        '" x2="' +
        (0.5 + dx * 0.5) +
        '" y2="' +
        (0.5 + dy * 0.5) +
        '"';
  return (
    svg +
    "<defs><" +
    tag +
    ' id="a" ' +
    attr +
    ">" +
    colors
      .map(
        (c, i) =>
          '<stop offset="' +
          i / (colors.length - 1) +
          '" stop-color="' +
          c +
          '"/>',
      )
      .join("") +
    "</" +
    tag +
    '></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>'
  );
}
export async function batch(
  scene: Scene,
  mode: string,
  fps: number,
  progress: (p: number) => void,
  signal: AbortSignal,
) {
  const {
    art,
    size: [w, h],
  } = scene;
  const archive: Record<string, Uint8Array> = {};
  const frames: string[] = [];
  const wall = mode === "wallpaper" || mode === "wallpack";
  const loop = mode === "GIF" || mode === "frames" || wall;
  const count = loop ? fps * (art.fx?.duration ?? 6) : mode === "sizes" ? 3 : 2;
  const c = document.createElement("canvas");
  const scale = Math.min(1, (mode === "GIF" ? 480 : 960) / Math.max(w, h));
  const width = Math.max(1, Math.round(w * scale)),
    height = Math.max(1, Math.round(h * scale));
  const encoder = mode === "GIF" ? await import("gifenc") : null;
  const gif = encoder?.GIFEncoder();
  for (let i = 0; i < count; i++) {
    signal.throwIfAborted();
    if (loop) {
      const value = frame(art, (i / count) * 2 * Math.PI);
      if (wall) {
        paint(c, value, width, height, undefined, 180);
        frames.push(c.toDataURL("image/webp", 0.83));
      } else if (gif && encoder) {
        paint(c, value, width, height, undefined, 144);
        const data = c.getContext("2d")!.getImageData(0, 0, width, height).data;
        const palette = encoder.quantize(data, 128);
        gif.writeFrame(encoder.applyPalette(data, palette), width, height, {
          palette,
          delay:
            Math.round(((i + 1) * 100) / fps) * 10 -
            Math.round((i * 100) / fps) * 10,
        });
      } else
        archive[String(i).padStart(4, "0") + ".png"] = new Uint8Array(
          await (
            await snapshot(value, width, height, "image/png", 1)
          ).arrayBuffer(),
        );
    } else {
      const [x, y] =
        mode === "sizes"
          ? [
              [1920, 1080],
              [1080, 1080],
              [1080, 1920],
            ][i]
          : [w, h];
      const value =
        mode === "sizes"
          ? art
          : { ...art, fx: { ...art.fx, exposure: i ? -48 : 48 } };
      archive[
        (mode === "sizes" ? x + "x" + y : i ? "dark" : "light") + ".png"
      ] = new Uint8Array(
        await (await snapshot(value, x, y, "image/png", 1)).arrayBuffer(),
      );
    }
    progress(Math.round(((i + 1) * 100) / count));
    await new Promise((r) => setTimeout(r, 0));
  }
  signal.throwIfAborted();
  if (wall) {
    const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GDPR</title><style>body{margin:0;background:black;overflow:hidden}img{position:fixed;width:${art.style === 9 ? 100 : 108}%;height:${art.style === 9 ? 100 : 108}%;inset:${art.style === 9 ? 0 : -4}%;object-fit:cover;transition:transform .35s ease-out}@media(prefers-reduced-motion:reduce){img{transition:none}}</style><img alt=""><script>const frames=${JSON.stringify(frames)},img=document.querySelector('img'),reduced=matchMedia('(prefers-reduced-motion:reduce)');let last=-1,timer,paused=false,started=performance.now(),pauseAt=0;
const eco=new URLSearchParams(location.search).has("eco");
function draw(){
 clearTimeout(timer);
 if(document.hidden)return;
 const now=performance.now()-started;
 const i=reduced.matches?0:Math.floor(now*${fps}/1000)%frames.length;
 if(i!==last){last=i;img.src=frames[i]}
 if(!paused&&!reduced.matches)timer=setTimeout(draw,1000/(eco?Math.min(8,${fps}):${fps}));
}
document.onvisibilitychange=draw;
reduced.onchange=()=>{img.style.transform="";draw()};
onkeydown=e=>{if(e.code==="Space"&&!e.repeat){e.preventDefault();paused=!paused;if(paused){pauseAt=performance.now();clearTimeout(timer)}else{started+=performance.now()-pauseAt;draw()}}};
onpointermove=e=>{if(${art.style !== 9}&&!paused&&!eco&&!reduced.matches)img.style.transform='translate('+(e.clientX/innerWidth-.5)*6+'%,'+(e.clientY/innerHeight-.5)*6+'%)'};
draw();
</script>`;
    if (mode === "wallpaper") {
      saveFile(new Blob([html], { type: "text/html" }), "gdpr-wallpaper.html");
      return;
    }
    archive["index.html"] = strToU8(html);
    archive["eco.html"] = strToU8(
      '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=index.html?eco">',
    );
    archive["still.png"] = new Uint8Array(
      await (await snapshot(art, w, h, "image/png", 1)).arrayBuffer(),
    );
    archive["gradient.gdpr"] = strToU8(
      JSON.stringify({ version: 1, ...scene }),
    );
    signal.throwIfAborted();
  }
  if (gif) {
    gif.finish();
    saveFile(
      new Blob([new Uint8Array(gif.bytes())], { type: "image/gif" }),
      "gdpr.gif",
    );
  } else {
    if (mode === "sizes")
      archive["gradient.gdpr"] = strToU8(
        JSON.stringify({ version: 1, ...scene }),
      );
    saveFile(
      new Blob([new Uint8Array(zipSync(archive, { level: 0 }))]),
      "gdpr-" + mode + ".zip",
    );
  }
}
