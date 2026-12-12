// Genera los gráficos retro (pantalla CRT ámbar) del README.
// Uso: node tools/build-assets.mjs   → escribe los SVG en assets/
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
mkdirSync(OUT, { recursive: true });

const C = {
  bezel: "#1c1812",
  bezelEdge: "#3a3024",
  screenIn: "#2a1a04",
  screenOut: "#0b0702",
  amber: "#ffb000",
  amberSoft: "#ffcf70",
  amberDim: "#b8872f",
  ink: "#140d02",
};
const FONT = `'Courier New', 'Lucida Console', ui-monospace, monospace`;

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Marco de monitor + pantalla con brillo, scanlines y viñeta.
function crt({ w, h, body, css = "", label = "JUDAS-OS" }) {
  const sx = 22, sy = 22, sw = w - 44, sh = h - 58;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">
<title>${label}</title>
<defs>
  <radialGradient id="scr" cx="50%" cy="45%" r="75%">
    <stop offset="0" stop-color="${C.screenIn}"/>
    <stop offset="1" stop-color="${C.screenOut}"/>
  </radialGradient>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
    <rect width="4" height="2" fill="#000" opacity=".28"/>
  </pattern>
  <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.amber}" stop-opacity="0"/>
    <stop offset=".5" stop-color="${C.amber}" stop-opacity=".07"/>
    <stop offset="1" stop-color="${C.amber}" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="vig" cx="50%" cy="50%" r="70%">
    <stop offset=".65" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".6"/>
  </radialGradient>
  <filter id="glow" x="-10%" y="-30%" width="120%" height="160%">
    <feGaussianBlur stdDeviation="2.2" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <clipPath id="clip"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="18"/></clipPath>
</defs>
<style>
  text { font-family: ${FONT}; fill: ${C.amber}; }
  .soft { fill: ${C.amberSoft}; }
  .dim { fill: ${C.amberDim}; }
  .ink { fill: ${C.ink}; font-weight: 700; }
  .b { font-weight: 700; }
  .screen { animation: flicker 6s infinite steps(1); }
  .sweep { animation: sweep 7s linear infinite; }
  .cur { animation: blink 1s steps(1) infinite; }
  @keyframes flicker { 0%,100% { opacity: 1 } 47% { opacity: .93 } 48% { opacity: 1 } 81% { opacity: .96 } 82% { opacity: 1 } }
  @keyframes sweep { from { transform: translateY(-120px) } to { transform: translateY(${h + 40}px) } }
  @keyframes blink { 50% { opacity: 0 } }
  @keyframes on { to { opacity: 1 } }
  ${css}
  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; opacity: 1 !important; }
    .sweep { display: none; }
  }
</style>
<rect width="${w}" height="${h}" rx="28" fill="${C.bezel}" stroke="${C.bezelEdge}" stroke-width="2"/>
<g clip-path="url(#clip)">
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="url(#scr)"/>
  <g class="screen" filter="url(#glow)">${body}</g>
  <rect class="sweep" x="${sx}" y="0" width="${sw}" height="120" fill="url(#bar)"/>
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="url(#scan)"/>
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="url(#vig)"/>
</g>
<text x="${sx + 6}" y="${h - 13}" font-size="12" class="dim b" letter-spacing="3">${label}</text>
<circle cx="${w - 44}" cy="${h - 18}" r="4" fill="${C.amber}" opacity=".9"/>
<text x="${w - 56}" y="${h - 13}" font-size="11" class="dim" text-anchor="end" letter-spacing="2">PWR</text>
</svg>
`;
}

// Fuente de píxeles 5x7 para el rótulo grande.
const GLYPHS = {
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
};
function pixelWord(word, x, y, px) {
  let out = "";
  [...word].forEach((ch, i) => {
    const ox = x + i * px * 6;
    GLYPHS[ch].forEach((row, r) =>
      [...row].forEach((bit, c) => {
        if (bit === "1")
          out += `<rect x="${ox + c * px}" y="${y + r * px}" width="${px - 2}" height="${px - 2}"/>`;
      })
    );
  });
  return `<g fill="${C.amber}">${out}</g>`;
}

// ── 1. Cabecera: secuencia de arranque ─────────────────────────────
{
  const w = 960, h = 430;
  const lines = [
    ["dim", "JUDAS-OS v2.6  ·  (C) 1986-2026  ·  MEDELLÍN, COLOMBIA"],
    ["", "CHEQUEO DE MEMORIA ............... 640K OK"],
    ["", "CARGANDO rust.sys ..................... OK"],
    ["", "CARGANDO webs_para_negocios.exe ....... OK"],
    ["", "CARGANDO paginas_regalo.dll ........... OK"],
    ["soft", "C:\\&gt; whoami"],
    ["b", "DESARROLLADOR FULL STACK  ·  RUSTACEAN"],
  ];
  const t0 = 0.9, step = 0.45;
  let body = pixelWord("JUDAS", 64, 58, 13);
  body += `<text x="490" y="84" font-size="15" class="dim" letter-spacing="2">SISTEMA LISTO</text>`;
  body += `<text x="490" y="118" font-size="26" class="b">HAGO WEBS QUE</text>`;
  body += `<text x="490" y="150" font-size="26" class="b">TRABAJAN POR TI</text>`;
  body += `<rect x="490" y="166" width="380" height="2" fill="${C.amberDim}"/>`;
  let css = `.l { opacity: 0; animation: on .01s steps(1) forwards; }`;
  lines.forEach(([cls, txt], i) => {
    const y = 214 + i * 24;
    css += `\n  .l${i} { animation-delay: ${(t0 + i * step).toFixed(2)}s; }`;
    body += `<text x="64" y="${y}" font-size="17" class="l l${i} ${cls}">${txt}</text>`;
  });
  const yEnd = 214 + lines.length * 24;
  css += `\n  .l${lines.length} { animation-delay: ${(t0 + lines.length * step).toFixed(2)}s; }`;
  body += `<g class="l l${lines.length}"><text x="64" y="${yEnd}" font-size="17" class="soft">C:\\&gt;</text><rect class="cur" x="124" y="${yEnd - 15}" width="11" height="18" fill="${C.amber}"/></g>`;
  writeFileSync(join(OUT, "boot.svg"), crt({ w, h, body, css, label: "JUDAS-OS · PANTALLA 1" }));
}

// ── 2. Herramientas: listado tipo DIR ──────────────────────────────
{
  const groups = [
    ["LENGUAJES", ["RUST", "C", "C++", "TYPESCRIPT", "JAVASCRIPT", "PYTHON", "PHP"]],
    ["WEB", ["HTML", "CSS", "SASS", "TAILWIND", "ASTRO", "NODE.JS"]],
    ["DATOS", ["POSTGRESQL", "MYSQL", "MARIADB", "MONGODB", "FIREBASE", "DRIZZLE"]],
    ["INFRA", ["CLOUDFLARE", "DOCKER", "GIT", "LINUX", "BASH"]],
    ["OTROS", ["GTK", "UNITY"]],
  ];
  const total = groups.reduce((n, [, items]) => n + items.length, 0);
  const w = 960, rowH = 40, top = 104;
  const h = top + groups.length * rowH + 96;
  let body = `<text x="56" y="66" font-size="18" class="soft">C:\\&gt; DIR /HERRAMIENTAS</text>`;
  groups.forEach(([label, items], i) => {
    const y = top + i * rowH;
    body += `<rect x="56" y="${y - 20}" width="150" height="28" fill="${C.amber}"/>`;
    body += `<text x="68" y="${y}" font-size="16" class="ink" letter-spacing="1">${label}</text>`;
    body += `<text x="230" y="${y}" font-size="17" >${esc(items.join(" · "))}</text>`;
  });
  const yF = top + groups.length * rowH + 12;
  body += `<text x="56" y="${yF}" font-size="16" class="dim">${total} ARCHIVO(S)  ·  100% HECHO A MANO</text>`;
  body += `<text x="56" y="${yF + 30}" font-size="18" class="soft">C:\\&gt;</text><rect class="cur" x="118" y="${yF + 15}" width="11" height="18" fill="${C.amber}"/>`;
  writeFileSync(join(OUT, "tools.svg"), crt({ w, h, body, label: "JUDAS-OS · PANTALLA 2" }));
}

// ── 3. Pie: llamada a la acción ────────────────────────────────────
{
  const w = 960, h = 190;
  let body = `<text x="480" y="80" font-size="26" class="b" text-anchor="middle">¿TU NEGOCIO NECESITA PÁGINA WEB?</text>`;
  body += `<text x="480" y="118" font-size="18" class="soft cur" text-anchor="middle">&gt;&gt; PRESIONA CUALQUIER BOTÓN DE ABAJO PARA CONTINUAR &lt;&lt;</text>`;
  writeFileSync(join(OUT, "footer.svg"), crt({ w, h, body, label: "JUDAS-OS · FIN DE LA TRANSMISIÓN" }));
}

console.log("SVG generados en", OUT);
