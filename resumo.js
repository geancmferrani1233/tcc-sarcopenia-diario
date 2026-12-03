"use strict";
// Aba Resumo: leitura guiada do TCC por seção, com passos marcáveis, e roteiro de apresentação.
// Usa as globais do index.html e do features.js: app, $, S, save, esc, tabsHtml, topBar, rollDay, touchStreak, DOMAINS.
const RES_COL = ["", "#1cb0f6", "#ff4b4b", "#ce82ff", "#58cc02", "#ffc800"];
function resState() { S.res = S.res || {}; return S.res; }
function resXp(n) { rollDay(); S.xp += n; S.todayXp += n; touchStreak(); save(); }
function resPct(r) { const st = resState()[r.id]; return st ? Math.round((st.s || []).filter(Boolean).length / r.steps.length * 100) : 0; }
let _rot = null;
function rsRot() { return _rot || (_rot = { id: "roteiro", t: "Roteiro de apresentação (5 a 6 min)", steps: ROTEIRO.map(x => "<b>" + x[0] + "</b> · " + esc(x[1])) }); }

function resumo() {
  const st = resState(), all = RESUMO.concat([rsRot()]);
  const done = all.filter(r => (st[r.id] || {}).done).length;
  let h = topBar("📑 Resumo") + `<div class="wrap">${tabsHtml("labs")}
    <div class="panel"><b>Leia o TCC em blocos curtos.</b><div style="color:var(--mute);font-size:13px;margin-top:4px">Cada seção traz os pontos principais com a página do trabalho. Marque cada ponto quando entendê-lo e conclua a seção para ganhar XP. Tudo vem só do PDF.</div>
    <div class="bar" style="margin:10px 0 4px"><i style="width:${Math.round(done / all.length * 100)}%"></i></div>
    <small style="color:var(--mute)">${done}/${all.length} seções concluídas</small></div>
    <h2 class="lab-h">📖 Seções do TCC <small>(na ordem do trabalho)</small></h2>`;
  RESUMO.forEach(r => {
    const p = resPct(r), ok = (st[r.id] || {}).done;
    h += `<button class="lab-card" style="border-left-color:${RES_COL[r.d]}" onclick="resOpen('${r.id}')"><span class="lab-tx"><b>${esc(r.t)}</b><small>${esc(r.pg)} · ${r.steps.length} pontos</small>
      <span class="bar" style="height:6px;margin-top:6px"><i style="width:${p}%"></i></span></span><span class="lab-st">${ok ? "✅" : p + "%"}</span></button>`;
  });
  h += `<h2 class="lab-h">🎤 Para a apresentação</h2>`;
  { const r = rsRot(), p = resPct(r), ok = (st[r.id] || {}).done;
    h += `<button class="lab-card" style="border-left-color:var(--blue)" onclick="resOpen('roteiro')"><span class="lab-ico">⏱️</span><span class="lab-tx"><b>${esc(r.t)}</b><small>Sugestão de organização a partir da estrutura do TCC</small>
      <span class="bar" style="height:6px;margin-top:6px"><i style="width:${p}%"></i></span></span><span class="lab-st">${ok ? "✅" : p + "%"}</span></button>`; }
  h += `<p style="text-align:center;color:var(--mute);font-size:12px;margin:30px 0">Resumo montado a partir do PDF do TCC. Para citar, consulte sempre o texto original.</p></div>`;
  app.innerHTML = h;
}
function resOpen(id) {
  const r = id === "roteiro" ? rsRot() : RESUMO.find(x => x.id === id), st = resState(); st[id] = st[id] || { s: [], done: false };
  const s = st[id];
  let h = topBar("📑 " + r.t) + `<div class="wrap"><button class="btn gray" onclick="resumo()" style="margin-bottom:12px">← Resumo</button>
    <div class="panel"><span class="tag">${r.pg ? esc(r.pg) : "Apresentação"}${r.d ? " · " + esc(DOMAINS[r.d - 1].name) : ""}</span>
    <div><b>${esc(r.t)}</b></div></div>`;
  r.steps.forEach((t, i) => {
    const on = !!s.s[i];
    h += `<div class="lab-step ${on ? "on" : ""}"><label><input type="checkbox" ${on ? "checked" : ""} onchange="resToggle('${id}',${i})"><span>${t}</span></label></div>`;
  });
  h += `<button class="btn" id="rfin" onclick="resFinish('${id}')">${s.done ? "Concluído ✅" : "Marcar como concluído (+20 XP)"}</button></div>`;
  app.innerHTML = h;
}
function resToggle(id, i) {
  const r = resState()[id]; r.s[i] = !r.s[i]; save();
  document.querySelectorAll(".lab-step")[i].classList.toggle("on", !!r.s[i]);
}
function resFinish(id) {
  const r = id === "roteiro" ? rsRot() : RESUMO.find(x => x.id === id), s = resState()[id];
  if (s.done) { resumo(); return; }
  if (s.s.filter(Boolean).length < r.steps.length) { $("#rfin").textContent = "Marque todos os pontos primeiro"; return; }
  s.done = true; resXp(20); resumo();
}
