// Descarga los datos públicos del perfil y los guarda en datos/github.json.
// Uso: node scripts/datos.mjs   (en el Action se pasa GITHUB_TOKEN para no topar con el límite)
import { writeFileSync } from 'node:fs';

const USUARIO = 'MikelCruz';
const raiz = new URL('..', import.meta.url).pathname;
const cabeceras = { 'User-Agent': 'readme-generator', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) cabeceras.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function api(ruta) {
  const r = await fetch(`https://api.github.com${ruta}`, { headers: cabeceras });
  if (!r.ok) throw new Error(`${ruta}: ${r.status}`);
  return r.json();
}

// Mapa de contribuciones: la página pública trae fecha y nivel (0-4) de cada día.
async function contribuciones() {
  const html = await (await fetch(`https://github.com/users/${USUARIO}/contributions`, { headers: { 'User-Agent': 'readme-generator' } })).text();
  const dias = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g)]
    .map(([, fecha, nivel]) => ({ fecha, nivel: Number(nivel) }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const total = Number((html.match(/([\d,]+)\s+contributions?\s+in the last year/) || [, '0'])[1].replace(/,/g, ''));
  return { dias, total };
}

function rachas(dias) {
  let mejor = 0, actual = 0;
  for (const d of dias) { actual = d.nivel > 0 ? actual + 1 : 0; mejor = Math.max(mejor, actual); }
  // La racha actual no se rompe por el día de hoy si aún no hay commits.
  let hoy = 0;
  for (let i = dias.length - 1; i >= 0; i--) {
    if (dias[i].nivel > 0) hoy++;
    else if (i === dias.length - 1) continue;
    else break;
  }
  return { mejor, actual: hoy };
}

const repos = (await api(`/users/${USUARIO}/repos?per_page=100&sort=pushed`)).filter((r) => !r.fork && r.name !== USUARIO);
const lenguajes = {};
for (const r of repos) {
  for (const [l, bytes] of Object.entries(await api(`/repos/${USUARIO}/${r.name}/languages`))) lenguajes[l] = (lenguajes[l] || 0) + bytes;
}
const { dias, total } = await contribuciones();

writeFileSync(`${raiz}datos/github.json`, JSON.stringify({
  generado: new Date().toISOString().slice(0, 10),
  repos: repos.length,
  estrellas: repos.reduce((s, r) => s + r.stargazers_count, 0),
  contribuciones: total,
  ...rachas(dias),
  lenguajes: Object.entries(lenguajes).sort((a, b) => b[1] - a[1]),
  dias,
  listaRepos: repos.map((r) => ({ nombre: r.name, descripcion: r.description, lenguaje: r.language, web: r.homepage, url: r.html_url })),
}, null, 1));
console.log(`datos/github.json: ${repos.length} repos, ${total} contribuciones, ${dias.length} días`);
