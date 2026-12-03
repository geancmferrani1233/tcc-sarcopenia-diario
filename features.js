"use strict";
// Abas extras: Flashcards (repetição espaçada), Simulado e Glossário do TCC.
// Usa as globais do index.html (app, $, S, save, esc, shuffle, tabsHtml, home, DOMAINS, QUESTIONS, rollDay, touchStreak, dayStr).

// ---------- cabeçalho comum ----------
function topBar(title) {
  return `<div class="top"><h1>${title}</h1><div class="stats"><span>🔥 ${S.streak}</span><span>⚡ ${S.xp} XP</span></div></div>`;
}

// ================= GLOSSÁRIO =================
function glossary() {
  let html = topBar("📖 Glossário") + `<div class="wrap">${tabsHtml("gloss")}
    <input class="mm-search" id="gq" type="search" placeholder="Buscar termo, número ou autor…" autocomplete="off">
    <div class="row" style="margin-bottom:10px"><button class="btn gray" id="gtab1" onclick="glossTab('t')">Termos</button>
      <button class="btn gray" onclick="glossTab('p')">Números</button><button class="btn gray" onclick="glossTab('c')">Comparações</button></div>
    <div id="gbody"></div></div>`;
  app.innerHTML = html;
  window._gtab = "t";
  $("#gq").oninput = () => glossRender();
  glossRender();
}
function glossTab(t) { window._gtab = t; glossRender(); }
function glossRender() {
  const q = ($("#gq").value || "").trim().toLowerCase();
  const hit = arr => arr.filter(r => !q || r.join(" ").toLowerCase().includes(q));
  let h = "";
  if (window._gtab === "t") {
    const r = hit(GLOSS);
    h = r.map(g => `<div class="gl"><b>${esc(g[0])}</b> <span class="gen">${esc(g[1])} · ${esc(g[2])}</span>
      <div class="gdef" style="color:#cfdde4;font-size:14px">${esc(g[3])}</div></div>`).join("");
    h = `<small style="color:var(--mute)">${r.length} de ${GLOSS.length} termos</small>` + h;
  } else if (window._gtab === "p") {
    const r = hit(NUMS);
    h = `<table class="gt"><tr><th>Valor</th><th>Indicador</th><th>Fonte</th><th>Contexto</th></tr>` +
      r.map(p => `<tr><td><b>${esc(p[0])}</b></td><td>${esc(p[1])}</td><td>${esc(p[2])}</td><td>${esc(p[3])}</td></tr>`).join("") + `</table>`;
  } else {
    h = hit(COMPARE).map(c => `<div class="gl"><b>${esc(c[0])}</b><div class="gdef">${esc(c[1])}</div></div>`).join("");
  }
  $("#gbody").innerHTML = h || `<p style="color:var(--mute)">Nada encontrado.</p>`;
}

// ================= FLASHCARDS =================
// Caixas de Leitner: 0 (errou) → 5. Intervalos em dias.
const FC_INT = [0, 1, 3, 7, 14, 30];
function fcDecks() {
  return [
    { id: "sig", name: "Termos", icon: "🔤", cards: GLOSS.map((g, i) => ({ id: "s" + i, f: g[0], b: `${g[3]}\n\n(${g[1]} · ${g[2]})` })) },
    { id: "port", name: "Números e estudos", icon: "🔢", cards: NUMS.map((p, i) => ({ id: "p" + i, f: `${p[1]}`, b: `${p[0]}\n\n${p[2]} · ${p[3]}` })) },
    { id: "cmp", name: "Comparações", icon: "⚖️", cards: COMPARE.map((c, i) => ({ id: "c" + i, f: c[0], b: c[1] })) },
    { id: "key", name: "Perguntas-chave", icon: "🎯", cards: KEYCARDS.map((c, i) => ({ id: "k" + i, f: c[0], b: c[1] })) },
  ];
}
function fcState() { S.fc = S.fc || {}; return S.fc; }
function fcDue(card) { const st = fcState()[card.id]; return !st || st.due <= dayStr(); }
function flashcards() {
  const decks = fcDecks();
  let html = topBar("🃏 Flashcards") + `<div class="wrap">${tabsHtml("fc")}
    <div class="panel"><small style="color:var(--mute)">Repetição espaçada: o que você acerta volta com intervalos maiores (1, 3, 7, 14, 30 dias). O que você erra volta já na próxima sessão.</small></div>`;
  decks.forEach(d => {
    const due = d.cards.filter(fcDue).length, st = fcState();
    const learned = d.cards.filter(c => (st[c.id] || {}).box >= 3).length;
    html += `<div class="panel"><b>${d.icon} ${d.name}</b><br><small style="color:var(--mute)">${d.cards.length} cartões · ${due} para revisar · ${learned} dominados</small>
      <div class="bar" style="margin:8px 0"><i style="width:${learned / d.cards.length * 100}%"></i></div>
      <button class="btn ${due ? "" : "gray"}" ${due ? "" : "disabled"} onclick="fcStart('${d.id}')">Estudar (${Math.min(due, 20)})</button></div>`;
  });
  html += `<div class="row"><button class="btn gray" onclick="if(confirm('Zerar o progresso dos flashcards?')){S.fc={};save();flashcards();}">Zerar progresso</button></div></div>`;
  app.innerHTML = html;
}
let FC = null;
function fcStart(id) {
  const deck = fcDecks().find(d => d.id === id);
  const q = shuffle(deck.cards.filter(fcDue)).slice(0, 20);
  FC = { deck, queue: q, total: q.length, seen: 0, ok: 0, flipped: false };
  fcNext();
}
function fcNext() {
  if (!FC.queue.length) return fcEnd();
  FC.flipped = false; fcRender();
}
function fcRender() {
  const c = FC.queue[0], prog = FC.seen / FC.total * 100;
  app.innerHTML = `<div class="quiz"><div class="qhead"><button class="x" onclick="flashcards()">✕</button><div class="bar"><i style="width:${prog}%"></i></div></div>
    <div class="qbody"><span class="tag">${FC.deck.icon} ${FC.deck.name}</span>
      <div class="fcard" onclick="fcFlip()"><div class="fcf">${esc(c.f)}</div>
        <div class="fcb" id="fcb" style="display:${FC.flipped ? "block" : "none"}">${esc(c.b).replace(/\n/g, "<br>")}</div>
        ${FC.flipped ? "" : `<small class="fch">Toque para ver a resposta</small>`}</div></div>
    <div class="foot"><div class="in" id="fcbtn">${FC.flipped
      ? `<button class="btn red" onclick="fcAns(false)">Errei</button><button class="btn" onclick="fcAns(true)">Acertei</button>`
      : `<button class="btn blue" style="width:100%" onclick="fcFlip()">Mostrar resposta</button>`}</div></div></div>`;
}
function fcFlip() { FC.flipped = true; fcRender(); }
function fcAns(ok) {
  const c = FC.queue.shift(), st = fcState();
  const box = ok ? Math.min(5, ((st[c.id] || {}).box || 0) + 1) : 0;
  const d = new Date(); d.setDate(d.getDate() + FC_INT[box]);
  st[c.id] = { box, due: dayStr(d) };
  FC.seen++; if (ok) FC.ok++;
  rollDay(); S.xp += ok ? 2 : 0; S.todayXp += ok ? 2 : 0;
  save(); fcNext();
}
function fcEnd() {
  rollDay(); touchStreak(); save();
  app.innerHTML = `<div class="wrap center"><div class="big">🃏</div><h1>Sessão concluída!</h1>
    <div class="grid"><div><b>${FC.ok}/${FC.total}</b>acertos</div><div><b>+${FC.ok * 2}</b>XP</div><div><b>🔥 ${S.streak}</b>dias</div></div>
    <button class="btn" onclick="flashcards()">Continuar</button></div>`;
}

// ================= SIMULADO (todas as questões / 45 min) =================
const EXAM_N = QUESTIONS.length, EXAM_MIN = 45;
const EXAM_W = {}; DOMAINS.forEach(d => EXAM_W[d.id] = QUESTIONS.filter(q => q.d === d.id).length / QUESTIONS.length * 100);
let E = null, ETIMER = null;
function examHome() {
  S.exams = S.exams || [];
  let html = topBar("📝 Simulado") + `<div class="wrap">${tabsHtml("exam")}
    <div class="panel"><b>Simulado completo do TCC</b>
      <p style="margin:8px 0;color:var(--mute);font-size:14px">${EXAM_N} questões, ${EXAM_MIN} minutos, com todos os eixos do TCC. Você pode voltar, marcar questões para revisar e só vê o resultado no fim. A meta de referência é de 80% de acertos ou mais.</p>
      <button class="btn blue" onclick="examStart(${EXAM_N},${EXAM_MIN})">Iniciar simulado (${EXAM_N})</button>
      <button class="btn gray" style="margin-left:8px" onclick="examStart(15,15)">Mini (15)</button></div>`;
  if (S.exams.length) {
    html += `<div class="panel"><b>Seus últimos simulados</b>` + S.exams.slice(-8).reverse().map(x =>
      `<div style="display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line);font-size:14px"><span>${x.date} · ${x.n} questões</span><b style="color:${x.pct >= 80 ? "var(--green)" : "var(--red)"}">${x.pct}%</b></div>`).join("") + `</div>`;
  }
  app.innerHTML = html + `</div>`;
}
function examPick(n) {
  // distribui as questões por domínio conforme o peso, completando com sobra aleatória
  const ids = [];
  let left = n;
  const by = d => shuffle(QUESTIONS.filter(q => q.d === d).map(q => q.id));
  Object.keys(EXAM_W).forEach((d, i, a) => {
    const k = i === a.length - 1 ? left : Math.round(n * EXAM_W[d] / 100);
    ids.push(...by(+d).slice(0, k)); left -= k;
  });
  return shuffle(ids);
}
function examStart(n, min) {
  E = { ids: examPick(n), ans: {}, flag: {}, i: 0, end: Date.now() + min * 60000, done: false };
  clearInterval(ETIMER);
  ETIMER = setInterval(() => {
    if (!E || E.done || !$("#tm")) { clearInterval(ETIMER); return; }
    const left = Math.max(0, Math.round((E.end - Date.now()) / 1000));
    $("#tm").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    if (!left) examFinish(true);
  }, 1000);
  E.opts = E.ids.map(id => shuffle([QUESTIONS[id].a, ...QUESTIONS[id].w]));
  examRender();
}
function examRender() {
  const q = QUESTIONS[E.ids[E.i]], opts = E.opts[E.i], sel = E.ans[E.i];
  const left = Math.max(0, Math.round((E.end - Date.now()) / 1000));
  app.innerHTML = `<div class="quiz"><div class="qhead"><button class="x" onclick="if(confirm('Sair do simulado? O progresso será perdido.')){E.done=true;examHome();}">✕</button>
      <div class="bar"><i style="width:${Object.keys(E.ans).length / E.ids.length * 100}%"></i></div><b id="tm">${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}</b></div>
    <div class="qbody"><span class="tag">Questão ${E.i + 1} de ${E.ids.length}</span>
      <h2 class="qtext">${esc(q.q)}</h2>
      ${opts.map((o, k) => `<button class="opt ${sel === k ? "sel" : ""}" onclick="examPickAns(${k})">${esc(o)}</button>`).join("")}
      <div class="row" style="margin-top:14px"><button class="btn gray" onclick="examFlag()">${E.flag[E.i] ? "🚩 Marcada" : "⚑ Marcar"}</button></div>
      <div class="exnav">${E.ids.map((_, k) => `<button class="${k === E.i ? "cur" : ""} ${E.ans[k] !== undefined ? "ans" : ""} ${E.flag[k] ? "flg" : ""}" onclick="E.i=${k};examRender()">${k + 1}</button>`).join("")}</div></div>
    <div class="foot"><div class="in"><button class="btn gray" ${E.i ? "" : "disabled"} onclick="E.i--;examRender()">Anterior</button>
      ${E.i < E.ids.length - 1 ? `<button class="btn" onclick="E.i++;examRender()">Próxima</button>`
        : `<button class="btn red" onclick="examFinish(false)">Finalizar</button>`}</div></div></div>`;
}
function examPickAns(k) { E.ans[E.i] = k; examRender(); }
function examFlag() { E.flag[E.i] = !E.flag[E.i]; examRender(); }
function examFinish(auto) {
  const un = E.ids.length - Object.keys(E.ans).length;
  if (!auto && un && !confirm(`Há ${un} questão(ões) sem resposta. Finalizar mesmo assim?`)) return;
  E.done = true; clearInterval(ETIMER);
  const by = {}; let ok = 0; const wrong = [];
  E.ids.forEach((id, i) => {
    const q = QUESTIONS[id]; by[q.d] = by[q.d] || { n: 0, ok: 0 }; by[q.d].n++;
    const right = E.ans[i] !== undefined && E.opts[i][E.ans[i]] === q.a;
    if (right) { ok++; by[q.d].ok++; } else { wrong.push(i); if (!S.wrong.includes(id)) S.wrong.push(id); }
  });
  const pct = Math.round(ok / E.ids.length * 100);
  S.exams = S.exams || []; S.exams.push({ date: dayStr(), n: E.ids.length, pct });
  rollDay(); touchStreak(); const xp = Math.round(pct / 2); S.xp += xp; S.todayXp += xp; save();
  E.wrong = wrong; E.res = { pct, ok, by, xp };
  examResult();
}
function examResult() {
  const { pct, ok, by, xp } = E.res;
  app.innerHTML = topBar("📝 Resultado") + `<div class="wrap">
    <div class="center" style="padding-top:20px"><div class="big">${pct >= 80 ? "🏆" : "💪"}</div><h1>${pct}% · ${ok}/${E.ids.length}</h1>
      <p style="color:var(--mute)">${pct >= 80 ? "Ótimo domínio do conteúdo!" : "Abaixo da meta de 80%. Revise os eixos mais fracos abaixo."} (+${xp} XP)</p></div>
    <div class="panel"><b>Por eixo</b>${DOMAINS.map(d => { const r = by[d.id] || { n: 0, ok: 0 }, p = r.n ? Math.round(r.ok / r.n * 100) : 0;
      return `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${d.icon} ${d.name}</span><b>${p}% (${r.ok}/${r.n})</b></div>
        <div class="bar"><i style="width:${p}%;background:${p >= 80 ? "var(--green)" : p >= 65 ? "var(--gold)" : "var(--red)"}"></i></div></div>`; }).join("")}</div>
    <div class="row"><button class="btn" onclick="examHome()">Voltar</button>
      <button class="btn ${S.wrong.length ? "red" : "gray"}" ${S.wrong.length ? "" : "disabled"} onclick="startReview()">♻️ Revisar erros</button></div>
    <h2 style="margin-top:26px">Questões erradas ou em branco (${E.wrong.length})</h2>
    ${E.wrong.map(i => { const q = QUESTIONS[E.ids[i]], mine = E.ans[i] !== undefined ? E.opts[i][E.ans[i]] : "(sem resposta)";
      return `<div class="panel"><span class="tag">${esc(DOMAINS[q.d - 1].name)}</span><div style="font-weight:700;margin:4px 0">${esc(q.q)}</div>
        <div style="color:var(--red);font-size:14px">Sua resposta: ${esc(mine)}</div><div style="color:var(--green);font-size:14px">Correta: ${esc(q.a)}</div>
        <div style="color:var(--mute);font-size:13px;margin-top:4px">${esc(q.e)}</div></div>`; }).join("")}</div>`;
}
