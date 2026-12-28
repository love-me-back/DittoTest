/* 念想：梦角自主收藏库。所有决策均由本地逻辑执行，不接入外部 AI。 */
(function () {
  'use strict';
  const sid = (typeof SESSION_ID !== 'undefined' && SESSION_ID) ? SESSION_ID : 'default';
  const prefix = (typeof APP_PREFIX !== 'undefined' && APP_PREFIX) ? APP_PREFIX : 'DITTO_';
  const KEY = prefix + sid + '_nianxiang_v1';
  const MUSIC_KEY = 'musicDiaryData_v1';
  const DEFAULT = { version: 1, items: [], cardCandidates: [], lastOrganizedAt: 0, nextOrganizeAt: 0, organizeLog: [] };
  let data = load(), root = null, timer = null, activeTab = 'messages';

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT)), v && typeof v === 'object' ? v : {});
    } catch (_) { return JSON.parse(JSON.stringify(DEFAULT)); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { console.warn('[念想] 保存失败', e); }
  }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function rid(s) {
    let h = 2166136261;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function msgCandidates() {
    let list = [];
    try { if (typeof messages !== 'undefined' && Array.isArray(messages)) list = messages; } catch (_) {}
    return list.filter(m => m && m.sender === 'user' && !m.deleted && !m.ghostMessage)
      .map(m => {
        const at = m.timestamp instanceof Date ? m.timestamp.getTime() : (new Date(m.timestamp || 0).getTime() || 0);
        const body = String(m.text || m.content || (m.image ? '[图片消息]' : '[非文字消息]'));
        const key = 'msg:' + (m.id != null ? String(m.id) : rid([m.sender, at, body, m.image || ''].join('|')));
        return { key, type: 'messages', title: '',
          preview: body, sender: m.sender || '', at, image: m.image || m.imageUrl || '', source: 'zhi' };
      });
  }
  function musicCandidates() {
    try {
      const d = JSON.parse(localStorage.getItem(MUSIC_KEY) || '{}');
      return (Array.isArray(d.preferences) ? d.preferences : []).filter(p => (!p.source || p.source === 'partner') && (!p.sessionId || p.sessionId === sid)).map((p, i) => {
        const song = String(p.song || p.title || '').trim();
        if (!song) return null;
        const at = Number(p.at || 0);
        return { key: 'music:' + (p.id || rid(song + '|' + at + '|' + i)), type: 'music', title: song,
          preview: p.artist || p.note || '梦角偏好的音乐', at, source: 'music-diary' };
      }).filter(Boolean);
    } catch (_) { return []; }
  }
  function cardCandidates() {
    return (Array.isArray(data.cardCandidates) ? data.cardCandidates : []).map(c => ({
      key: 'card:' + String(c.cardId || c.id || rid((c.name || '') + '|' + (c.image || ''))),
      type: 'album', title: String(c.name || c.title || '未命名照片卡'),
      preview: String(c.rarity || c.grade || '地球online获得'),
      image: c.image || c.imageUrl || '', cardId: c.cardId || c.id || '',
      at: Number(c.acquiredAt || c.at || 0), source: 'earth-online'
    }));
  }
  function syncCandidates() {
    const all = msgCandidates().concat(musicCandidates(), cardCandidates());
    data.items = data.items.filter(x => x.type !== 'messages' || x.sender === 'user'); // 旧版收进来的非用户消息一并移除
    const known = new Set(data.items.map(x => x.key));
    all.forEach(x => {
      if (!known.has(x.key)) data.items.push(Object.assign({}, x, { active: x.type === 'music', addedAt: Date.now() }));
      else {
        const old = data.items.find(y => y.key === x.key);
        if (old) Object.assign(old, x);
      }
    });
    save();
  }
  function randomInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
    return x;
  }
  function organize(force) {
    syncCandidates();
    const now = Date.now();
    if (!force && data.nextOrganizeAt && now < data.nextOrganizeAt) return false;
    const pool = data.items.slice();
    if (!pool.length) {
      data.lastOrganizedAt = now; data.nextOrganizeAt = now + 24 * 60 * 60 * 1000; save(); return false;
    }
    const pct = randomInt(10, 33);
    const count = Math.max(1, Math.ceil(pool.length * pct / 100));
    const chosen = shuffle(pool).slice(0, count);
    let changed = 0;
    chosen.forEach((item, i) => {
      // 梦角随机决定留下或放下；保证每轮至少出现一次收藏状态变化。
      const shouldToggle = Math.random() < 0.5 || (i === 0 && changed === 0);
      if (shouldToggle) { item.active = !item.active; item.updatedAt = now; changed++; }
    });
    data.lastOrganizedAt = now;
    data.nextOrganizeAt = now + 24 * 60 * 60 * 1000;
    data.organizeLog.push({ at: now, percent: pct, reviewed: count, changed });
    data.organizeLog = data.organizeLog.slice(-90);
    save();
    if (root && root.isConnected) render();
    return true;
  }
  function fmt(at) {
    if (!at) return '';
    try { return new Date(at).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }); } catch (_) { return ''; }
  }
  function close() {
    if (root) { root.remove(); root = null; }
    if (timer) { clearInterval(timer); timer = null; }
    const home = document.getElementById('ditto-home-screen');
    if (home) home.style.display = 'flex';
  }
  const opened = new Map();
  const when = x => x.at || x.addedAt || 0;
  const monday = t => { const d = new Date(t); d.setHours(0,0,0,0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
  const md = d => (d.getMonth() + 1) + '月' + d.getDate() + '日';
  function weeksHtml(list) {
    const weeks = new Map();
    list.slice().sort((a, b) => when(b) - when(a)).forEach(x => {
      const w = monday(when(x)).getTime(), day = new Date(when(x)).toDateString();
      if (!weeks.has(w)) weeks.set(w, new Map());
      if (!weeks.get(w).has(day)) weeks.get(w).set(day, []);
      weeks.get(w).get(day).push(x);
    });
    return [...weeks].map(([w, days], i) => {
      const start = new Date(w), end = new Date(w); end.setDate(end.getDate() + 6);
      const count = [...days.values()].reduce((n, a) => n + a.length, 0);
      const body = [...days].map(([day, items]) => {
        const d = new Date(day);
        return `<h3 class="nx-day"><span>${md(d)} 周${'日一二三四五六'[d.getDay()]}</span></h3><div class="nx-lines">${items.map(x => `<div class="nx-line">${x.image ? `<img src="${esc(x.image)}" alt="">` : ''}<p>${esc(x.preview || '')}</p><time>${new Date(when(x)).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}</time></div>`).join('')}</div>`;
      }).join('');
      const isOpen = opened.has(w) ? opened.get(w) : i === 0;
      return `<details class="nx-week" data-week="${w}" ${isOpen ? 'open' : ''}><summary><b>${start.getFullYear() !== new Date().getFullYear() ? start.getFullYear() + '年' : ''}${md(start)} – ${md(end)}</b><em>${count}</em><i class="fas fa-chevron-down"></i></summary>${body}</details>`;
    }).join('');
  }
  function render() {
    if (!root) return;
    const tabs = [
      ['messages', '消息', 'comment-dots'],
      ['music', '音乐', 'music'],
      ['album', '图鉴相册', 'images']
    ];
    const visible = data.items.filter(x => x.type === activeTab && x.active).sort((a,b) => (b.at || b.updatedAt || 0) - (a.at || a.updatedAt || 0));
    const total = data.items.filter(x => x.active).length;
    const tabHtml = tabs.map(t => `<button class="nx-tab ${activeTab === t[0] ? 'active' : ''}" data-tab="${t[0]}"><i class="fas fa-${t[2]}"></i><span>${t[1]}</span><em>${data.items.filter(x=>x.type===t[0]&&x.active).length}</em></button>`).join('');
    const cards = visible.map(x => {
      const media = x.image ? `<img class="nx-thumb" src="${esc(x.image)}" alt="">` : `<div class="nx-thumb nx-placeholder"><i class="fas fa-${x.type==='music'?'music':x.type==='album'?'image':'quote-left'}"></i></div>`;
      return `<article class="nx-item">${media}<div class="nx-item-main"><b>${esc(x.title)}</b><p>${esc(x.preview || '')}</p><small>${esc(fmt(x.at || x.addedAt))}${x.sender ? ' · '+(x.sender==='user'?'用户':'梦角') : ''}</small></div></article>`;
    }).join('');
    root.innerHTML = `<div class="nx-shell">
      <header class="nx-head"><button class="nx-back" aria-label="返回"><i class="fas fa-arrow-left"></i></button><div><small>DITTO · PRIVATE COLLECTION</small><h1>念想</h1><p>梦角留在这里的东西</p></div><span class="nx-total"><b>${total}</b><small>件收藏</small></span></header>
      <nav class="nx-tabs">${tabHtml}</nav>
      <main class="nx-content">${visible.length ? (activeTab === 'messages' ? weeksHtml(visible) : `<div class="nx-list">${cards}</div>`) : `<div class="nx-empty"><i class="fas fa-${activeTab==='messages'?'comment-dots':activeTab==='music'?'music':'images'}"></i><b>${activeTab==='messages'?'还没有留下消息':activeTab==='music'?'还没有收藏音乐':'相册暂时空着'}</b><p>${activeTab==='album'?'从地球online获得的照片卡片，将由梦角自行决定是否收藏。':'梦角的收藏会在日常相处中慢慢留下。'}</p></div>`}</main>
      <footer class="nx-foot"><span><i class="fas fa-sparkles"></i> 梦角自主整理</span><span>每24小时 · 随机整理10%–33%</span></footer>
    </div>`;
    root.querySelectorAll('.nx-week').forEach(d => d.addEventListener('toggle', () => opened.set(Number(d.dataset.week), d.open)));
    root.querySelector('.nx-back')?.addEventListener('click', close);
    root.querySelectorAll('.nx-tab').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.tab; render(); }));
  }
  function open() {
    syncCandidates();
    if (!data.lastOrganizedAt) {
      // 首次建立时只从现有内容中随机留下少量念想，不改动来源资料。
      const pool = data.items.slice(), n = pool.length ? Math.max(1, Math.ceil(pool.length * randomInt(10, 33) / 100)) : 0;
      shuffle(pool).slice(0, n).forEach(x => { x.active = true; x.updatedAt = Date.now(); });
      data.lastOrganizedAt = Date.now(); data.nextOrganizeAt = Date.now() + 24 * 60 * 60 * 1000; save();
    } else organize(false);
    const home = document.getElementById('ditto-home-screen');
    if (home) home.style.display = 'none';
    if (timer) { clearInterval(timer); timer = null; }
    if (root) root.remove();
    root = document.createElement('section');
    root.id = 'nianxiang-app';
    document.body.appendChild(root);
    render();
    timer = setInterval(() => organize(false), 60 * 1000);
  }

  // 地球online接入接口：只登记持有卡，不自动改变持有权；由念想整理逻辑决定是否收藏。
  window.nianxiangRegisterCard = function (card) {
    if (!card || typeof card !== 'object') return false;
    const id = String(card.cardId || card.id || '').trim();
    if (!id) return false;
    if (!data.cardCandidates.some(c => String(c.cardId || c.id) === id)) {
      data.cardCandidates.push({ cardId: id, name: card.name || card.title || '未命名照片卡', image: card.image || card.imageUrl || '', rarity: card.rarity || card.grade || '', acquiredAt: Number(card.acquiredAt || Date.now()) });
      syncCandidates(); save();
    }
    return true;
  };
  window.nianxiangSetCardFavorite = function (cardId, favorite) {
    const key = 'card:' + String(cardId);
    const item = data.items.find(x => x.key === key);
    if (!item) return false;
    item.active = !!favorite; item.updatedAt = Date.now(); save();
    if (root && root.isConnected) render();
    return true;
  };
  window.dittoNianxiang = open;
  window.nianxiangRefresh = function () { syncCandidates(); if (root && root.isConnected) render(); };
  window.addEventListener('storage', e => { if (e.key === MUSIC_KEY && root && root.isConnected) { syncCandidates(); render(); } });
  // 每分钟检查到期；页面关闭时仍由下次启动补执行。
  setInterval(() => { if (data.nextOrganizeAt && Date.now() >= data.nextOrganizeAt) organize(false); }, 60 * 1000);
})();
