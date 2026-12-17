/* 主程式：路由、課程、語法速查、練習場 */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('mmlearn.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mmlearn.' + k, JSON.stringify(v)); } catch (e) {} },
};
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

const ic = (n, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
/* 容器進場（WAAPI，可被打斷）：重新觸發時先取消進行中的動畫 */
function enter(el, dist = 6, dur = 220) {
  if (!el || !el.animate) return;
  el.getAnimations().forEach(a => a.cancel());
  el.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${dist}px)` }, { opacity: 1, transform: 'none' }],
    { duration: dur, easing: EASE_OUT });
}
/* clip-path 分頁指示器：把選取狀態的複本裁切到目前的分頁，文字與底色一起移動 */
function clipTabs(box, items) {
  const copy = document.createElement('div');
  copy.className = 'tab-copy noanim'; copy.setAttribute('aria-hidden', 'true');
  box.appendChild(copy);
  const sync = () => { copy.innerHTML = items().map(el => `<span>${el.innerHTML}</span>`).join(''); };
  sync();
  let cur = -1;
  function set(i, animate = true) {
    const els = items(), a = els[i]; if (!a) return;
    if (!animate) copy.classList.add('noanim');
    const L = a.offsetLeft - 4, R = copy.scrollWidth - (L + a.offsetWidth);
    copy.style.clipPath = `inset(0 ${Math.max(0, R)}px 0 ${L}px round 9px)`;
    cur = i;
    if (!animate) { copy.offsetWidth; requestAnimationFrame(() => copy.classList.remove('noanim')); }
  }
  new ResizeObserver(() => { if (cur >= 0) set(cur, false); }).observe(box);
  return { set, sync };
}

let toastT;
function toast(msg, icon = 'check') {
  const t = $('#toast'); t.innerHTML = ic(icon) + '<span></span>'; t.lastChild.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800);
}
async function copy(text, label = '已複製到剪貼簿') {
  try { await navigator.clipboard.writeText(text); toast(label); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove(); toast(ok ? label : '無法自動複製，請手動選取', ok ? 'check' : 'alert');
  }
}

/* 把程式碼渲染進容器；失敗時保留舊圖並淡化，顯示錯誤 */
async function draw(code, box, errBox, opts = {}) {
  if (!code.trim()) { box.innerHTML = '<span class="ph">輸入 Mermaid 程式碼後會在這裡顯示圖表</span>'; if (errBox) errBox.hidden = true; return null; }
  const r = await MM.render(code, { width: box.clientWidth - 32, ...opts });
  if (r.error) {
    if (errBox) { errBox.textContent = '語法錯誤：' + r.error; errBox.hidden = false; }
    if (box.querySelector('svg')) box.classList.add('stale'); else box.innerHTML = '<span class="ph">尚無法渲染，請檢查語法</span>';
    return null;
  }
  if (errBox) errBox.hidden = true;
  box.classList.remove('stale');
  box.innerHTML = r.svg;
  return r.svg;
}

/* textarea 小增強：Tab 縮排、Ctrl+Enter 立即更新 */
function enhanceEditor(ta, onChange, now) {
  const slow = debounce(onChange, 350);
  ta.addEventListener('input', slow);
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
      if (e.shiftKey) {
        const ls = v.lastIndexOf('\n', s - 1) + 1;
        const m = v.slice(ls).match(/^ {1,4}/);
        if (m) { ta.value = v.slice(0, ls) + v.slice(ls + m[0].length); ta.selectionStart = ta.selectionEnd = Math.max(ls, s - m[0].length); }
      } else {
        ta.value = v.slice(0, s) + '    ' + v.slice(en); ta.selectionStart = ta.selectionEnd = s + 4;
      }
      slow();
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); (now || onChange)();
    }
  });
}

/* 在 textarea 游標處插入片段；sel 為選取文字時可包起來 */
function insertAt(ta, fn) {
  const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value, sel = v.slice(s, e);
  const [before, after = ''] = fn(sel);
  ta.focus();
  ta.setRangeText(before + after, s, e, 'end');
  ta.selectionStart = ta.selectionEnd = s + before.length;
  ta.dispatchEvent(new Event('input', { bubbles: true }));
}
const SNIPS = {
  br: () => ['<br>'], quot: () => ['#quot;'], hash: () => ['#35;'], semi: () => ['#59;'], lt: () => ['#lt;'], gt: () => ['#gt;'],
  md: sel => ['"`' + (sel || '第一行\n第二行'), '`"'],
  bold: sel => ['**' + (sel || '粗體'), '**'],
};
document.addEventListener('click', e => {
  const b = e.target.closest('.snip [data-snip]'); if (!b) return;
  const ta = document.getElementById(b.closest('.snip').dataset.for), k = b.dataset.snip;
  if (k === 'wrap') {
    if (/^%%\{wrap\}%%/.test(ta.value)) return toast('第一行已經有 %%{wrap}%%');
    ta.value = '%%{wrap}%%\n' + ta.value; ta.dispatchEvent(new Event('input', { bubbles: true })); return toast('已在第一行加入 %%{wrap}%%（循序圖自動換行）');
  }
  insertAt(ta, SNIPS[k]);
});

const refreshers = [];
const App = window.App = { $, $$, esc, ic, enter, clipTabs, reduced, store, debounce, toast, copy, draw, enhanceEditor, inFrame, refreshers, openInPlayground: null };

/* ---------------- 路由 ---------------- */
const VIEWS = ['learn', 'reference', 'playground', 'builder'];
const onShow = {};
const navTabs = clipTabs($('.tabs'), () => $$('.tabs > a'));
let curView = null;
function route() {
  const h = location.hash.slice(1);
  const v = VIEWS.includes(h) ? h : 'learn';
  for (const id of VIEWS) $('#v-' + id).hidden = id !== v;
  $$('.tabs > a').forEach((a, i) => { const on = a.dataset.view === v; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) navTabs.set(i, curView !== null); });
  if (curView !== null && curView !== v) enter($('#v-' + v));
  curView = v;
  store.set('view', v);
  onShow[v] && onShow[v]();
}
App.onShow = onShow;

/* ---------------- 課程 ---------------- */
const L = window.LESSONS;
let li = Math.min(store.get('lesson', 0), L.length - 1), ei = 0;
const done = new Set(store.get('done', []));
let justDone = null;
const edits = store.get('edits', {});

function renderLessonList() {
  let g = '', h = '';
  L.forEach((l, i) => {
    if (l.group !== g) { g = l.group; h += `<h4>${esc(g)}</h4>`; }
    const cls = [i === li ? 'cur' : '', done.has(l.id) ? 'done' : '', l.id === justDone ? 'just' : ''].join(' ');
    h += `<button class="${cls}" data-i="${i}" ${i === li ? 'aria-current="true"' : ''}><span class="n">${done.has(l.id) ? ic('check') : i + 1}</span><span>${esc(l.title)}</span></button>`;
  });
  $('#lessonList').innerHTML = h;
  const n = L.filter(l => done.has(l.id)).length;
  $('#progTxt').textContent = `${n} / ${L.length}`;
  $('#progBar').style.transform = `scaleX(${n / L.length})`;
  justDone = null;
  $('#lessonList .cur')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function openLesson(i, scroll) {
  li = Math.max(0, Math.min(L.length - 1, i)); store.set('lesson', li);
  const l = L[li];
  $('#lGroup').textContent = `第 ${li + 1} 課 · ${l.group}`;
  $('#lTitle').textContent = l.title;
  $('#lIntro').innerHTML = l.intro; // 課程內文為本站撰寫的固定內容
  $('#lPoints').innerHTML = l.points.map(([c, d]) => `<tr><td><code title="點一下複製">${esc(c.replace(/\\n/g, '\n'))}</code></td><td>${esc(d)}</td></tr>`).join('');
  $('#lTasks').innerHTML = l.tasks.map(t => `<li>${esc(t)}</li>`).join('');
  $('#lEx').innerHTML = l.examples.map((e, j) => `<button role="tab" data-j="${j}">${esc(e.label)}</button>`).join('');
  $('#lPrevBtn').disabled = li === 0;
  $('#lNextBtn span').textContent = li === L.length - 1 ? '完成全部課程' : '完成，下一課';
  renderLessonList();
  loadExample(0);
  if (scroll !== undefined) enter($('#lesson'), 8, 240);
  if (scroll) $('#lesson').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
}
function exKey() { return L[li].id + ':' + ei; }
function loadExample(j) {
  ei = j;
  $$('#lEx button').forEach((b, k) => { b.classList.toggle('on', k === j); b.setAttribute('aria-selected', k === j); });
  $('#lCode').value = edits[exKey()] ?? L[li].examples[j].code;
  drawLesson();
}
function drawLesson() { return draw($('#lCode').value, $('#lPrev'), $('#lErr')); }
const saveEdits = debounce(() => store.set('edits', edits), 400);

$('#lessonList').addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.i !== li) openLesson(+b.dataset.i, innerWidth < 1020); });
$('#lEx').addEventListener('click', e => { const b = e.target.closest('button'); if (b) loadExample(+b.dataset.j); });
enhanceEditor($('#lCode'), () => { edits[exKey()] = $('#lCode').value; saveEdits(); drawLesson(); });
$('#lReset').onclick = () => { delete edits[exKey()]; store.set('edits', edits); loadExample(ei); toast('已還原範例'); };
$('#lCopy').onclick = () => copy($('#lCode').value);
$('#lToPlay').onclick = () => App.openInPlayground($('#lCode').value);
$('#lPoints').addEventListener('click', e => { const c = e.target.closest('code'); if (c) copy(c.textContent); });
$('#lPrevBtn').onclick = () => openLesson(li - 1, true);
/* 平板：側邊目錄可收合，讓內容取得完整寬度 */
function setNav(show) {
  $('#v-learn').classList.toggle('navhide', !show);
  $('#lNavBtn').setAttribute('aria-expanded', show);
  $('#lNavBtn span').textContent = show ? '收合目錄' : '目錄';
  store.set('navShow', show);
}
setNav(store.get('navShow', true));
$('#lNavBtn').onclick = () => setNav($('#v-learn').classList.contains('navhide'));
$('#lNextBtn').onclick = () => {
  if (!done.has(L[li].id)) justDone = L[li].id;
  done.add(L[li].id); store.set('done', [...done]);
  if (li < L.length - 1) openLesson(li + 1, true);
  else { renderLessonList(); toast('恭喜完成全部課程！'); }
};
refreshers.push(() => { if (!$('#v-learn').hidden) drawLesson(); });

/* ---------------- 語法速查 ---------------- */
const C = window.CHEATS;
const cats = ['全部', ...new Set(C.map(c => c.cat))];
let cat = '全部';
$('#refCats').innerHTML = cats.map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('');
const io = new IntersectionObserver(ents => {
  for (const en of ents) if (en.isIntersecting) { io.unobserve(en.target); renderMini(en.target); }
}, { rootMargin: '200px' });
function renderMini(box) {
  const c = C[+box.dataset.k];
  box.dataset.done = '1';
  MM.render(c.code).then(r => { box.innerHTML = r.error ? `<span class="ph">預覽失敗</span>` : r.svg; });
}
function renderRef(stagger) {
  const q = $('#refQ').value.trim().toLowerCase();
  $$('#refCats button').forEach(b => b.classList.toggle('on', b.dataset.c === cat));
  const list = C.map((c, k) => ({ c, k })).filter(({ c }) =>
    (cat === '全部' || c.cat === cat) &&
    (!q || (c.title + c.desc + c.code + c.cat + (c.notion ? ' notion' : '')).toLowerCase().includes(q)));
  $('#refCount').textContent = `共 ${list.length} 張語法卡 · 每張都可複製或送到練習場修改`;
  // 錯落只給前 8 張，間隔遞減（35→5ms），整體 <300ms；之後的卡片直接出現
  const D = [0, 35, 65, 90, 110, 125, 135, 140];
  $('#refGrid').innerHTML = list.length ? list.map(({ c, k }, n) => `
    <div class="rc${stagger && n < 8 ? ' stag' : ''}"${stagger && n < 8 ? ` style="--d:${D[n]}ms"` : ''}>
      <div class="rc-h"><span class="cat">${esc(c.cat)}</span><b>${esc(c.title)}</b><p>${esc(c.desc)}</p>${c.notion === true ? '<span class="nb ok" title="已在 Notion 實測可用">Notion ✓</span>' : c.notion ? `<span class="nb no">Notion ✗ ${esc(c.notion)}</span>` : ''}</div>
      <pre><code>${esc(c.code)}</code></pre>
      <div class="mini" data-k="${k}"><span class="ph">載入預覽…</span></div>
      <div class="acts"><button class="btn sm ghost" data-copy="${k}">${ic('copy')}複製</button><button class="btn sm" data-play="${k}">${ic('send')}在練習場開啟</button></div>
    </div>`).join('') : '<p class="empty">找不到符合的語法，換個關鍵字試試。</p>';
  $$('#refGrid .mini').forEach(m => io.observe(m));
}
$('#refCats').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.c !== cat) { cat = b.dataset.c; renderRef(); } });
$('#refQ').addEventListener('input', debounce(() => renderRef(), 200));
$('#refGrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.copy) copy(C[+b.dataset.copy].code);
  if (b.dataset.play) App.openInPlayground(C[+b.dataset.play].code);
});
let refBuilt = false;
onShow.reference = () => { if (!refBuilt) { refBuilt = true; renderRef(true); } };
/* 鍵盤快捷鍵說明（iPad 外接鍵盤與桌機皆適用） */
const dlg = $('#kbdDlg');
const openKeys = () => { if (!dlg.open) dlg.showModal(); };
$('#kbdBtn').onclick = openKeys;
$('#kbdClose').onclick = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if (typing || e.ctrlKey || e.metaKey || e.altKey || dlg.open || $('#expDlg').open) return;
  if (e.key === '?') { e.preventDefault(); openKeys(); }
  else if (!$('#v-learn').hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const j = li + (e.key === 'ArrowRight' ? 1 : -1);
    if (j >= 0 && j < L.length) { e.preventDefault(); openLesson(j, false); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !$('#v-reference').hidden && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) { e.preventDefault(); $('#refQ').focus(); }
});
refreshers.push(() => { if (refBuilt) $$('#refGrid .mini[data-done]').forEach(m => { delete m.dataset.done; io.observe(m); }); });

/* ---------------- 練習場 ---------------- */
const pCode = $('#pCode'), pPrev = $('#pPrev');
let zoom = null, lastSvg = '';
const tplOpts = L.map(l => `<optgroup label="${esc(l.title)}">${l.examples.map((e, j) => `<option value="${l.id}:${j}">${esc(e.label)}</option>`).join('')}</optgroup>`).join('');
$('#pTpl').innerHTML = `<option value="">— 選擇範本載入 —</option>` + tplOpts;
$('#pTheme').value = store.get('pTheme', 'auto');
pCode.value = store.get('play', L[0].examples[0].code);
async function drawPlay() {
  store.set('play', pCode.value);
  const svg = await draw(pCode.value, pPrev, $('#pErr'), { theme: $('#pTheme').value });
  if (svg) { lastSvg = svg; applyZoom(); }
}
function applyZoom() {
  const s = pPrev.querySelector('svg'); if (!s) return;
  pPrev.classList.toggle('fit', zoom == null);
  if (zoom == null) { s.style.maxWidth = '100%'; s.style.width = ''; $('#zFit').textContent = '符合'; return; }
  const vb = s.viewBox.baseVal; const w = vb && vb.width ? vb.width : s.getBoundingClientRect().width;
  s.style.maxWidth = 'none'; s.style.width = Math.round(w * zoom) + 'px';
  $('#zFit').textContent = Math.round(zoom * 100) + '%';
}
function curScale() { const s = pPrev.querySelector('svg'); const vb = s?.viewBox.baseVal; return s && vb && vb.width ? s.getBoundingClientRect().width / vb.width : 1; }
$('#zIn').onclick = () => { zoom = Math.min(4, (zoom ?? curScale()) * 1.25); applyZoom(); };
$('#zOut').onclick = () => { zoom = Math.max(0.2, (zoom ?? curScale()) / 1.25); applyZoom(); };
$('#zFit').onclick = () => { zoom = zoom == null ? 1 : null; applyZoom(); };
enhanceEditor(pCode, drawPlay);
$('#pTheme').onchange = () => { store.set('pTheme', $('#pTheme').value); drawPlay(); };
$('#pTpl').onchange = e => {
  const [id, j] = e.target.value.split(':'); const l = L.find(x => x.id === id);
  if (l) { pCode.value = l.examples[+j].code; drawPlay(); }
  e.target.value = '';
};
$('#pCopy').onclick = () => copy(pCode.value);
$('#pCopyMd').onclick = () => copy('```mermaid\n' + pCode.value.trim() + '\n```\n', '已複製 Markdown 區塊');
$('#pExport').onclick = () => App.openExport(pCode.value);

/* ---------- 輸出圖片（PNG / SVG）----------
   本機開啟：直接下載。在 claude.ai 檢視器內：透過 downloads 能力存檔（會先請你確認）。
   兩者都不行時，對話框裡的圖片也可以長按或右鍵另存。 */
let dlP = null;
const getDl = () => {
  if (!inFrame) return Promise.resolve(null);
  if (!dlP) dlP = (window.claude?.use ? window.claude.use('downloads') : Promise.resolve(null)).catch(() => null);
  return Promise.race([dlP, new Promise(r => setTimeout(() => r(null), 6000))]);
};
setTimeout(getDl, 0);
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function saveFile(name, blob) {
  if (!inFrame) { download(blob, name); return toast('已下載 ' + name); }
  const dl = await getDl();
  if (!dl) return toast('這個檢視器不能直接下載：請長按或右鍵圖片另存，或用「複製 SVG」', 'alert');
  try { await dl.save({ filename: name, data: blob }); toast('已儲存 ' + name); }
  catch (e) {
    const c = e?.code;
    if (c === 'declined') return;
    toast(c === 'rate_limited' ? '上一個存檔還在確認中，請稍候再試'
      : c === 'host_unavailable' ? '這個 App 不能存檔：請長按圖片另存，或改用瀏覽器開啟'
      : '無法下載：請長按或右鍵圖片另存', 'alert');
  }
}
const EXP_BG = { light: '#ffffff', dark: '#0f172a', clear: null };
const ex = { code: '', style: store.get('expStyle', 'light'), scale: +store.get('expScale', 2) || 2, svg: '', png: null, url: '', seq: 0 };
const expDlg = $('#expDlg');
/* 用純 SVG 文字（不含 HTML 標籤）渲染：PNG 才不會因 foreignObject 失敗，SVG 檔放到其他軟體也能正確顯示 */
async function buildExport() {
  const my = ++ex.seq, box = $('#expImg'), info = $('#expInfo');
  $$('#expStyle button').forEach(b => b.setAttribute('aria-checked', b.dataset.v === ex.style));
  $('#expScale').value = ex.scale;
  const r = await MM.render(ex.code, { theme: ex.style === 'dark' ? 'dark' : 'default', htmlLabels: false });
  if (my !== ex.seq) return;
  if (r.error) { ex.svg = ''; ex.png = null; box.innerHTML = '<span class="ph">圖表有語法錯誤，請先修正再輸出</span>'; info.textContent = ''; return; }
  const tmp = document.createElement('div'); tmp.innerHTML = r.svg; const s = tmp.querySelector('svg');
  const vb = s.viewBox.baseVal, w = Math.ceil(vb?.width || 800), h = Math.ceil(vb?.height || 600);
  s.setAttribute('width', w); s.setAttribute('height', h); s.style.maxWidth = 'none'; s.style.backgroundColor = '';
  const bg = EXP_BG[ex.style];
  if (bg) {
    const rc = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    for (const [k, v] of [['x', vb?.x || 0], ['y', vb?.y || 0], ['width', w], ['height', h], ['fill', bg]]) rc.setAttribute(k, v);
    s.insertBefore(rc, s.firstChild);
  }
  ex.svg = new XMLSerializer().serializeToString(s);
  const img = new Image();
  await new Promise(res => { img.onload = res; img.onerror = res; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ex.svg); });
  const cv = document.createElement('canvas'); cv.width = w * ex.scale; cv.height = h * ex.scale;
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  const png = await new Promise(res => { try { cv.toBlob(res, 'image/png'); } catch (e) { res(null); } });
  if (my !== ex.seq) return;
  ex.png = png;
  if (ex.url) URL.revokeObjectURL(ex.url);
  ex.url = URL.createObjectURL(png || new Blob([ex.svg], { type: 'image/svg+xml' }));
  box.innerHTML = `<img src="${ex.url}" alt="要輸出的圖表" style="width:${Math.min(w, 1200)}px">`;
  info.textContent = `${cv.width} × ${cv.height} px · ${png ? 'PNG ' + Math.max(1, Math.round(png.size / 1024)) + ' KB' : 'PNG 產生失敗，請改用 SVG'}`;
}
const fname = ext => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `mermaid-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${ext}`; };
App.openExport = code => {
  if (!code.trim()) return toast('目前沒有圖表', 'alert');
  ex.code = code; $('#expImg').innerHTML = '<span class="ph">產生中…</span>'; $('#expInfo').textContent = '';
  if (!expDlg.open) expDlg.showModal();
  buildExport();
};
$('#expStyle').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.v === ex.style) return; ex.style = b.dataset.v; store.set('expStyle', ex.style); buildExport(); });
$('#expScale').onchange = e => { ex.scale = +e.target.value; store.set('expScale', ex.scale); buildExport(); };
$('#expPng').onclick = () => ex.png ? saveFile(fname('png'), ex.png) : toast('PNG 尚未產生', 'alert');
$('#expSvg').onclick = () => ex.svg ? saveFile(fname('svg'), new Blob([ex.svg], { type: 'image/svg+xml' })) : toast('SVG 尚未產生', 'alert');
$('#expCopy').onclick = () => ex.svg ? copy(ex.svg, '已複製 SVG 原始碼') : toast('SVG 尚未產生', 'alert');
$('#expClose').onclick = () => expDlg.close();
expDlg.addEventListener('click', e => { if (e.target === expDlg) expDlg.close(); });
App.openInPlayground = code => { pCode.value = code; location.hash = '#playground'; route(); drawPlay(); toast('已送到練習場'); };
let playDrawn = false;
onShow.playground = () => { if (!playDrawn) { playDrawn = true; drawPlay(); } };
refreshers.push(() => { if (playDrawn) drawPlay(); });

/* ---------------- 啟動 ---------------- */
const refreshAll = debounce(() => refreshers.forEach(f => f()), 100);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refreshAll);
new MutationObserver(refreshAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
window.addEventListener('hashchange', route);
if (!location.hash) { const v = store.get('view', 'learn'); if (v !== 'learn') history.replaceState(null, '', '#' + v); }

const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1500))]);
fontsReady.then(() => { openLesson(li); route(); });
}
