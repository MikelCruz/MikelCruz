// Genera los SVG animados del README (tema claro y oscuro) a partir de datos/*.json.
// Uso: node scripts/generar.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const raiz = new URL('..', import.meta.url).pathname;
const leer = (f) => JSON.parse(readFileSync(`${raiz}datos/${f}`, 'utf8'));
const avatar = leer('avatar.json');
const gh = leer('github.json');
const perfil = leer('perfil.json');

const TEMAS = {
  oscuro: { fondo: '#0d1117', borde: '#3d444d', vacio: '#161b22', texto: '#f0f6fc', suave: '#9198a1', ac: '#7dd3fc', niveles: ['#161b22', '#0c4a6e', '#0369a1', '#0ea5e9', '#7dd3fc'], avatar: { linea: '#0ea5e9', cara: '#e0f2fe' } },
  claro: { fondo: '#ffffff', borde: '#d1d9e0', vacio: '#eff2f5', texto: '#1f2328', suave: '#59636e', ac: '#0284c7', niveles: ['#eff2f5', '#bae6fd', '#7dd3fc', '#0ea5e9', '#0369a1'], avatar: { linea: '#0284c7', cara: '#bae6fd' } },
};
const W = 900;
const FUENTE = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';

// Aleatorio con semilla: el SVG sale igual en cada ejecución.
let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
const r1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const marco = (t, h, estilo, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" font-family="${FUENTE}">
<style>${estilo}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${h - 1}" rx="12" fill="${t.fondo}" stroke="${t.borde}"/>
${cuerpo}
</svg>`;

// Título de sección al estilo terminal: ■ nombre  comando
const titulo = (t, nombre, comando, extra = '') => `<rect x="24" y="27" width="9" height="9" rx="2" fill="${t.ac}"/>
<text x="42" y="36" font-size="15" font-weight="700" fill="${t.texto}">${nombre}</text>
<text x="${52 + nombre.length * 9}" y="36" font-size="13" fill="${t.suave}">${esc(comando)}</text>${extra}`;

// ── Cabecera: el avatar se forma con puntos y el nombre parpadea hasta fijarse ──
const LETRAS = {
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  I: ['111', '010', '010', '010', '010', '010', '111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
};

function cabecera(t) {
  semilla = 7;
  const celda = 3.7, ax = 34, ay = 22;
  let pix = '';
  avatar.px.forEach((v, i) => {
    if (!v) return;
    const x = (i % avatar.w) * celda + ax, y = Math.floor(i / avatar.w) * celda + ay;
    const color = v === 2 ? t.avatar.linea : t.avatar.cara;
    const dx = r1((azar() - 0.5) * 420), dy = r1((azar() - 0.5) * 320);
    const retraso = r1(0.2 + (i / avatar.px.length) * 1.1 + azar() * 0.5);
    pix += `<rect x="${r1(x)}" y="${r1(y)}" width="3.1" height="3.1" rx=".6" fill="${color}" class="p" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${retraso}s"/>`;
  });

  const c = 15, hueco = 3, nx0 = 340, ny0 = 58;
  let nombre = '', col = 0;
  for (const letra of 'MIKEL') {
    const filas = LETRAS[letra];
    filas.forEach((fila, f) => [...fila].forEach((b, k) => {
      const x = nx0 + (col + k) * (c + hueco), y = ny0 + f * (c + hueco);
      nombre += `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="3" class="${b === '1' ? 'on' : 'off'}" style="animation-delay:${r1(1.4 + azar() * 0.9)}s"/>`;
    }));
    col += filas[0].length + 1;
  }

  const estilo = `
  .p{opacity:0;animation:llega .9s cubic-bezier(.2,.8,.2,1) forwards}
  @keyframes llega{from{opacity:0;transform:translate(var(--dx),var(--dy))}to{opacity:1;transform:translate(0,0)}}
  .on,.off{fill:${t.vacio}}
  .on{animation:enciende 1.1s steps(1) forwards}
  .off{animation:parpadea 1.1s steps(1) forwards}
  @keyframes enciende{0%{fill:${t.vacio}}20%{fill:${t.ac}}40%{fill:${t.vacio}}60%{fill:${t.ac}}75%{fill:${t.vacio}}100%{fill:${t.ac}}}
  @keyframes parpadea{0%{fill:${t.vacio}}25%{fill:${t.niveles[1]}}50%{fill:${t.vacio}}70%{fill:${t.niveles[2]}}100%{fill:${t.vacio}}}
  .tapa{animation:escribe 1.6s steps(44) 2.6s forwards}
  @keyframes escribe{to{transform:translateX(560px)}}
  .lugar{opacity:0;animation:aparece .4s ease 4.2s forwards}
  @keyframes aparece{to{opacity:1}}`;
  return marco(t, 320, estilo, `<g>${pix}</g><g>${nombre}</g>
<text x="${nx0}" y="232" font-size="17" fill="${t.texto}">${esc(perfil.lema)}</text>
<rect class="tapa" x="${nx0 - 2}" y="212" width="560" height="28" fill="${t.fondo}"/>
<g class="lugar"><rect x="${nx0}" y="254" width="9" height="9" rx="2" fill="${t.ac}"/><text x="${nx0 + 18}" y="263" font-size="13" fill="${t.suave}">${esc(perfil.ubicacion)}</text></g>`);
}

// ── Sobre mí: trayectoria como git log --graph; cada commit aparece en orden ──
function sobreMi(t) {
  const fila = 34, y0 = 70;
  const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(16).padStart(7, '0').slice(0, 7);
  const lineas = perfil.hitos.map(([cuando, texto], i) => {
    const y = y0 + i * fila;
    const head = i === 0 ? `<tspan fill="${t.ac}">(HEAD → main) </tspan>` : '';
    return `<g class="c" style="animation-delay:${r1(0.3 + i * 0.35)}s">
<circle cx="40" cy="${y}" r="6" fill="${t.fondo}" stroke="${t.ac}" stroke-width="2.5"/>
<text x="62" y="${y + 5}" font-size="13" fill="${t.ac}">${hash(texto)}</text>
<text x="132" y="${y + 5}" font-size="14" fill="${t.texto}">${head}${esc(texto)}</text>
<text x="${W - 28}" y="${y + 5}" font-size="12" text-anchor="end" fill="${t.suave}">${esc(cuando)}</text></g>`;
  }).join('');
  const h = y0 + perfil.hitos.length * fila;
  const estilo = `
  .c{opacity:0;animation:entra .5s ease forwards}
  @keyframes entra{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
  .rama{stroke-dasharray:${h};stroke-dashoffset:${h};animation:dibuja ${r1(0.4 + perfil.hitos.length * 0.35)}s linear .2s forwards}
  @keyframes dibuja{to{stroke-dashoffset:0}}`;
  return marco(t, h, estilo, `${titulo(t, 'about', 'git log --graph --oneline')}
<line class="rama" x1="40" y1="${y0}" x2="40" y2="${y0 + (perfil.hitos.length - 1) * fila}" stroke="${t.ac}" stroke-width="2.5"/>${lineas}`);
}

// ── Stack: carrusel infinito de logos (Simple Icons, CC0) ──
const STACK = [
  ['javascript', 'JavaScript'], ['typescript', 'TypeScript'], ['react', 'React'], ['react', 'React Native'],
  ['redux', 'Redux'], ['nodedotjs', 'Node.js'], ['php', 'PHP'], ['mysql', 'MySQL'], ['html5', 'HTML'],
  ['css', 'CSS'], ['docker', 'Docker'], ['postman', 'Postman'], ['apple', 'macOS'],
];
const trazo = (n) => readFileSync(`${raiz}datos/iconos/${n}.svg`, 'utf8').match(/<path d="([^"]+)"/)[1];

function stack(t) {
  const paso = 112, y0 = 64, ancho = STACK.length * paso;
  const ficha = ([icono, nombre], i) => `<g transform="translate(${i * paso},${y0})">
<rect width="96" height="96" rx="10" fill="${t.vacio}" stroke="${t.borde}"/>
<path d="${trazo(icono)}" transform="translate(30,16) scale(1.5)" fill="${t.ac}"/>
<text x="48" y="80" font-size="11" text-anchor="middle" fill="${t.suave}">${nombre}</text></g>`;
  const fila = STACK.map(ficha).join('');
  const estilo = `
  .cinta{animation:rueda ${STACK.length * 2.2}s linear infinite}
  @keyframes rueda{to{transform:translateX(-${ancho}px)}}`;
  return marco(t, 184, estilo, `<defs>
<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="bordes"><rect width="${W}" height="184" fill="url(#fade)"/></mask></defs>
${titulo(t, 'stack', 'ls ~/stack | wc -l', `<text x="${52 + 5 * 9 + 160}" y="36" font-size="13" fill="${t.ac}">${STACK.length}</text>`)}
<g mask="url(#bordes)"><g class="cinta">${fila}<g transform="translate(${ancho},0)">${fila}</g></g></g>`);
}

// ── Stats: barras de cuadritos que crecen + reparto de lenguajes en cuadrícula 10×10 ──
function stats(t) {
  const datos = [['contribs', gh.contribuciones], ['repos', gh.repos], ['racha máx', gh.mejor], ['racha', gh.actual]];
  const maxLog = Math.log10(Math.max(...datos.map((d) => d[1]), 10));
  const base = 236, lado = 11, hueco = 3;
  let barras = '';
  datos.forEach(([nombre, valor], i) => {
    const n = Math.max(1, Math.round((Math.log10(valor + 1) / maxLog) * 12));
    const x = 40 + i * 92;
    for (let k = 0; k < n; k++) {
      for (let j = 0; j < 4; j++) {
        barras += `<rect class="b" x="${x + j * (lado + hueco)}" y="${base - (k + 1) * (lado + hueco)}" width="${lado}" height="${lado}" rx="2" fill="${t.niveles[k < n - 1 ? 3 : 4]}" style="animation-delay:${r1(0.2 + i * 0.15 + k * 0.05)}s"/>`;
      }
    }
    barras += `<text x="${x + 27}" y="${base - n * (lado + hueco) - 8}" font-size="13" font-weight="700" text-anchor="middle" fill="${t.texto}" class="b" style="animation-delay:${r1(0.4 + i * 0.15 + n * 0.05)}s">${valor.toLocaleString('es-ES')}</text>`;
    barras += `<text x="${x + 27}" y="${base + 20}" font-size="11" text-anchor="middle" fill="${t.suave}">${nombre}</text>`;
  });

  // Lenguajes: 100 cuadritos repartidos por porcentaje (los 5 primeros + «otros»).
  const total = gh.lenguajes.reduce((s, [, b]) => s + b, 0);
  const top = gh.lenguajes.slice(0, 5).map(([l, b]) => [l, b / total]);
  const resto = 1 - top.reduce((s, [, p]) => s + p, 0);
  if (resto > 0.005) top.push(['Otros', resto]);
  const colores = [t.niveles[4], t.niveles[3], t.niveles[2], t.niveles[1], t.suave, t.borde];
  const celdas = [];
  top.forEach(([, p], i) => { for (let k = 0; k < Math.round(p * 100); k++) celdas.push(i); });
  while (celdas.length < 100) celdas.push(top.length - 1);
  celdas.length = 100;
  const gx = 500, gy = 76;
  let rejilla = '';
  celdas.forEach((ci, k) => {
    rejilla += `<rect class="b" x="${gx + (k % 10) * 15}" y="${gy + Math.floor(k / 10) * 15}" width="12" height="12" rx="2" fill="${colores[ci]}" style="animation-delay:${r1(0.3 + k * 0.012)}s"/>`;
  });
  const leyenda = top.map(([l, p], i) => `<rect x="680" y="${gy + i * 24}" width="10" height="10" rx="2" fill="${colores[i]}"/>
<text x="698" y="${gy + 9 + i * 24}" font-size="12" fill="${t.texto}">${esc(l)}</text>
<text x="${W - 28}" y="${gy + 9 + i * 24}" font-size="12" text-anchor="end" fill="${t.suave}">${(p * 100).toFixed(1)}%</text>`).join('');
  const estilo = `.b{opacity:0;animation:sube .35s ease forwards}@keyframes sube{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`;
  return marco(t, 280, estilo, `${titulo(t, 'stats', 'gh api /users/MikelCruz')}
<text x="500" y="62" font-size="12" fill="${t.suave}">languages</text>${barras}${rejilla}${leyenda}`);
}

// ── Actividad: el mapa de contribuciones se revela con un barrido ──
function actividad(t) {
  const lado = 12, hueco = 3, x0 = 40, y0 = 66;
  const primero = new Date(gh.dias[0].fecha + 'T00:00:00Z').getUTCDay();
  let celdas = '';
  gh.dias.forEach((d, i) => {
    const pos = i + primero, col = Math.floor(pos / 7), fila = pos % 7;
    celdas += `<rect class="d" x="${x0 + col * (lado + hueco)}" y="${y0 + fila * (lado + hueco)}" width="${lado}" height="${lado}" rx="2" fill="${t.niveles[d.nivel]}" style="animation-delay:${r1(0.2 + col * 0.03)}s"/>`;
  });
  const estilo = `.d{opacity:0;animation:aparece .3s ease forwards}@keyframes aparece{to{opacity:1}}
  .barre{animation:barre 2s ease-in-out .2s forwards;opacity:.0}@keyframes barre{0%{opacity:.9;transform:translateX(0)}90%{opacity:.9}100%{opacity:0;transform:translateX(800px)}}`;
  const pie = y0 + 7 * (lado + hueco) + 22;
  return marco(t, pie + 16, estilo, `${titulo(t, 'streak', 'git log --since="1 year ago" | wc -l')}
${celdas}
<rect class="barre" x="${x0 - 6}" y="${y0 - 4}" width="4" height="${7 * (lado + hueco) + 6}" rx="2" fill="${t.ac}"/>
<text x="${x0}" y="${pie}" font-size="13" fill="${t.texto}"><tspan fill="${t.ac}" font-weight="700">${gh.contribuciones.toLocaleString('es-ES')}</tspan> contribuciones el último año · racha actual <tspan fill="${t.ac}" font-weight="700">${gh.actual} días</tspan> · récord ${gh.mejor} días</text>`);
}

// ── Proyectos: tarjetas de los repos destacados ──
function proyectos(t) {
  const lista = perfil.destacados.map((n) => gh.listaRepos.find((r) => r.nombre === n)).filter(Boolean);
  const cw = 412, ch = 96;
  const tarjetas = lista.map((r, i) => {
    const x = 28 + (i % 2) * (cw + 20), y = 60 + Math.floor(i / 2) * (ch + 16);
    const desc = r.descripcion ? (r.descripcion.length > 52 ? r.descripcion.slice(0, 50) + '…' : r.descripcion) : (r.web ? 'Demo online en Vercel' : 'Repositorio público');
    return `<g class="t" style="animation-delay:${r1(0.2 + i * 0.2)}s"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="8" fill="${t.vacio}" stroke="${t.borde}"/>
<text x="${x + 18}" y="${y + 30}" font-size="14" font-weight="700" fill="${t.ac}">${esc(r.nombre)}</text>
<text x="${x + 18}" y="${y + 54}" font-size="12" fill="${t.suave}">${esc(desc)}</text>
<circle cx="${x + 23}" cy="${y + 76}" r="5" fill="${t.ac}"/><text x="${x + 34}" y="${y + 80}" font-size="11" fill="${t.texto}">${esc(r.lenguaje || '—')}</text>
${r.web ? `<text x="${x + cw - 18}" y="${y + 80}" font-size="11" text-anchor="end" fill="${t.ac}">● live</text>` : ''}</g>`;
  }).join('');
  const h = 60 + Math.ceil(lista.length / 2) * (ch + 16) + 12;
  const estilo = `.t{opacity:0;animation:entra .5s ease forwards}@keyframes entra{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`;
  return marco(t, h, estilo, `${titulo(t, 'projects', 'gh repo list --pinned')}${tarjetas}`);
}

mkdirSync(`${raiz}assets`, { recursive: true });
const SECCIONES = { cabecera, sobreMi, stack, stats, actividad, proyectos };
for (const [nombre, fn] of Object.entries(SECCIONES)) {
  for (const [tema, t] of Object.entries(TEMAS)) writeFileSync(`${raiz}assets/${nombre}-${tema}.svg`, fn(t));
}
console.log('SVG generados en assets/');
