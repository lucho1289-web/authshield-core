// Genera docs/roadmap.html a partir de docs/ROADMAP.md (sin dependencias).
// Uso:  node docs/build-roadmap.js   y abrir docs/roadmap.html en el navegador.
const fs = require('fs');
const path = require('path');

const md = fs.readFileSync(path.join(__dirname, 'ROADMAP.md'), 'utf8').split(/\r?\n/);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) =>
  esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

const stages = [];
const estimates = {};
const decisions = [];
const done = [];
const log = [];
let section = '';
let cur = null;

for (const line of md) {
  let m;
  if ((m = line.match(/^## Etapa (\d) — (.+)$/))) {
    cur = { n: Number(m[1]), title: m[2], tasks: [] };
    stages.push(cur);
    section = 'stage';
  } else if ((m = line.match(/^## (.+)$/))) {
    section = m[1];
    cur = null;
  } else if ((m = line.match(/^\| (\d)\. .+? \| (.+?) \|/))) {
    estimates[Number(m[1])] = m[2];
  } else if (cur && (m = line.match(/^- \[( |~|x)\] (.+)$/))) {
    const owner = m[2].includes('🤖') ? 'claude' : 'lucho';
    const weight = Number((m[2].match(/⚖(\d+)/) || [0, 1])[1]);
    const text = m[2].replace(/[👤🤖]\s*|⚖\d+\s*/gu, '').trim();
    cur.tasks.push({ state: m[1], owner, text, weight });
  } else if (section === 'Decisiones abiertas' && (m = line.match(/^\d+\. (.+)$/))) {
    decisions.push(m[1]);
  } else if (section === 'Decisiones tomadas' && (m = line.match(/^\d+\. (.+)$/))) {
    done.push(m[1]);
  } else if (section === 'Bitácora' && (m = line.match(/^\| (\d{4}-\d\d-\d\d) \| (.+) \|$/))) {
    log.push({ date: m[1], text: m[2] });
  }
}

const all = stages.flatMap((s) => s.tasks);
const points = (ts) => ts.reduce((a, t) => a + t.weight, 0);
const score = (ts) => ts.reduce((a, t) => a + t.weight * (t.state === 'x' ? 1 : t.state === '~' ? 0.5 : 0), 0);
const pct = (ts) => (ts.length ? Math.round((score(ts) / points(ts)) * 100) : 0);
const mvp = () => stages.filter((s) => s.n <= 3).flatMap((s) => s.tasks);
const icon = { ' ': '○', '~': '◐', x: '●' };

const stageHtml = stages
  .map((s) => {
    const p = pct(s.tasks);
    const status = p === 100 ? 'done' : p > 0 || s.tasks.some((t) => t.state === '~') ? 'active' : 'todo';
    const items = s.tasks
      .map(
        (t) =>
          `<li class="t-${t.state === 'x' ? 'x' : t.state === '~' ? 'w' : 'o'}"><span class="ic">${icon[t.state]}</span><span class="tx">${inline(t.text)}</span><span class="who" title="Peso por complejidad">${t.weight} pt</span><span class="who ${t.owner}">${t.owner === 'claude' ? 'Claude' : 'Lucho'}</span></li>`
      )
      .join('');
    return `<section class="card ${status}"><header><h2><span class="num">${s.n}</span>${esc(s.title)}</h2><div class="meta">${estimates[s.n] ? esc(estimates[s.n]) + ' sesiones · ' : ''}${s.tasks.filter((t) => t.state === 'x').length}/${s.tasks.length} tareas · ${score(s.tasks)}/${points(s.tasks)} pts</div></header><div class="bar"><i style="width:${p}%"></i></div><ul>${items}</ul></section>`;
  })
  .join('\n');

const total = pct(all);
const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>authshield-core — Roadmap</title>
<style>
:root{--bg:#f6f7f9;--card:#fff;--tx:#1b1f24;--mut:#667085;--line:#e4e7ec;--ok:#12805c;--wip:#b54708;--acc:#2f5bea}
@media(prefers-color-scheme:dark){:root{--bg:#0f1216;--card:#171b21;--tx:#e8eaed;--mut:#98a2b3;--line:#262c35;--ok:#3ccf9a;--wip:#f5a524;--acc:#7c9cff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.5 system-ui,Segoe UI,sans-serif}
main{max-width:980px;margin:0 auto;padding:32px 20px 64px}
h1{margin:0 0 4px;font-size:26px}.sub{color:var(--mut);margin:0 0 24px}
.top{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin-bottom:20px}
.top .row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:8px}
.big{font-size:32px;font-weight:700}.bar{height:10px;background:var(--line);border-radius:99px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--acc);border-radius:99px}
.tl{display:flex;gap:6px;margin-top:14px}.tl div{flex:1;text-align:center;font-size:12px;color:var(--mut)}
.tl b{display:block;height:6px;border-radius:99px;background:var(--line);margin-bottom:4px}
.tl .done b{background:var(--ok)}.tl .active b{background:var(--wip)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(430px,1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}
.card.active{border-color:var(--wip)}.card.done{border-color:var(--ok)}
.card header{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:10px;flex-wrap:wrap}
h2{margin:0;font-size:17px}.num{display:inline-grid;place-items:center;width:24px;height:24px;margin-right:8px;border-radius:50%;background:var(--acc);color:#fff;font-size:13px}
.meta{color:var(--mut);font-size:12.5px}ul{list-style:none;margin:12px 0 0;padding:0}
li{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-top:1px solid var(--line);font-size:14px}li:first-child{border-top:0}
.ic{width:16px;color:var(--mut)}.t-x .ic{color:var(--ok)}.t-w .ic{color:var(--wip)}.t-x .tx{color:var(--mut);text-decoration:line-through}.tx{flex:1}
.who{font-size:11px;padding:1px 8px;border-radius:99px;border:1px solid var(--line);color:var(--mut);white-space:nowrap}.who.claude{color:var(--acc);border-color:var(--acc)}
code{background:var(--line);padding:1px 5px;border-radius:5px;font-size:12.5px}
h3{margin:28px 0 8px;font-size:16px}ol,.log{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 18px 14px 36px;margin:0}
ol li{display:list-item;border:0;padding:3px 0}.log{padding:6px 18px;list-style:none}.log li{gap:14px}.log time{color:var(--mut);white-space:nowrap}
.legend{color:var(--mut);font-size:12.5px;margin-top:14px}
</style></head><body><main>
<h1>authshield-core — Roadmap</h1>
<p class="sub">Generado desde <code>docs/ROADMAP.md</code> · ${new Date().toISOString().slice(0, 10)} · volvé a generarlo con <code>node docs/build-roadmap.js</code></p>
<div class="top"><div class="row"><span class="big">${total}%</span><span class="sub" style="margin:0">${score(all)} de ${points(all)} puntos · ${all.filter((t) => t.state === 'x').length} de ${all.length} tareas · etapas 0–3 (base del MVP): ${pct(mvp())}%</span></div>
<div class="bar"><i style="width:${total}%"></i></div>
<div class="tl">${stages.map((s) => { const p = pct(s.tasks); return `<div class="${p === 100 ? 'done' : p > 0 ? 'active' : ''}"><b></b>${s.n}. ${esc(s.title.split(' ')[0])}</div>`; }).join('')}</div>
<div class="legend">○ pendiente · ◐ en curso · ● hecho — etiqueta: quién lo escribe (Lucho el código con decisión, Claude lo mecánico)</div></div>
<div class="grid">
${stageHtml}
</div>
<h3>Decisiones abiertas</h3><ol>${decisions.map((d) => `<li>${inline(d)}</li>`).join('')}</ol>
${done.length ? `<h3>Decisiones tomadas</h3><ol>${done.map((d) => `<li>${inline(d)}</li>`).join('')}</ol>` : ''}
<h3>Bitácora</h3><ul class="log">${log.map((l) => `<li><time>${l.date}</time><span>${inline(l.text)}</span></li>`).join('')}</ul>
</main></body></html>`;

fs.writeFileSync(path.join(__dirname, 'roadmap.html'), html);
console.log(`roadmap.html generado: ${total}% (${score(all)}/${points(all)} pts, etapas 0-3: ${pct(mvp())}%, ${all.length} tareas, ${stages.length} etapas)`);
