"use strict";
// Aba Banca: perguntas que um avaliador poderia fazer, só com base no TCC, com resposta sugerida e autoavaliação.
// Usa as globais: app, $, S, save, esc, shuffle, tabsHtml, topBar, resXp, BANCA, BANCA_CATS, BANCA_RISK.
function bancaState() { S.banca = S.banca || {}; return S.banca; }
const BK = i => "b" + i;
function bancaStats() {
  const st = bancaState(), ok = BANCA.filter((b, i) => st[BK(i)] === 1).length;
  return { ok, rev: BANCA.filter((b, i) => st[BK(i)] === 0).length, frag: BANCA.filter(b => b[1] === 2).length };
}
window._bc = window._bc || "Todas";
function bancaHome() {
  const st = bancaState(), s = bancaStats();
  const cats = ["Todas"].concat(BANCA_CATS);
  const list = BANCA.map((b, i) => ({ b, i })).filter(x => window._bc === "Todas" || x.b[0] === window._bc);
  app.innerHTML = topBar("🎓 Banca") + `<div class="wrap">${tabsHtml("packt")}
    <div class="panel"><b>Perguntas da banca: ${BANCA.length} (fonte: só o PDF do TCC)</b>
      <div style="color:var(--mute);font-size:13px;margin:6px 0">Perguntas que um avaliador poderia fazer sobre o trabalho. A resposta sugerida usa apenas o que está no TCC; onde o trabalho não cobre o ponto, a resposta diz isso e orienta como lidar.</div>
      <div class="bar" style="margin:8px 0"><i style="width:${s.ok / BANCA.length * 100}%"></i></div>
      <div style="font-size:13px">Dominadas: <b>${s.ok}</b> de ${BANCA.length} · Para revisar: <b>${s.rev}</b> · Pontos frágeis: <b>${s.frag}</b></div></div>
    <div class="row"><button class="btn" onclick="bancaStart('all')">Sabatina (uma por vez)</button>
      <button class="btn red" onclick="bancaStart('frag')">Só pontos frágeis</button>
      <button class="btn blue" ${s.rev ? "" : "disabled"} onclick="bancaStart('rev')">Revisar (${s.rev})</button></div>
    <div class="tabs" style="display:flex!important;flex-wrap:wrap;margin-top:16px;gap:6px!important">${cats.map(c => `<button class="tab ${window._bc === c ? "on" : ""}" style="flex:none;padding:8px 12px!important;font-size:12px!important;flex-direction:row" onclick="window._bc='${c}';bancaHome()">${c}</button>`).join("")}</div>
    <div style="margin-top:12px">${list.map(x => { const b = x.b, v = st[BK(x.i)];
      return `<details class="mm-topic" style="border-left-color:${b[1] === 2 ? "var(--red)" : b[1] === 1 ? "var(--gold)" : "var(--green)"};margin:0 0 10px"><summary>${v === 1 ? "✅ " : ""}${esc(b[2])}</summary>
        <div class="gl"><span class="tag" style="margin:0">${esc(b[0])} · ${BANCA_RISK[b[1]]}</span>
        <div class="gdef" style="margin-top:6px"><b>O avaliador quer ver:</b> ${esc(b[3])}</div>
        <div class="gpt" style="margin-top:8px">${esc(b[4])}</div>
        <div class="row" style="margin-top:10px"><button class="btn" style="padding:8px 12px;font-size:12px" onclick="bancaMark(${x.i},1)">Dominei</button><button class="btn gray" style="padding:8px 12px;font-size:12px" onclick="bancaMark(${x.i},0)">Revisar depois</button></div></div></details>`; }).join("")}</div>
    <p style="color:var(--mute);font-size:12px;margin-top:24px">Perguntas elaboradas a partir do conteúdo do TCC. Marcações “Ponto frágil” indicam lacunas ou inconsistências que o próprio PDF apresenta.</p></div>`;
}
function bancaMark(i, v) {
  const st = bancaState(), was = st[BK(i)] === 1; st[BK(i)] = v; save();
  if (v === 1 && !was) resXp(5);
  const y = window.scrollY; bancaHome(); window.scrollTo(0, y);
}
function bancaStart(mode) {
  const st = bancaState();
  let ids = BANCA.map((b, i) => i);
  if (mode === "frag") ids = ids.filter(i => BANCA[i][1] === 2);
  if (mode === "rev") ids = ids.filter(i => st[BK(i)] === 0);
  if (mode === "all") { const pend = ids.filter(i => st[BK(i)] !== 1); ids = pend.length ? pend : ids; }
  window._bs = { mode, q: shuffle(ids), i: 0, ok: 0, rev: 0, shown: false };
  bancaShow();
}
function bancaShow() {
  const P = window._bs;
  if (P.i >= P.q.length) { bancaEnd(); return; }
  const b = BANCA[P.q[P.i]];
  app.innerHTML = `<div class="quiz"><div class="qhead"><button class="x" onclick="bancaHome()">✕</button><div class="bar"><i style="width:${P.i / P.q.length * 100}%"></i></div></div>
    <div class="qbody"><span class="tag">${esc(b[0])} · ${BANCA_RISK[b[1]]} · ${P.i + 1}/${P.q.length}</span>
      <h2 class="qtext">“${esc(b[2])}”</h2>
      <div style="color:var(--mute);font-size:14px;margin-bottom:14px">Responda em voz alta antes de revelar.</div>
      ${P.shown ? `<div class="gl"><div class="gdef"><b>O avaliador quer ver:</b> ${esc(b[3])}</div><div class="gpt" style="margin-top:8px;font-size:15px;line-height:1.5">${esc(b[4])}</div></div>` : ""}</div>
    <div class="foot"><div class="in">${P.shown
      ? `<button class="btn red" onclick="bancaAns(0)">Revisar</button><button class="btn" onclick="bancaAns(1)">Respondi bem</button>`
      : `<button class="btn blue" style="width:100%" onclick="window._bs.shown=true;bancaShow()">Revelar resposta sugerida</button>`}</div></div></div>`;
}
function bancaAns(v) {
  const P = window._bs, st = bancaState(), k = BK(P.q[P.i]);
  if (v === 1) { P.ok++; if (st[k] !== 1) resXp(5); } else P.rev++;
  st[k] = v; save(); P.i++; P.shown = false; bancaShow();
}
function bancaEnd() {
  const P = window._bs; rollDay(); touchStreak(); save();
  app.innerHTML = `<div class="wrap center"><div class="big">🎓</div><h1>Sabatina concluída!</h1>
    <div class="grid"><div><b>${P.ok}/${P.q.length}</b>bem</div><div><b>${P.rev}</b>revisar</div><div><b>🔥 ${S.streak}</b>dias</div></div>
    <button class="btn" onclick="bancaHome()">Continuar</button></div>`;
}
