/* Mermaid 渲染包裝：依序排隊渲染、錯誤處理、依頁面明暗自動選主題 */
window.MM = (() => {
  let n = 0, queue = Promise.resolve(), curKey = '';
  const FONT = '"Noto Sans TC", "Trebuchet MS", Verdana, Arial, sans-serif';

  function isDark() {
    const t = document.documentElement.dataset.theme;
    if (t === 'dark') return true;
    if (t === 'light') return false;
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function init(theme, htmlLabels, width) {
    const th = !theme || theme === 'auto' ? (isDark() ? 'dark' : 'default') : theme;
    const key = th + '|' + htmlLabels + '|' + width;
    if (key === curKey) return;
    curKey = key;
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: th,
      fontFamily: FONT,
      htmlLabels,
      flowchart: { htmlLabels },
      gantt: { useWidth: width },
    });
  }

  function clean(id) {
    for (const s of ['d' + id, id]) document.getElementById(s)?.remove();
  }

  /* 回傳 {svg} 或 {error}；所有渲染排隊進行，避免 mermaid 同時渲染互相干擾 */
  function render(code, opts = {}) {
    const job = queue.then(async () => {
      if (!window.mermaid) return { error: 'Mermaid 函式庫尚未載入，請檢查網路連線。' };
      init(opts.theme, opts.htmlLabels !== false, Math.max(500, Math.min(1400, Math.round((opts.width || 900) / 50) * 50)));
      const id = 'mmd' + (++n);
      try {
        await window.mermaid.parse(code);
        const { svg } = await window.mermaid.render(id, code);
        clean(id);
        return { svg };
      } catch (e) {
        clean(id);
        return { error: tidy(e) };
      }
    });
    queue = job.catch(() => {});
    return job;
  }

  function tidy(e) {
    let m = (e && (e.message || e.str)) || String(e);
    m = m.replace(/^Error:\s*/, '');
    if (/No diagram type detected/i.test(m)) m = '找不到圖表類型：第一行要是 flowchart、sequenceDiagram、pie 等宣告。\n' + m;
    return m;
  }

  return { render, isDark };
})();
