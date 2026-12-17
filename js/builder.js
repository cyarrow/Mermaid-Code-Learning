/* 圖表產生器：直覺操作 → 即時產生 Mermaid 程式碼 */
{
const { $, $$, esc, ic, clipTabs, store, debounce, toast, copy, draw, refreshers } = App;
const MV = `<button class="ibtn" data-a="up" aria-label="上移">${ic('up')}</button><button class="ibtn" data-a="down" aria-label="下移">${ic('down')}</button><button class="ibtn del" data-a="del" aria-label="刪除">${ic('x')}</button>`;
/* 只對剛新增的那一列加上進場轉場 */
const markFresh = (box, sel) => { const r = sel && box.querySelector(sel); if (r) r.classList.add('enter'); };
const B = {};
let kind = store.get('bKind', 'flow');
let curCode = '';

/* 把會破壞語法的括號換成全形，避免使用者輸入的文字被當成語法 */
const BR = /<br\s*\/?>/gi;
const safe1 = s => s.replace(/[\r\n]+/g, ' ').replace(/[()[\]{}<>]/g, c => ({ '(': '（', ')': '）', '[': '［', ']': '］', '{': '｛', '}': '｝', '<': '‹', '>': '›' }[c]));
/* <br> 是刻意的換行，保留下來；其他角括號才換成全形 */
const safe = s => String(s ?? '').split(BR).map(safe1).join('<br/>');
/* 甘特圖任務名稱不支援 <br>，換成空白 */
const noBr = s => String(s ?? '').replace(BR, ' ');
/* 畫布顯示用：依 <br> 拆成多行 */
const lines = s => String(s ?? '').split(BR);
const q = s => String(s ?? '').replace(/[\r\n]+/g, ' ').replace(/"/g, '#quot;');
const BRHINT = '在文字欄按 <kbd>Enter</kbd> 會插入 <code>&lt;br&gt;</code>，讓這段文字換行。';
/* 產生器的文字欄（有 data-br）：Enter 插入 <br>；中文輸入法選字時不攔截 */
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229 || !t.matches?.('#bEditor input[data-br]')) return;
  e.preventDefault();
  t.setRangeText('<br>', t.selectionStart, t.selectionEnd, 'end');
  t.dispatchEvent(new Event('input', { bubbles: true }));
});
const opt = (v, label, cur) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
const clone = o => JSON.parse(JSON.stringify(o));

/* 手動編輯：在程式碼框打字後，預覽改用你輸入的內容，視覺編輯暫停；可隨時回到視覺編輯 */
const bCode = $('#bCode');
const manual = store.get('bManual', {}) || {};
function setManual(on) {
  $('#bMan').hidden = !on;
  const ed = $('#bEditor'); ed.classList.toggle('locked', on); ed.inert = on;
}
const drawB = () => draw(curCode, $('#bPrev'), $('#bErr'));
const update = debounce(async () => {
  const m = manual[kind];
  if (m != null) { curCode = m; if (bCode.value !== m) bCode.value = m; setManual(true); }
  else { curCode = B[kind].code(); bCode.value = curCode; setManual(false); }
  await drawB();
}, 120);
const typed = () => {
  if (manual[kind] == null) { setManual(true); toast('已切換為手動編輯，預覽會跟著你的程式碼更新', 'edit'); }
  manual[kind] = bCode.value; curCode = bCode.value; store.set('bManual', manual);
};
bCode.addEventListener('input', typed);
App.enhanceEditor(bCode, () => { typed(); drawB(); });
$('#bBack').onclick = () => { delete manual[kind]; store.set('bManual', manual); update(); toast('已回到視覺編輯（手動修改已捨棄）'); };
$('#bExport').onclick = () => App.openExport(curCode);

let bTabs = null;
function show(k) {
  if (!B[k]) k = 'flow';
  const first = !bTabs; if (first) bTabs = clipTabs($('#bTabs'), () => $$('#bTabs > button'));
  kind = k; store.set('bKind', k);
  $$('#bTabs > button').forEach((b, i) => { const on = b.dataset.b === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) bTabs.set(i, !first); });
  if (!first) App.enter($('#bEditor'), 4, 200);
  B[k].mount($('#bEditor'));
  update();
}
$('#bTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.b !== kind) show(b.dataset.b); });
$('#bCopy').onclick = () => copy(curCode);
$('#bToPlay').onclick = () => App.openInPlayground(curCode);
let built = false;
App.onShow.builder = () => { if (!built) { built = true; show(kind); } else B[kind].resize?.(); };
refreshers.push(() => { if (built) update(); });

/* =====================================================================
   流程圖：可拖拉的畫布
   ===================================================================== */
const SHAPES = [
  ['rect', '方形', '[', ']'], ['round', '圓角', '(', ')'], ['stadium', '體育場', '([', '])'],
  ['sub', '子程序', '[[', ']]'], ['cyl', '資料庫', '[(', ')]'], ['circle', '圓形', '((', '))'],
  ['dcircle', '雙圓', '(((', ')))'], ['flag', '旗幟', '>', ']'], ['rhombus', '菱形', '{', '}'],
  ['hex', '六角形', '{{', '}}'], ['para', '平行四邊形', '[/', '/]'], ['parar', '反平行', '[\\', '\\]'],
  ['trap', '梯形', '[/', '\\]'], ['trapr', '倒梯形', '[\\', '/]'],
];
const SH = Object.fromEntries(SHAPES.map(s => [s[0], s]));
const EDGES = [
  ['arrow', '箭頭', '-->'], ['open', '實線', '---'], ['dotarrow', '虛線箭頭', '-.->'], ['dot', '虛線', '-.-'],
  ['thick', '粗箭頭', '==>'], ['thickopen', '粗線', '==='], ['circle', '圓點結尾', '--o'], ['cross', '叉叉結尾', '--x'],
  ['both', '雙向箭頭', '<-->'],
];
const ED = Object.fromEntries(EDGES.map(e => [e[0], e]));
const RESERVED = /^(end|graph|flowchart|subgraph|style|class|classDef|click|linkStyle|default|direction)$/i;

const mctx = document.createElement('canvas').getContext('2d');
/* 多行文字：每行一個 tspan，整體垂直置中 */
const tspans = (s, x = 0, y = 0) => { const ls = lines(s); return ls.map((l, i) => `<tspan x="${x}" y="${y + (i - (ls.length - 1) / 2) * LH}">${esc(l) || ' '}</tspan>`).join(''); };
function textW(s) { mctx.font = '14px "Noto Sans TC", sans-serif'; return mctx.measureText(s || ' ').width; }
const LH = 18; // 畫布上多行文字的行高
function nsize(n) {
  const ls = lines(n.label || n.id), t = Math.max(...ls.map(textW)), ex = (ls.length - 1) * LH;
  switch (n.shape) {
    case 'circle': case 'dcircle': { const d = Math.max(58, t + 26, 44 + ex); return [d, d]; }
    case 'rhombus': return [Math.max(90, t + 60), 66 + ex * 1.6];
    case 'hex': return [Math.max(80, t + 46), 44 + ex];
    default: return [Math.max(72, t + 32), 44 + ex];
  }
}
function shapeSvg(shape, w, h) {
  const a = w / 2, b = h / 2, P = pts => `<polygon class="shape" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
  switch (shape) {
    case 'round': return `<rect class="shape" x="${-a}" y="${-b}" width="${w}" height="${h}" rx="12"/>`;
    case 'stadium': return `<rect class="shape" x="${-a}" y="${-b}" width="${w}" height="${h}" rx="${b}"/>`;
    case 'sub': return `<rect class="shape" x="${-a}" y="${-b}" width="${w}" height="${h}" rx="2"/><path class="shape" d="M${-a + 7},${-b}V${b}M${a - 7},${-b}V${b}"/>`;
    case 'cyl': return `<path class="shape" d="M${-a},${-b + 6}a${a},6 0 0,1 ${w},0v${h - 12}a${a},6 0 0,1 ${-w},0z"/><path class="shape" style="fill:none" d="M${-a},${-b + 6}a${a},6 0 0,0 ${w},0"/>`;
    case 'circle': return `<circle class="shape" r="${a}"/>`;
    case 'dcircle': return `<circle class="shape" r="${a}"/><circle class="shape" r="${a - 5}"/>`;
    case 'flag': return P([[-a, -b], [a, -b], [a, b], [-a, b], [-a + 12, 0]]);
    case 'rhombus': return P([[0, -b], [a, 0], [0, b], [-a, 0]]);
    case 'hex': return P([[-a + 12, -b], [a - 12, -b], [a, 0], [a - 12, b], [-a + 12, b], [-a, 0]]);
    case 'para': return P([[-a + 10, -b], [a, -b], [a - 10, b], [-a, b]]);
    case 'parar': return P([[-a, -b], [a - 10, -b], [a, b], [-a + 10, b]]);
    case 'trap': return P([[-a + 10, -b], [a - 10, -b], [a, b], [-a, b]]);
    case 'trapr': return P([[-a, -b], [a, -b], [a - 10, b], [-a + 10, b]]);
    default: return `<rect class="shape" x="${-a}" y="${-b}" width="${w}" height="${h}" rx="3"/>`;
  }
}
function boundary(n, dx, dy) {
  const [w, h] = nsize(n), len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  let t;
  if (n.shape === 'circle' || n.shape === 'dcircle') t = w / 2;
  else if (n.shape === 'rhombus') t = 1 / (Math.abs(ux) / (w / 2) + Math.abs(uy) / (h / 2));
  else t = Math.min(Math.abs(ux) > 1e-6 ? (w / 2) / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? (h / 2) / Math.abs(uy) : 1e9);
  return [n.x + ux * (t + 2), n.y + uy * (t + 2)];
}

const FLOW_PRESETS = {
  login: { dir: 'TD', seq: 7, nodes: [
    { id: 'A', label: '開始', shape: 'stadium', x: 300, y: 40 },
    { id: 'B', label: '輸入帳號密碼', shape: 'para', x: 300, y: 120 },
    { id: 'C', label: '密碼正確?', shape: 'rhombus', x: 300, y: 210 },
    { id: 'D', label: '進入首頁', shape: 'round', x: 160, y: 310, fill: '#d1fae5', stroke: '#059669' },
    { id: 'E', label: '顯示錯誤', shape: 'rect', x: 440, y: 310, fill: '#fee2e2', stroke: '#c1121f' },
    { id: 'F', label: '登入紀錄', shape: 'cyl', x: 160, y: 395 },
  ], edges: [
    { from: 'A', to: 'B', type: 'arrow', label: '' }, { from: 'B', to: 'C', type: 'arrow', label: '' },
    { from: 'C', to: 'D', type: 'arrow', label: '是' }, { from: 'C', to: 'E', type: 'arrow', label: '否' },
    { from: 'E', to: 'B', type: 'dotarrow', label: '重試' }, { from: 'D', to: 'F', type: 'thick', label: '' },
  ] },
  shop: { dir: 'LR', seq: 5, nodes: [
    { id: 'A', label: '瀏覽商品', shape: 'stadium', x: 80, y: 200 },
    { id: 'B', label: '加入購物車', shape: 'rect', x: 230, y: 200 },
    { id: 'C', label: '付款', shape: 'hex', x: 380, y: 200 },
    { id: 'D', label: '訂單資料庫', shape: 'cyl', x: 520, y: 120 },
    { id: 'E', label: '寄送通知', shape: 'flag', x: 520, y: 280 },
  ], edges: [
    { from: 'A', to: 'B', type: 'arrow', label: '' }, { from: 'B', to: 'C', type: 'arrow', label: '結帳' },
    { from: 'C', to: 'D', type: 'arrow', label: '' }, { from: 'C', to: 'E', type: 'dotarrow', label: '非同步' },
  ] },
  blank: { dir: 'TD', seq: 1, nodes: [{ id: 'A', label: '開始', shape: 'stadium', x: 300, y: 60 }], edges: [] },
};

const F = {
  s: store.get('b.flow', null) || clone(FLOW_PRESETS.login),
  sel: null, hist: [], svg: null,
  save() { store.set('b.flow', this.s); },
  commit() { this.hist.push(JSON.stringify(this.s)); if (this.hist.length > 60) this.hist.shift(); },
  undo() { const h = this.hist.pop(); if (!h) return toast('沒有可以復原的動作'); this.s = JSON.parse(h); this.sel = null; this.after(true); },
  node(id) { return this.s.nodes.find(n => n.id === id); },
  newId() {
    const used = new Set(this.s.nodes.map(n => n.id));
    for (let i = 0; i < 26; i++) { const c = String.fromCharCode(65 + i); if (!used.has(c)) return c; }
    let k = this.s.seq || 1; while (used.has('N' + k)) k++; this.s.seq = k + 1; return 'N' + k;
  },
  addNode(x, y, from) {
    this.commit();
    const n = { id: this.newId(), label: '新步驟', shape: 'rect', x, y };
    this.s.nodes.push(n); this.fresh = n.id;
    if (from) this.s.edges.push({ from, to: n.id, type: 'arrow', label: '' });
    this.sel = { k: 'n', id: n.id }; this.after(true);
    setTimeout(() => { const i = $('#fLabel'); if (i) { i.focus(); i.select(); } }, 30);
  },
  delSel() {
    if (!this.sel) return;
    this.commit();
    if (this.sel.k === 'n') {
      const id = this.sel.id;
      this.s.nodes = this.s.nodes.filter(n => n.id !== id);
      this.s.edges = this.s.edges.filter(e => e.from !== id && e.to !== id);
    } else this.s.edges.splice(this.sel.i, 1);
    this.sel = null; this.after(true);
  },
  after(panel) { this.save(); this.drawCanvas(); if (panel) this.panel(); update(); },

  code() {
    const s = this.s, L = [`flowchart ${s.dir}`];
    for (const n of s.nodes) {
      const [, , o, c] = SH[n.shape] || SH.rect;
      L.push(`    ${n.id}${o}"${q(n.label || n.id)}"${c}`);
    }
    for (const e of s.edges) {
      const sy = (ED[e.type] || ED.arrow)[2];
      L.push(`    ${e.from} ${sy}${e.label ? `|"${q(e.label)}"|` : ''} ${e.to}`);
    }
    for (const n of s.nodes) {
      const st = [n.fill && `fill:${n.fill}`, n.fill && 'color:#0f172a', n.stroke && `stroke:${n.stroke}`, n.stroke && 'stroke-width:2px'].filter(Boolean);
      if (st.length) L.push(`    style ${n.id} ${st.join(',')}`);
    }
    return L.join('\n');
  },

  mount(el) {
    el.innerHTML = `
      <div class="canvas-tools">
        <button class="btn sm" id="fAdd">${ic('plus')}新增節點</button>
        <label class="fld" style="flex-direction:row;align-items:center;gap:6px">方向
          <select id="fDir">${[['TD', '上 → 下'], ['LR', '左 → 右'], ['BT', '下 → 上'], ['RL', '右 → 左']].map(([v, l]) => opt(v, `${v}（${l}）`, this.s.dir)).join('')}</select></label>
        <button class="btn sm ghost" id="fLayout" title="依照連線自動排列節點">${ic('grid')}自動排列</button>
        <button class="btn sm ghost" id="fUndo" title="Ctrl+Z">${ic('undo')}復原</button>
        <select id="fPreset" aria-label="載入範例"><option value="">載入範例…</option>${opt('login', '登入流程')}${opt('shop', '購物流程')}${opt('blank', '空白畫布')}</select>
      </div>
      <div class="canvas-wrap"><svg id="fcSvg" aria-label="流程圖畫布"><defs>
        <marker id="mA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="mk" d="M0,0L10,5L0,10z"/></marker>
        <marker id="mO" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse"><circle class="mk" cx="5" cy="5" r="4"/></marker>
        <marker id="mX" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse"><path d="M1,1L9,9M9,1L1,9" stroke="currentColor" style="stroke:var(--mute)" stroke-width="2"/></marker>
      </defs><g id="fcEdges"></g><g id="fcNodes"></g><path id="fcTemp" class="temp" d="" style="pointer-events:none"/></svg></div>
      <div id="fPanel"></div>`;
    this.svg = $('#fcSvg');
    $('#fAdd').onclick = () => {
      const from = this.sel?.k === 'n' ? this.node(this.sel.id) : null;
      if (from) { const h = this.s.dir === 'LR' || this.s.dir === 'RL'; this.addNode(from.x + (h ? 150 : 0), from.y + (h ? 0 : 90), from.id); }
      else { const v = this.vb(); this.addNode(v[0] / 2 + (Math.random() * 80 - 40), v[1] / 2 + (Math.random() * 60 - 30)); }
    };
    $('#fDir').onchange = e => { this.commit(); this.s.dir = e.target.value; this.after(); };
    $('#fUndo').onclick = () => this.undo();
    $('#fLayout').onclick = () => this.autoLayout();
    $('#fPreset').onchange = e => { const p = FLOW_PRESETS[e.target.value]; if (p) { this.commit(); this.s = clone(p); this.sel = null; $('#fDir').value = this.s.dir; this.after(true); } e.target.value = ''; };
    this.bindCanvas();
    this.drawCanvas(); this.panel();
  },
  resize() { this.drawCanvas(); },
  vb() {
    const r = this.svg.getBoundingClientRect();
    let W = Math.max(r.width || 600, 320), H = Math.max(r.height || 440, 300);
    for (const n of this.s.nodes) { const [w, h] = nsize(n); W = Math.max(W, n.x + w / 2 + 30); H = Math.max(H, n.y + h / 2 + 30); }
    return [W, H];
  },
  pt(e) { const p = this.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(this.svg.getScreenCTM().inverse()); },

  drawCanvas() {
    if (!this.svg || !this.svg.isConnected) return;
    const [W, H] = this.vb();
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const sel = this.sel;
    $('#fcEdges').innerHTML = this.s.edges.map((e, i) => {
      const a = this.node(e.from), b = this.node(e.to); if (!a || !b) return '';
      const [x1, y1] = boundary(a, b.x - a.x, b.y - a.y), [x2, y2] = boundary(b, a.x - b.x, a.y - b.y);
      const t = e.type, cls = ['edge', /dot/.test(t) ? 'dot' : '', /thick/.test(t) ? 'thick' : ''].join(' ');
      const me = { arrow: 'mA', dotarrow: 'mA', thick: 'mA', both: 'mA', circle: 'mO', cross: 'mX' }[t];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, elines = lines(e.label), lw = e.label ? Math.max(...elines.map(textW)) * 0.9 + 12 : 0, lh = 22 + (elines.length - 1) * 16;
      return `<g class="eg ${sel?.k === 'e' && sel.i === i ? 'sel' : ''}" data-e="${i}">
        <path class="ehit" d="M${x1},${y1}L${x2},${y2}"/>
        <path class="${cls}" d="M${x1},${y1}L${x2},${y2}" ${me ? `marker-end="url(#${me})"` : ''} ${t === 'both' ? 'marker-start="url(#mA)"' : ''}/>
        ${e.label ? `<g class="elbl" style="pointer-events:none"><rect x="${mx - lw / 2}" y="${my - lh / 2}" width="${lw}" height="${lh}" rx="5"/><text>${elines.map((l, i) => `<tspan x="${mx}" y="${my + (i - (elines.length - 1) / 2) * 16}">${esc(l) || ' '}</tspan>`).join('')}</text></g>` : ''}
      </g>`;
    }).join('');
    const coarse = matchMedia('(pointer: coarse)').matches; // 觸控：連線點放大、觸控熱區 44px
    $('#fcNodes').innerHTML = this.s.nodes.map(n => {
      const [w] = nsize(n);
      const st = [n.fill && `--nf:${n.fill}`, n.stroke && `--ns:${n.stroke}`].filter(Boolean).join(';');
      return `<g class="node ${sel?.k === 'n' && sel.id === n.id ? 'sel' : ''}" data-n="${esc(n.id)}" transform="translate(${n.x},${n.y})">
        <g style="${st}" class="${this.fresh === n.id ? 'pop' : ''}">${shapeSvg(n.shape, ...nsize(n))}</g>
        <text class="lbl" style="${n.fill ? 'fill:#10131a' : ''}">${tspans(n.label || n.id)}</text>
        <circle class="handle" cx="${w / 2 + 2}" cy="0" r="${coarse ? 10 : 7}"/>
        <circle class="hhit" data-h="${esc(n.id)}" cx="${w / 2 + 2}" cy="0" r="${coarse ? 22 : 12}"><title>拖曳到其他節點以建立連線</title></circle>
      </g>`;
    }).join('');
    this.fresh = null;
  },

  bindCanvas() {
    const svg = this.svg; let drag = null, lp = null, lastTap = null;
    const cancelLP = () => { clearTimeout(lp); lp = null; };
    svg.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      this.closeMenu();
      const p = this.pt(e), h = e.target.closest('[data-h]'), ng = e.target.closest('.node'), eg = e.target.closest('.eg');
      if (h) {
        drag = { mode: 'link', from: h.dataset.h };
      } else if (ng) {
        const n = this.node(ng.dataset.n);
        this.sel = { k: 'n', id: n.id }; this.panel();
        drag = { mode: 'move', n, dx: p.x - n.x, dy: p.y - n.y, sx: e.clientX, sy: e.clientY, moved: false, snap: JSON.stringify(this.s) };
        ng.classList.add('dragging');
      } else if (eg) {
        this.sel = { k: 'e', i: +eg.dataset.e }; this.panel(); this.drawCanvas();
        drag = { mode: 'edge', sx: e.clientX, sy: e.clientY };
      } else {
        // 自行判斷「點兩下」：iOS Safari 在 touch-action:none 的畫布上不會送出 dblclick
        const now = performance.now();
        if (lastTap && now - lastTap.t < 350 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24) {
          lastTap = null; this.addNode(Math.round(p.x), Math.round(p.y)); return;
        }
        lastTap = { t: now, x: e.clientX, y: e.clientY };
        if (this.sel) { this.sel = null; this.panel(); this.drawCanvas(); }
        return;
      }
      // 長按（觸控）開啟選單；移動超過 8px 就視為拖曳
      if (drag.mode !== 'link') {
        const sel = this.sel;
        lp = setTimeout(() => { lp = null; if (!drag || drag.moved) return; drag = null; this.drawCanvas(); this.openMenu(e.clientX, e.clientY, sel); }, 500);
      }
      svg.setPointerCapture(e.pointerId); e.preventDefault();
      this.drawCanvas();
    });
    svg.addEventListener('contextmenu', e => {
      e.preventDefault();
      const ng = e.target.closest('.node'), eg = e.target.closest('.eg');
      if (ng) this.sel = { k: 'n', id: ng.dataset.n }; else if (eg) this.sel = { k: 'e', i: +eg.dataset.e }; else return;
      cancelLP(); drag = null; this.panel(); this.drawCanvas(); this.openMenu(e.clientX, e.clientY, this.sel);
    });
    svg.addEventListener('pointermove', e => {
      if (!drag) return;
      const p = this.pt(e);
      if (drag.mode === 'edge') return;
      if (drag.mode === 'move') {
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
        cancelLP();
        drag.n.x = Math.max(20, Math.round(p.x - drag.dx)); drag.n.y = Math.max(20, Math.round(p.y - drag.dy)); drag.moved = true;
        this.drawCanvas();
      } else {
        const a = this.node(drag.from);
        $('#fcTemp').setAttribute('d', `M${a.x},${a.y}L${p.x},${p.y}`);
      }
    });
    const end = e => {
      cancelLP();
      if (!drag) return;
      const d = drag; drag = null;
      $('#fcTemp').setAttribute('d', '');
      if (d.mode === 'edge') return;
      if (d.mode === 'move') { if (d.moved) { this.hist.push(d.snap); this.save(); } this.drawCanvas(); return; }
      const el = document.elementFromPoint(e.clientX, e.clientY), tg = el && el.closest && el.closest('#fcSvg .node');
      if (tg && tg.dataset.n !== d.from) {
        if (this.s.edges.some(x => x.from === d.from && x.to === tg.dataset.n)) return toast('這條連線已經存在');
        this.commit();
        this.s.edges.push({ from: d.from, to: tg.dataset.n, type: 'arrow', label: '' });
        this.sel = { k: 'e', i: this.s.edges.length - 1 }; this.after(true);
      } else if (!tg && e.type === 'pointerup') {
        const p = this.pt(e), a = this.node(d.from);
        if (Math.hypot(p.x - a.x, p.y - a.y) > 50) this.addNode(Math.round(p.x), Math.round(p.y), d.from);
      }
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    if (!F.keysBound) {
      F.keysBound = true;
      document.addEventListener('keydown', e => {
        if (kind !== 'flow' || $('#v-builder').hidden) return;
        if (e.key === 'Escape' && F.menu) { F.closeMenu(true); return; }
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || F.menu || $('#kbdDlg').open || $('#expDlg').open || $('#bEditor').inert) return;
        if ((e.key === 'Delete' || e.key === 'Backspace') && F.sel) { e.preventDefault(); F.delSel(); }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); F.undo(); }
      });
    }
    if (!F.ro) { F.ro = new ResizeObserver(() => F.drawCanvas()); }
    F.ro.observe(svg);
  },

  /* iPad 慣例：長按或右鍵叫出情境選單，從觸發點展開 */
  openMenu(cx, cy, sel) {
    this.closeMenu();
    if (!sel) return;
    const wrap = this.svg.parentElement, r = wrap.getBoundingClientRect();
    const items = sel.k === 'n'
      ? [['edit', '編輯文字', () => this.focusField('#fLabel')], ['plus', '從這裡接下一步', () => $('#fAdd').click()],
         ['copy', '複製節點', () => this.dupNode(sel.id)], 0, ['trash', '刪除節點', () => this.delSel(), 'danger']]
      : [['edit', '編輯線上文字', () => this.focusField('#eLabel')], ['swap', '反轉方向', () => $('#eRev').click()], 0,
         ['trash', '刪除連線', () => this.delSel(), 'danger']];
    const m = document.createElement('div');
    m.className = 'cmenu'; m.setAttribute('role', 'menu');
    m.innerHTML = items.map((it, i) => it ? `<button role="menuitem" data-k="${i}" class="${it[3] || ''}">${ic(it[0])}${it[1]}</button>` : '<hr>').join('');
    wrap.appendChild(m);
    const W = m.offsetWidth, H = m.offsetHeight;
    let x = cx - r.left, y = cy - r.top;
    const fx = x + W > r.width - 8, fy = y + H > r.height - 8;
    if (fx) x = Math.max(8, x - W); if (fy) y = Math.max(8, y - H);
    m.style.left = x + 'px'; m.style.top = y + 'px';
    m.style.setProperty('--ox', fx ? '100%' : '0'); m.style.setProperty('--oy', fy ? '100%' : '0');
    m.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const f = items[+b.dataset.k][2]; this.closeMenu(); f(); });
    m.addEventListener('keydown', e => {
      const bs = [...m.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus(); }
    });
    this.menu = m;
    m.querySelector('button').focus({ preventScroll: true });
    this.outside = e => { if (!m.contains(e.target)) this.closeMenu(); };
    setTimeout(() => document.addEventListener('pointerdown', this.outside, true), 0);
  },
  closeMenu(refocus) {
    if (!this.menu) return;
    this.menu.remove(); this.menu = null; // 離場即時移除：使用者已經做出選擇
    document.removeEventListener('pointerdown', this.outside, true);
    if (refocus) this.svg.focus?.();
  },
  focusField(sel) { const i = $(sel); if (i) { i.scrollIntoView({ block: 'nearest' }); i.focus(); i.select(); } },
  dupNode(id) {
    const n = this.node(id); if (!n) return;
    this.commit();
    const c = { ...clone(n), id: this.newId(), x: n.x + 30, y: n.y + 30 };
    this.s.nodes.push(c); this.fresh = c.id; this.sel = { k: 'n', id: c.id }; this.after(true);
  },

  autoLayout() {
    const s = this.s; if (!s.nodes.length) return;
    this.commit();
    const ids = s.nodes.map(n => n.id), lvl = Object.fromEntries(ids.map(i => [i, 0]));
    const indeg = Object.fromEntries(ids.map(i => [i, 0]));
    s.edges.forEach(e => { if (e.from !== e.to) indeg[e.to]++; });
    let roots = ids.filter(i => !indeg[i]); if (!roots.length) roots = [ids[0]];
    const seen = new Set(roots), qu = [...roots];
    while (qu.length) {
      const c = qu.shift();
      for (const e of s.edges) if (e.from === c && !seen.has(e.to)) { lvl[e.to] = lvl[c] + 1; seen.add(e.to); qu.push(e.to); }
    }
    ids.forEach(i => { if (!seen.has(i)) lvl[i] = 0; });
    const groups = {}; ids.forEach(i => (groups[lvl[i]] ||= []).push(i));
    const horiz = s.dir === 'LR' || s.dir === 'RL', rev = s.dir === 'BT' || s.dir === 'RL';
    const maxL = Math.max(...Object.keys(groups).map(Number));
    for (const [l, g] of Object.entries(groups)) {
      const L2 = rev ? maxL - l : +l;
      g.forEach((id, k) => {
        const n = this.node(id), off = (k - (g.length - 1) / 2);
        if (horiz) { n.x = 90 + L2 * 170; n.y = 220 + off * 90; }
        else { n.y = 50 + L2 * 95; n.x = 300 + off * 170; }
      });
    }
    const minX = Math.min(...s.nodes.map(n => n.x - nsize(n)[0] / 2)), minY = Math.min(...s.nodes.map(n => n.y - nsize(n)[1] / 2));
    s.nodes.forEach(n => { n.x += 20 - Math.min(minX, 20); n.y += 20 - Math.min(minY, 20); });
    this.after();
  },

  panel() {
    const P = $('#fPanel'); if (!P) return;
    const sel = this.sel;
    if (sel?.k === 'n') {
      const n = this.node(sel.id); if (!n) { this.sel = null; return this.panel(); }
      P.innerHTML = `<div class="bsec"><h3>節點設定</h3>
        <div class="row">
          <label class="fld" style="width:110px">ID<input type="text" id="fId" value="${esc(n.id)}"></label>
          <label class="fld" style="flex:1">顯示文字<input type="text" id="fLabel" data-br enterkeyhint="enter" value="${esc(n.label)}"></label>
        </div>
        <p class="fhint">${BRHINT}</p>
        <p class="note" style="margin:10px 0 6px">形狀</p>
        <div class="shapes">${SHAPES.map(([k, name]) => `<button data-s="${k}" class="${n.shape === k ? 'on' : ''}" title="${name}"><svg viewBox="-24 -15 48 30">${shapeSvg(k, k.includes('circle') ? 26 : 40, k.includes('circle') ? 26 : k === 'rhombus' ? 26 : 22)}</svg>${name}</button>`).join('')}</div>
        <div class="row" style="margin-top:12px">
          <label class="fld" style="flex-direction:row;align-items:center;gap:6px">填色 <input type="color" id="fFill" value="${n.fill || '#eef4fb'}"></label>
          <label class="fld" style="flex-direction:row;align-items:center;gap:6px">邊框 <input type="color" id="fStroke" value="${n.stroke || '#0b4f8a'}"></label>
          <button class="btn sm ghost" id="fNoColor">清除顏色</button>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn sm" id="fNext">${ic('plus')}從這裡接下一步</button>
          <button class="btn sm red" id="fDel">${ic('trash')}刪除節點</button>
        </div></div>`;
      $('#fLabel').oninput = e => { n.label = e.target.value; this.save(); this.drawCanvas(); update(); };
      $('#fLabel').onfocus = () => this.commit();
      $('#fId').onchange = e => {
        const v = e.target.value.trim();
        if (v === n.id) return;
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(v) || RESERVED.test(v)) { toast('ID 只能用英文字母、數字、底線，且不能是保留字'); e.target.value = n.id; return; }
        if (this.node(v)) { toast('這個 ID 已經被使用'); e.target.value = n.id; return; }
        this.commit();
        this.s.edges.forEach(x => { if (x.from === n.id) x.from = v; if (x.to === n.id) x.to = v; });
        n.id = v; this.sel.id = v; this.after();
      };
      $$('.shapes button', P).forEach(b => b.onclick = () => { this.commit(); n.shape = b.dataset.s; $$('.shapes button', P).forEach(x => x.classList.toggle('on', x === b)); this.after(); });
      $('#fFill').onchange = e => { this.commit(); n.fill = e.target.value; this.after(); };
      $('#fStroke').onchange = e => { this.commit(); n.stroke = e.target.value; this.after(); };
      $('#fNoColor').onclick = () => { this.commit(); delete n.fill; delete n.stroke; this.after(true); };
      $('#fNext').onclick = () => $('#fAdd').click();
      $('#fDel').onclick = () => this.delSel();
    } else if (sel?.k === 'e') {
      const e = this.s.edges[sel.i]; if (!e) { this.sel = null; return this.panel(); }
      const a = this.node(e.from), b = this.node(e.to);
      P.innerHTML = `<div class="bsec"><h3>連線設定：${esc(noBr(a?.label || e.from))} → ${esc(noBr(b?.label || e.to))}</h3>
        <div class="row">
          <label class="fld">線條樣式<select id="eType">${EDGES.map(([k, n, s]) => opt(k, `${s}　${n}`, e.type)).join('')}</select></label>
          <label class="fld" style="flex:1">線上文字（可留空）<input type="text" id="eLabel" data-br enterkeyhint="enter" value="${esc(e.label)}" placeholder="例如：是、否"></label>
        </div><p class="fhint">${BRHINT}</p>
        <div class="row" style="margin-top:12px">
          <button class="btn sm ghost" id="eRev">${ic('swap')}反轉方向</button>
          <button class="btn sm red" id="eDel">${ic('trash')}刪除連線</button>
        </div></div>`;
      $('#eType').onchange = x => { this.commit(); e.type = x.target.value; this.after(); };
      $('#eLabel').onfocus = () => this.commit();
      $('#eLabel').oninput = x => { e.label = x.target.value; this.save(); this.drawCanvas(); update(); };
      $('#eRev').onclick = () => { this.commit(); [e.from, e.to] = [e.to, e.from]; this.after(true); };
      $('#eDel').onclick = () => this.delSel();
    } else {
      P.innerHTML = `<div class="bsec"><h3>怎麼操作</h3>
        <ul class="howto">
          <li><span class="k">${ic('plus')}</span><span><b>點兩下空白處</b>或按「新增節點」建立節點</span></li>
          <li><span class="k">${ic('grid')}</span><span><b>拖曳節點</b>移動位置（Mermaid 會自動排版，位置只影響畫布）</span></li>
          <li><span class="k">${ic('send')}</span><span>從節點右側的<b style="color:var(--acc)">綠點</b>拖到另一個節點＝建立連線；拖到空白處＝建立新節點並連線</span></li>
          <li><span class="k">${ic('shapes')}</span><span><b>點一下</b>節點或連線即可修改文字、形狀、顏色、線條樣式</span></li>
          <li><span class="k">${ic('edit')}</span><span><b>長按</b>或<b>按右鍵</b>節點、連線，開啟快速選單（編輯、複製、刪除）</span></li>
          <li><span class="k">${ic('undo')}</span><span><kbd>Delete</kbd> 刪除選取項目　<kbd>Ctrl</kbd>+<kbd>Z</kbd> 復原</span></li>
        </ul></div>`;
    }
  },
};
B.flow = F;

/* =====================================================================
   循序圖：表單
   ===================================================================== */
const ARROWS = [['->>', '實線箭頭（請求）'], ['-->>', '虛線箭頭（回應）'], ['->', '實線'], ['-->', '虛線'], ['-x', '實線叉（失敗）'], ['--x', '虛線叉'], ['-)', '非同步'], ['--)', '虛線非同步'], ['<<->>', '雙向']];
const BLOCKS = [['loop', '迴圈 loop'], ['alt', '條件 alt'], ['opt', '可選 opt'], ['par', '平行 par'], ['critical', '關鍵 critical'], ['break', '中斷 break']];
const SEQ_DEFAULT = {
  auto: true, seq: 4,
  parts: [{ id: 'P1', label: '使用者', type: 'actor' }, { id: 'P2', label: '網站', type: 'participant' }, { id: 'P3', label: '資料庫', type: 'participant' }],
  items: [
    { k: 'msg', from: 'P1', to: 'P2', arrow: '->>', text: '送出登入表單', act: '+' },
    { k: 'msg', from: 'P2', to: 'P3', arrow: '->>', text: '查詢帳號', act: '' },
    { k: 'msg', from: 'P3', to: 'P2', arrow: '-->>', text: '回傳資料', act: '' },
    { k: 'block', t: 'alt', text: '密碼正確' },
    { k: 'msg', from: 'P2', to: 'P1', arrow: '-->>', text: '登入成功', act: '' },
    { k: 'else', text: '密碼錯誤' },
    { k: 'msg', from: 'P2', to: 'P1', arrow: '--x', text: '顯示錯誤', act: '' },
    { k: 'end' },
    { k: 'note', pos: 'right of', who: 'P1', text: '完成登入流程' },
  ],
};
const S = {
  s: store.get('b.seq', null) || clone(SEQ_DEFAULT),
  save() { store.set('b.seq', this.s); update(); },
  code() {
    const s = this.s, L = ['sequenceDiagram'];
    if (s.auto) L.push('    autonumber');
    for (const p of s.parts) L.push(`    ${p.type} ${p.id} as ${safe(p.label || p.id).replace(/;/g, '#59;')}`);
    let d = 1; const t = x => safe(x).replace(/;/g, '#59;');
    for (const it of s.items) {
      const ind = '    '.repeat(Math.max(1, it.k === 'else' || it.k === 'end' ? d - 1 : d));
      if (it.k === 'msg') L.push(`${ind}${it.from}${it.arrow}${it.act || ''}${it.to}: ${t(it.text)}`);
      else if (it.k === 'note') L.push(`${ind}Note ${it.pos} ${it.pos === 'over' && it.who2 && it.who2 !== it.who ? it.who + ',' + it.who2 : it.who}: ${t(it.text)}`);
      else if (it.k === 'block') { L.push(`${ind}${it.t} ${t(it.text)}`); d++; }
      else if (it.k === 'else') L.push(`${ind}${it.t === 'par' ? 'and' : 'else'} ${t(it.text)}`);
      else if (it.k === 'end') { L.push(`${ind}end`); d = Math.max(1, d - 1); }
    }
    return L.join('\n');
  },
  mount(el) { this.el = el; this.render(); },
  render() {
    const s = this.s, el = this.el;
    const pOpts = cur => s.parts.map(p => opt(p.id, p.label || p.id, cur)).join('');
    let depth = 0;
    const itemsH = s.items.map((it, i) => {
      if (it.k === 'end' || it.k === 'else') depth = Math.max(0, depth - 1);
      const pad = `style="margin-left:${depth * 18}px"`;
      let body;
      if (it.k === 'msg') body = `<select data-f="from" aria-label="發送者">${pOpts(it.from)}</select>
        <select data-f="arrow" aria-label="箭頭">${ARROWS.map(([v, l]) => opt(v, `${v} ${l}`, it.arrow)).join('')}</select>
        <select data-f="to" aria-label="接收者">${pOpts(it.to)}</select>
        <select data-f="act" aria-label="啟動" title="啟動長條">${opt('', '—', it.act)}${opt('+', '+ 啟動', it.act)}${opt('-', '− 結束', it.act)}</select>
        <input type="text" data-f="text" data-br value="${esc(it.text)}" placeholder="訊息內容">`;
      else if (it.k === 'note') body = `<span class="tag">Note</span><select data-f="pos">${opt('right of', '右側', it.pos)}${opt('left of', '左側', it.pos)}${opt('over', '上方', it.pos)}</select>
        <select data-f="who">${pOpts(it.who)}</select>${it.pos === 'over' ? `<select data-f="who2" title="跨到">${opt('', '（只有一位）', it.who2 || '')}${pOpts(it.who2)}</select>` : ''}
        <input type="text" data-f="text" data-br value="${esc(it.text)}" placeholder="註記內容">`;
      else if (it.k === 'block') body = `<select data-f="t">${BLOCKS.map(([v, l]) => opt(v, l, it.t)).join('')}</select><input type="text" data-f="text" data-br value="${esc(it.text)}" placeholder="條件說明">`;
      else if (it.k === 'else') body = `<span class="tag">else / and</span><input type="text" data-f="text" data-br value="${esc(it.text)}" placeholder="另一個條件">`;
      else body = `<span class="tag">end</span><span class="note">區塊結束</span>`;
      if (it.k === 'block') depth++;
      return `<div class="item" data-i="${i}" ${pad}><span class="ix">${i + 1}</span>${body}${MV}</div>`;
    }).join('');
    el.innerHTML = `
      <div class="bsec"><h3>參與者</h3><div class="ilist" id="sParts">${s.parts.map((p, i) => `
        <div class="item" data-p="${i}"><select data-f="type">${opt('participant', '方框 participant', p.type)}${opt('actor', '人物 actor', p.type)}</select>
        <input type="text" data-f="label" value="${esc(p.label)}" placeholder="名稱" aria-label="參與者名稱">${MV}</div>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="sAddP">${ic('plus')}新增參與者</button>
        <label class="fld chk" style="margin-left:auto"><input type="checkbox" id="sAuto" ${s.auto ? 'checked' : ''}> 自動編號 autonumber</label></div></div>
      <div class="bsec"><h3>訊息與流程</h3><div class="ilist" id="sItems">${itemsH || '<p class="note">還沒有訊息，從下方按鈕新增。</p>'}</div>
        <div class="row" style="margin-top:10px">
          <button class="btn sm" data-add="msg">${ic('plus')}訊息</button><button class="btn sm ghost" data-add="note">${ic('plus')}註記</button>
          <button class="btn sm ghost" data-add="block">${ic('plus')}區塊開始</button><button class="btn sm ghost" data-add="else">${ic('plus')}else/and</button><button class="btn sm ghost" data-add="end">${ic('plus')}end</button>
        </div><p class="note" style="margin-top:8px">區塊（loop、alt…）要用「end」結束；alt 用 else 分支，par 用 and。縮排會自動處理。</p><p class="fhint">${BRHINT}</p></div>`;
    markFresh(el, this.fresh); this.fresh = null;
    $('#sAuto').onchange = e => { s.auto = e.target.checked; this.save(); };
    $('#sAddP').onclick = () => { s.parts.push({ id: 'P' + (s.seq++), label: '參與者' + (s.parts.length + 1), type: 'participant' }); this.fresh = `#sParts [data-p="${s.parts.length - 1}"]`; this.save(); this.render(); };
    $$('[data-add]', el).forEach(b => b.onclick = () => {
      const a = s.parts[0]?.id, z = s.parts[1]?.id || a, k = b.dataset.add;
      if (!a) return toast('請先新增參與者');
      s.items.push(k === 'msg' ? { k, from: a, to: z, arrow: '->>', text: '訊息', act: '' }
        : k === 'note' ? { k, pos: 'right of', who: a, text: '註記' }
        : k === 'block' ? { k, t: 'loop', text: '條件' } : k === 'else' ? { k, text: '其他情況' } : { k });
      this.fresh = `#sItems [data-i="${s.items.length - 1}"]`; this.save(); this.render();
    });
    const wire = (box, arr, isPart) => {
      box.addEventListener('input', e => {
        const row = e.target.closest('.item'), f = e.target.dataset.f; if (!row || !f) return;
        const o = arr[+(row.dataset.i ?? row.dataset.p)];
        o[f] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; this.save();
        if (e.target.tagName === 'SELECT' && (f === 'pos' || f === 't')) this.render();
      });
      box.addEventListener('change', e => { if (isPart && e.target.dataset.f === 'label') this.render(); });
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        const i = +(b.closest('.item').dataset.i ?? b.closest('.item').dataset.p), a = b.dataset.a;
        if (a === 'del') {
          if (isPart) {
            const id = arr[i].id;
            if (s.items.some(x => x.from === id || x.to === id || x.who === id || x.who2 === id)) return toast('這位參與者還有訊息，請先刪除相關訊息');
          }
          arr.splice(i, 1);
        } else { const j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }
        this.save(); this.render();
      });
    };
    wire($('#sParts'), s.parts, true);
    wire($('#sItems'), s.items, false);
  },
};
B.seq = S;

/* =====================================================================
   圓餅圖
   ===================================================================== */
const PIE_DEFAULT = { title: '每月支出', showData: true, custom: false, slices: [
  { label: '房租', value: 15000, color: '#0b4f8a' }, { label: '伙食', value: 9000, color: '#c1121f' },
  { label: '交通', value: 2500, color: '#e9a23b' }, { label: '娛樂', value: 4000, color: '#3a9d7a' }, { label: '儲蓄', value: 8000, color: '#7c6fd6' }] };
const PALETTE = ['#0b4f8a', '#c1121f', '#e9a23b', '#3a9d7a', '#7c6fd6', '#d9577f', '#3fa7c7', '#8a6d3b', '#5b6170', '#9bbf3c', '#e2733a', '#4b5bd6'];
const Pi = {
  s: store.get('b.pie', null) || clone(PIE_DEFAULT),
  save() { store.set('b.pie', this.s); update(); },
  code() {
    const s = this.s, L = [];
    if (s.custom) {
      L.push('---', 'config:', '  theme: base', '  themeVariables:');
      s.slices.slice(0, 12).forEach((x, i) => L.push(`    pie${i + 1}: "${x.color}"`));
      L.push('---');
    }
    L.push('pie' + (s.showData ? ' showData' : ''));
    if (s.title) L.push(`    title ${safe(s.title)}`);
    for (const x of s.slices) L.push(`    "${q(x.label)}" : ${Number(x.value) || 0}`);
    return L.join('\n');
  },
  mount(el) { this.el = el; this.render(); },
  bars() {
    const tot = this.s.slices.reduce((a, x) => a + Math.max(0, +x.value || 0), 0) || 1;
    return this.s.slices.map(x => `<div style="display:flex;gap:8px;align-items:center;font-size:13px"><span style="width:6em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.label)}</span>
      <span style="flex:1;height:8px;background:var(--muted);border-radius:99px;overflow:hidden"><i style="display:block;height:100%;width:${(Math.max(0, +x.value || 0) / tot * 100).toFixed(1)}%;background:${this.s.custom ? esc(x.color) : 'var(--acc)'};border-radius:99px"></i></span>
      <span style="width:4em;text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums">${(Math.max(0, +x.value || 0) / tot * 100).toFixed(1)}%</span></div>`).join('');
  },
  render() {
    const s = this.s, el = this.el;
    el.innerHTML = `<div class="bsec"><h3>圓餅圖設定</h3>
      <div class="row"><label class="fld" style="flex:1">標題<input type="text" id="pT" value="${esc(s.title)}"></label></div>
      <div class="row"><label class="fld chk"><input type="checkbox" id="pS" ${s.showData ? 'checked' : ''}> 顯示數值 showData</label>
      <label class="fld chk"><input type="checkbox" id="pC" ${s.custom ? 'checked' : ''}> 自訂每塊顏色</label></div></div>
      <div class="bsec"><h3>資料</h3><div class="ilist" id="pList">${s.slices.map((x, i) => `
        <div class="item" data-i="${i}">${s.custom ? `<input type="color" data-f="color" value="${esc(x.color || PALETTE[i % 12])}" aria-label="顏色">` : `<span class="ix">${i + 1}</span>`}
        <input type="text" data-f="label" value="${esc(x.label)}" placeholder="項目" aria-label="項目名稱">
        <input type="number" data-f="value" value="${esc(x.value)}" min="0" step="any" style="width:7.5em" aria-label="數值">${MV}</div>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn sm" id="pAdd">${ic('plus')}新增項目</button><button class="btn sm ghost" id="pSort">${ic('sort')}依數值排序</button></div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:14px" id="pBars">${this.bars()}</div></div>`;
    markFresh(el, this.fresh); this.fresh = null;
    $('#pT').oninput = e => { s.title = e.target.value; this.save(); };
    $('#pS').onchange = e => { s.showData = e.target.checked; this.save(); };
    $('#pC').onchange = e => { s.custom = e.target.checked; this.save(); this.render(); };
    $('#pAdd').onclick = () => { s.slices.push({ label: '新項目', value: 10, color: PALETTE[s.slices.length % 12] }); this.fresh = `#pList [data-i="${s.slices.length - 1}"]`; this.save(); this.render(); };
    $('#pSort').onclick = () => { s.slices.sort((a, b) => (+b.value || 0) - (+a.value || 0)); this.save(); this.render(); };
    const box = $('#pList');
    box.addEventListener('input', e => { const r = e.target.closest('.item'); if (!r) return; s.slices[+r.dataset.i][e.target.dataset.f] = e.target.value; this.save(); $('#pBars').innerHTML = this.bars(); });
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const i = +b.closest('.item').dataset.i;
      if (b.dataset.a === 'del') s.slices.splice(i, 1); else { const j = b.dataset.a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= s.slices.length) return; [s.slices[i], s.slices[j]] = [s.slices[j], s.slices[i]]; }
      this.save(); this.render();
    });
  },
};
B.pie = Pi;

/* =====================================================================
   甘特圖
   ===================================================================== */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const GANTT_DEFAULT = () => ({ title: '產品上線計畫', axis: '%m/%d', weekends: false, seq: 6, tasks: [
  { id: 't1', sec: '規劃', name: '需求訪談', st: 'done', mode: 'date', start: today(), after: '', dur: 4 },
  { id: 't2', sec: '規劃', name: '撰寫規格', st: 'active', mode: 'after', start: today(), after: 't1', dur: 3 },
  { id: 't3', sec: '開發', name: '前端開發', st: '', mode: 'after', start: today(), after: 't2', dur: 8 },
  { id: 't4', sec: '開發', name: '後端開發', st: 'crit', mode: 'after', start: today(), after: 't2', dur: 10 },
  { id: 't5', sec: '上線', name: '正式上線', st: 'milestone', mode: 'after', start: today(), after: 't4', dur: 0 },
] });
const G = {
  s: store.get('b.gantt', null) || GANTT_DEFAULT(),
  save() { store.set('b.gantt', this.s); update(); },
  code() {
    const s = this.s, L = ['gantt'];
    if (s.title) L.push(`    title ${safe(s.title)}`);
    L.push('    dateFormat YYYY-MM-DD', `    axisFormat ${s.axis || '%m/%d'}`);
    if (s.weekends) L.push('    excludes weekends');
    const order = []; s.tasks.forEach(t => { const k = t.sec || '未分類'; if (!order.includes(k)) order.push(k); });
    const ids = new Set(s.tasks.map(t => t.id));
    for (const sec of order) {
      L.push(`    section ${safe(noBr(sec)).replace(/[:#]/g, ' ')}`);
      for (const t of s.tasks.filter(x => (x.sec || '未分類') === sec)) {
        const tags = [];
        if (t.st === 'crit-active') tags.push('crit', 'active'); else if (t.st) tags.push(t.st);
        const start = t.mode === 'after' && ids.has(t.after) && t.after !== t.id ? `after ${t.after}` : (t.start || today());
        const dur = t.st === 'milestone' ? '0d' : `${Math.max(1, Math.round(+t.dur || 1))}d`;
        L.push(`        ${safe(noBr(t.name || '任務')).replace(/[:#;]/g, ' ')} :${[...tags, t.id, start, dur].join(', ')}`);
      }
    }
    return L.join('\n');
  },
  mount(el) { this.el = el; this.render(); },
  render() {
    const s = this.s, el = this.el;
    const secs = [...new Set(s.tasks.map(t => t.sec).filter(Boolean))];
    const ST = [['', '一般'], ['done', '已完成'], ['active', '進行中'], ['crit', '關鍵'], ['crit-active', '關鍵＋進行中'], ['milestone', '里程碑']];
    el.innerHTML = `<div class="bsec"><h3>甘特圖設定</h3>
      <div class="row"><label class="fld" style="flex:1">標題<input type="text" id="gT" value="${esc(s.title)}"></label>
      <label class="fld">座標格式<select id="gA">${[['%m/%d', '月/日'], ['%Y-%m-%d', '年-月-日'], ['%b %d', 'Jan 05'], ['%m月%d日', '1月5日']].map(([v, l]) => opt(v, l, s.axis)).join('')}</select></label></div>
      <div class="row"><label class="fld chk"><input type="checkbox" id="gW" ${s.weekends ? 'checked' : ''}> 排除週末 excludes weekends</label></div></div>
      <div class="bsec"><h3>任務</h3><datalist id="gSecs">${secs.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
      <div class="ilist" id="gList">${s.tasks.map((t, i) => `
        <div class="item" data-i="${i}" style="flex-direction:column;align-items:stretch">
          <div class="row"><input type="text" data-f="sec" list="gSecs" value="${esc(t.sec)}" placeholder="分組" style="flex:0 1 7em" aria-label="分組">
            <input type="text" data-f="name" value="${esc(t.name)}" placeholder="任務名稱" style="flex:1" aria-label="任務名稱">
            <select data-f="st" aria-label="狀態">${ST.map(([v, l]) => opt(v, l, t.st)).join('')}</select></div>
          <div class="row"><select data-f="mode" aria-label="開始方式">${opt('date', '開始日期', t.mode)}${opt('after', '接在…之後', t.mode)}</select>
            ${t.mode === 'after' ? `<select data-f="after" aria-label="前一個任務">${s.tasks.filter(x => x.id !== t.id).map(x => opt(x.id, x.name || x.id, t.after)).join('')}</select>`
              : `<input type="date" data-f="start" value="${esc(t.start)}" aria-label="開始日期">`}
            ${t.st === 'milestone' ? '<span class="note">里程碑（0 天）</span>' : `<label class="fld" style="flex-direction:row;align-items:center;gap:4px"><input type="number" data-f="dur" value="${esc(t.dur)}" min="1" style="width:5em" aria-label="天數"> 天</label>`}
            <span class="grow"></span>${MV}</div>
        </div>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm" id="gAdd">${ic('plus')}新增任務</button></div></div>`;
    markFresh(el, this.fresh); this.fresh = null;
    $('#gT').oninput = e => { s.title = e.target.value; this.save(); };
    $('#gA').onchange = e => { s.axis = e.target.value; this.save(); };
    $('#gW').onchange = e => { s.weekends = e.target.checked; this.save(); };
    $('#gAdd').onclick = () => {
      const last = s.tasks[s.tasks.length - 1];
      s.tasks.push({ id: 't' + (s.seq++), sec: last?.sec || '階段一', name: '新任務', st: '', mode: last ? 'after' : 'date', start: today(), after: last?.id || '', dur: 3 });
      this.fresh = `#gList [data-i="${s.tasks.length - 1}"]`; this.save(); this.render();
    };
    const box = $('#gList');
    box.addEventListener('input', e => {
      const r = e.target.closest('.item'), f = e.target.dataset.f; if (!r || !f) return;
      const t = s.tasks[+r.dataset.i]; t[f] = e.target.value;
      if (f === 'mode' && t.mode === 'after' && !t.after) t.after = s.tasks.find(x => x.id !== t.id)?.id || '';
      this.save();
      if (f === 'mode' || f === 'st') this.render();
    });
    box.addEventListener('change', e => { if (e.target.dataset.f === 'name' || e.target.dataset.f === 'sec') this.render(); });
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const i = +b.closest('.item').dataset.i;
      if (b.dataset.a === 'del') {
        const id = s.tasks[i].id; s.tasks.splice(i, 1);
        s.tasks.forEach(t => { if (t.after === id) { t.mode = 'date'; t.after = ''; } });
      } else { const j = b.dataset.a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= s.tasks.length) return; [s.tasks[i], s.tasks[j]] = [s.tasks[j], s.tasks[i]]; }
      this.save(); this.render();
    });
  },
};
B.gantt = G;

/* =====================================================================
   心智圖：樹狀編輯
   ===================================================================== */
const MSH = [['', '預設'], ['sq', '[方形]'], ['rd', '(圓角)'], ['ci', '((圓形))'], ['bang', '))爆炸(('], ['cloud', ')雲朵('], ['hex', '{{六角形}}']];
const MWRAP = { sq: ['[', ']'], rd: ['(', ')'], ci: ['((', '))'], bang: ['))', '(('], cloud: [')', '('], hex: ['{{', '}}'] };
const MIND_DEFAULT = { text: '週末旅行', shape: 'ci', kids: [
  { text: '交通', shape: '', kids: [{ text: '高鐵', shape: '', kids: [] }, { text: '租車', shape: '', kids: [] }] },
  { text: '住宿', shape: 'sq', kids: [{ text: '民宿', shape: '', kids: [] }] },
  { text: '行程', shape: 'rd', kids: [{ text: '老街', shape: '', kids: [] }, { text: '夜市', shape: '', kids: [] }, { text: '溫泉', shape: 'bang', kids: [] }] },
  { text: '預算', shape: 'hex', kids: [] },
] };
const M = {
  s: store.get('b.mind', null) || clone(MIND_DEFAULT),
  save() { store.set('b.mind', this.s); update(); },
  code() {
    const L = ['mindmap']; let k = 0;
    const walk = (n, d) => {
      const t = safe(n.text || '節點'), w = MWRAP[n.shape];
      L.push('  '.repeat(d + 1) + (w || d === 0 ? `n${k++}${(w || MWRAP.rd)[0]}${t}${(w || MWRAP.rd)[1]}` : t));
      n.kids.forEach(c => walk(c, d + 1));
    };
    walk(this.s, 0);
    return L.join('\n');
  },
  mount(el) { this.el = el; this.render(); },
  render() {
    const rows = [];
    const walk = (n, d, path) => {
      rows.push(`<div class="item" data-p="${path.join('.')}" style="margin-left:${d * 22}px">
        <span class="ix">${d === 0 ? '根' : '└'}</span>
        <input type="text" data-f="text" data-br value="${esc(n.text)}" aria-label="節點文字">
        <select data-f="shape" aria-label="形狀">${MSH.map(([v, l]) => opt(v, l, n.shape)).join('')}</select>
        <button class="ibtn" data-a="add" aria-label="新增子節點" title="新增子節點">${ic('plus')}</button>
        ${d ? `<button class="ibtn del" data-a="del" aria-label="刪除" title="刪除（含子節點）">${ic('x')}</button>` : ''}</div>`);
      n.kids.forEach((c, i) => walk(c, d + 1, [...path, i]));
    };
    walk(this.s, 0, []);
    this.el.innerHTML = `<div class="bsec"><h3>心智圖結構</h3><p class="note" style="margin-bottom:10px">按「＋」新增子節點，縮排代表層級。輸入的括號會自動換成全形，避免破壞語法。${BRHINT}</p>
      <div class="ilist" id="mList">${rows.join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm ghost" id="mReset">${ic('reset')}還原範例</button></div></div>`;
    markFresh(this.el, this.fresh); this.fresh = null;
    const get = p => p === '' ? this.s : p.split('.').reduce((n, i) => n.kids[+i], this.s);
    const box = $('#mList');
    box.addEventListener('input', e => { const r = e.target.closest('.item'); if (!r) return; get(r.dataset.p)[e.target.dataset.f] = e.target.value; this.save(); });
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const p = b.closest('.item').dataset.p;
      if (b.dataset.a === 'add') { const n = get(p); n.kids.push({ text: '新想法', shape: '', kids: [] }); this.fresh = `[data-p="${p === '' ? '' : p + '.'}${n.kids.length - 1}"]`; }
      else { const parts = p.split('.'), i = +parts.pop(); get(parts.join('.')).kids.splice(i, 1); }
      this.save(); this.render();
      if (b.dataset.a === 'add') { const ins = $$('#mList input[type=text]'); const last = [...ins].reverse().find(x => x.value === '新想法'); last?.focus(); last?.select(); }
    });
    $('#mReset').onclick = () => { this.s = clone(MIND_DEFAULT); this.save(); this.render(); };
  },
};
B.mind = M;
}
