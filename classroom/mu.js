/* 月經平權宇宙・智慧教室共用工具 */
(function () {
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let tt = 0;
  const toast = msg => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
  const client = storageKey => {
    if (!window.supabase || !window.MU_CONFIG) return null;
    return window.supabase.createClient(MU_CONFIG.url, MU_CONFIG.key, { auth: { storageKey, persistSession: true, autoRefreshToken: true } });
  };
  /* 把資料庫錯誤翻成好懂的中文 */
  const msg = e => {
    if (!e) return '';
    const m = e.message || String(e);
    if (/[一-鿿]/.test(m)) return m;
    if (/Invalid login credentials/i.test(m)) return '帳號或密碼不正確';
    if (/Email not confirmed/i.test(m)) return '這個帳號還沒有完成信箱驗證';
    if (/Anonymous sign-ins are disabled/i.test(m)) return '學生登入功能尚未開啟，請老師到 Supabase 打開 Anonymous sign-ins';
    if (/Failed to fetch|NetworkError|network/i.test(m)) return '網路連線不穩，請稍後再試';
    if (/rate limit/i.test(m)) return '嘗試太多次了，請稍等一下再試';
    return '發生錯誤：' + m;
  };
  const joinURL = code => new URL('join.html?code=' + encodeURIComponent(code), location.href).href;
  window.MU = { $, $$, esc, toast, client, msg, joinURL };
})();
