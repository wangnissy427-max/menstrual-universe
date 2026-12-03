/* 月經平權宇宙・智慧教室橋接程式
   放在每顆星球頁面最後；只有網址帶 ?cls=teacher 或 ?cls=student 時才會啟動，自己探索模式完全不受影響。 */
(() => {
  const mode = new URLSearchParams(location.search).get('cls');
  if (mode !== 'teacher' && mode !== 'student') return;
  const bs = () => window.__bs;
  const post = m => { try { parent.postMessage(Object.assign({ src: 'mu-bridge' }, m), '*'); } catch (e) {} };
  const tabs = () => [...document.querySelectorAll('#stage .tabs .tb')];
  const curTab = () => tabs().findIndex(b => b.classList.contains('on'));
  const stations = () => [...document.querySelectorAll('#steps .st')].map(b => b.title || '');
  let locked = mode === 'student', target = null, offAt = 0;

  /* 學生被鎖定時，看得出導覽列不能按 */
  const css = document.createElement('style');
  css.textContent = `body.mu-lock #steps,body.mu-lock #prev,body.mu-lock #nextSt,body.mu-lock .home,body.mu-lock [data-go],body.mu-lock [data-next]{opacity:.38;filter:grayscale(.6);cursor:not-allowed}
  .mu-tip{position:fixed;left:50%;top:72px;transform:translateX(-50%);z-index:200;background:#3E2F55;color:#fff;padding:8px 18px;border-radius:14px;font:700 16px "Noto Sans TC",sans-serif;opacity:0;transition:opacity .3s;pointer-events:none}.mu-tip.on{opacity:1}`;
  document.head.appendChild(css);
  const tip = document.createElement('div'); tip.className = 'mu-tip'; document.body.appendChild(tip);
  let tt = 0; const say = t => { tip.textContent = t; tip.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => tip.classList.remove('on'), 1800); };
  const setLock = v => { locked = v; document.body.classList.toggle('mu-lock', v); };
  setLock(locked);

  /* 擋住換站的按鈕（同一站裡的題目、分頁照常可以操作） */
  const NAV = '#steps,#prev,#nextSt,[data-go],[data-next],a[data-home],.home';
  document.addEventListener('click', e => {
    if (!locked) return; const n = e.target.closest(NAV); if (!n) return;
    e.preventDefault(); e.stopImmediatePropagation(); say('跟著老師的腳步喔！');
  }, true);
  document.addEventListener('keydown', e => {
    if (locked && (e.key === 'ArrowLeft' || (e.key === 'ArrowRight' && e.shiftKey))) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  const goto = (st, tab) => {
    const b = bs(); if (!b) return;
    if (typeof st === 'number' && st >= 0 && b.state.cur !== st) b.go(st);
    if (typeof tab === 'number' && tab >= 0) setTimeout(() => { const t = tabs()[tab]; if (t && !t.classList.contains('on')) t.click(); }, 80);
  };
  addEventListener('message', e => {
    const d = e.data; if (!d || d.src !== 'mu-cls') return;
    if (d.t === 'lock') setLock(!!d.locked);
    if (d.t === 'goto') { target = { station: d.station, tab: d.tab }; goto(d.station, d.tab); }
  });

  /* 回報目前位置；學生被頁面帶離老師的站時，稍後拉回來 */
  let last = '';
  setInterval(() => {
    const b = bs(); if (!b) return;
    const p = { station: b.state.cur, tab: curTab() }, k = p.station + '|' + p.tab;
    if (k !== last) { last = k; post({ t: 'pos', station: p.station, tab: p.tab, stations: stations(), tabs: tabs().map(x => x.textContent.trim()) }); }
    if (mode === 'student' && locked && target && p.station !== target.station) {
      if (!offAt) offAt = Date.now();
      else if (Date.now() - offAt > 1500 && !document.querySelector('.finish')) { offAt = 0; goto(target.station, target.tab); }
    } else offAt = 0;
  }, 400);
  post({ t: 'ready', stations: stations() });
})();
