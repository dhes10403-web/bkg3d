import { cloudBackend, demoBackend, explain, NOW } from './backend.js';
import { seed } from './demo-data.js';

const COMPANY = '祥富興業環保行';
const ROLES = { admin: '管理員', editor: '會計（可記帳）', viewer: '檢視（只能看）' };
const TYPES = { in: '收入', out: '支出', transfer: '轉帳' };
const KINDS = ['現金', '銀行存款', '支票', '其他'];
const DEFAULT_CATS = {
  inCats: ['回收物銷售', '清運服務費', '拆除清理', '其他收入'],
  outCats: ['收購回收物', '處理費／進場費', '油資', '車輛維修', '薪資', '租金', '水電電信', '稅費規費', '雜支']
};
const LABELS = {
  date: '日期', type: '類別', amount: '金額', accountId: '帳戶', toAccountId: '轉入帳戶', category: '科目', party: '往來對象',
  voucher: '發票／單據號碼', note: '備註', deleted: '刪除', name: '名稱', kind: '種類', opening: '期初餘額', active: '啟用',
  role: '權限', email: '電子郵件', inCats: '收入科目', outCats: '支出科目'
};

/* ---------- 小工具 ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fmt = n => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US');
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const monthShift = k => { const d = new Date(); return ymd(new Date(d.getFullYear(), d.getMonth() + k, 1)).slice(0, 7); };
const clock = ms => { const d = new Date(ms); return `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const half = s => String(s ?? '').replace(/[０-９－]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[,，$＄\s]/g, '');
const options = (pairs, cur) => pairs.map(([v, t]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`).join('');

let be;
const S = { me: null, accounts: [], entries: [], users: [], cats: DEFAULT_CATS, view: 'home', shown: 200, logs: [], logN: 100 };
const F0 = () => ({ period: 'month', from: '', to: '', type: '', account: '', category: '', q: '', deleted: false });
let filter = F0();
const canEdit = () => ['admin', 'editor'].includes(S.me?.role);
const isAdmin = () => S.me?.role === 'admin';
const accName = id => S.accounts.find(a => a.id === id)?.name || (id ? '（未知帳戶）' : '');

/* ---------- 計算 ---------- */
// 一筆帳對某帳戶（acc 為空＝全公司）餘額的影響；公司內部轉帳對總額是 0。
function effect(e, acc) {
  if (e.deleted) return 0;
  if (e.type === 'transfer') return !acc ? 0 : (e.toAccountId === acc ? e.amount : 0) - (e.accountId === acc ? e.amount : 0);
  return acc && e.accountId !== acc ? 0 : e.type === 'in' ? e.amount : -e.amount;
}
const opening = acc => S.accounts.reduce((s, a) => s + (!acc || a.id === acc ? a.opening : 0), 0);
const balance = (acc, upto = today()) => S.entries.reduce((s, e) => e.date <= upto ? s + effect(e, acc) : s, opening(acc));
function flow(month) {
  const r = { in: 0, out: 0 };
  for (const e of S.entries) if (!e.deleted && e.type !== 'transfer' && e.date.startsWith(month)) r[e.type] += e.amount;
  return r;
}

/* ---------- 儲存 ---------- */
let inflight = 0, failed = false;
function sync() {
  const el = $('#sync');
  if (!el) return;
  const off = !navigator.onLine && !be.demo;
  el.className = failed ? 'bad' : inflight || off ? 'busy' : '';
  el.textContent = failed ? '上次儲存失敗' : off ? (inflight ? '離線，連線後自動上傳' : '離線中') : inflight ? '儲存中…' : be.demo ? '已存在這台裝置' : '已存到雲端';
}
async function track(p) {
  inflight++; sync();
  try { await p; failed = false; }
  catch (e) { failed = true; toast('沒有存成功：' + explain(e)); throw e; }
  finally { inflight--; sync(); }
}
const show = (k, v) => k === 'type' ? TYPES[v] : k === 'role' ? ROLES[v] : /ccountId$/.test(k) ? accName(v)
  : ['amount', 'opening'].includes(k) && v !== undefined ? fmt(v) : typeof v === 'boolean' ? (v ? '是' : '否') : Array.isArray(v) ? v.join('、') : String(v ?? '');
// 每次寫入都和一筆修改紀錄綁在同一批，資料庫規則會強制檢查。
function save(col, id, patch, { old, label, action, extra = [] }) {
  const logId = be.newId();
  const by = { id: S.me.id, name: col === 'users' && id === S.me.id && patch.name || S.me.name };
  const changes = Object.keys(patch).filter(k => old ? old[k] !== patch[k] : patch[k] !== '' && k !== 'deleted')
    .map(k => ({ f: LABELS[k] || k, from: old ? show(k, old[k]) : '', to: show(k, patch[k]) }));
  const data = { ...patch, updatedAt: NOW, updatedBy: by.id, updatedByName: by.name, logId };
  if (!old) Object.assign(data, { createdAt: NOW, createdByName: by.name });
  return track(be.commit([
    { col, id, data }, ...extra,
    { col: 'logs', id: logId, data: { at: NOW, by: by.id, byName: by.name, col, target: id, action: action || (old ? '修改' : '新增'), label, changes } }
  ]));
}
const entryLabel = e => `${e.date} ${TYPES[e.type]} ${fmt(e.amount)}${e.party ? ' ' + e.party : ''}`;
function setDeleted(e, deleted) {
  save('entries', e.id, { deleted }, { old: e, label: entryLabel(e), action: deleted ? '刪除' : '復原' }).catch(() => {});
  toast(deleted ? '已刪除這筆' : '已復原', deleted ? { text: '復原', run: () => setDeleted({ ...e, deleted: true }, false) } : null);
}

let toastTimer;
function toast(msg, act) {
  const box = document.createElement('div');
  box.textContent = msg;
  if (act) {
    const b = document.createElement('button');
    b.className = 'link'; b.textContent = act.text;
    b.onclick = () => { $('#toast').replaceChildren(); act.run(); };
    box.append(b);
  }
  $('#toast').replaceChildren(box);
  // 開著的 dialog 在最上層，提示要放進去才看得到
  ($('#dlg').open ? $('#dlg') : document.body).append($('#toast'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').replaceChildren(), 7000);
}

/* ---------- 隨改隨存表單 ---------- */
const FORMS = {
  entries: {
    title: '帳目',
    keys: ['date', 'type', 'amount', 'accountId', 'toAccountId', 'category', 'party', 'voucher', 'note', 'deleted'],
    label: entryLabel,
    read(d) {
      const amount = Number(half(d.amount));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return '請選日期';
      if (!half(d.amount)) return '請輸入金額';
      if (!/^\d{1,12}$/.test(half(d.amount)) || !amount) return '金額要是大於 0 的整數';
      if (!d.accountId) return '請選帳戶';
      const tr = d.type === 'transfer';
      if (tr && !d.toAccountId) return '請選轉入帳戶';
      if (tr && d.toAccountId === d.accountId) return '轉出和轉入不能是同一個帳戶';
      return { ...d, amount, toAccountId: tr ? d.toAccountId : '', category: tr ? '' : d.category };
    },
    body(d) {
      const accs = cur => [['', '請選擇'], ...S.accounts.filter(a => a.active || a.id === cur).map(a => [a.id, a.name + (a.active ? '' : '（停用）')])];
      const tr = d.type === 'transfer', cats = d.type === 'in' ? S.cats.inCats : S.cats.outCats;
      const list = d.category && !cats.includes(d.category) ? [...cats, d.category] : cats;
      return `<div class="seg" role="group" aria-label="類別">${Object.entries(TYPES).map(([k, t]) =>
        `<button type="button" data-type="${k}" aria-pressed="${d.type === k}">${t}</button>`).join('')}</div>
      <label>金額（元）<input class="amt" name="amount" inputmode="numeric" autocomplete="off" value="${esc(d.amount)}"></label>
      <div class="pair"><label>日期<input type="date" name="date" value="${esc(d.date)}"></label>
      <label>${tr ? '轉出帳戶' : '帳戶'}<select name="accountId">${options(accs(d.accountId), d.accountId)}</select></label></div>
      ${tr ? `<label>轉入帳戶<select name="toAccountId">${options(accs(d.toAccountId), d.toAccountId)}</select></label>`
        : `<label>科目<select name="category">${options([['', '未分類'], ...list.map(c => [c, c])], d.category)}</select></label>`}
      <label>往來對象<input name="party" list="parties" maxlength="60" value="${esc(d.party)}"></label>
      <datalist id="parties">${[...new Set(S.entries.map(e => e.party).filter(Boolean))].slice(0, 300).map(p => `<option value="${esc(p)}">`).join('')}</datalist>
      <label>發票／單據號碼<input name="voucher" maxlength="40" value="${esc(d.voucher)}"></label>
      <label>備註<textarea name="note" rows="3" maxlength="1000">${esc(d.note)}</textarea></label>`;
    }
  },
  accounts: {
    title: '帳戶',
    keys: ['name', 'kind', 'opening', 'active', 'note'],
    label: a => a.name,
    read(d) {
      if (!d.name.trim()) return '請輸入帳戶名稱';
      if (!/^-?\d{1,12}$/.test(half(d.opening) || '0')) return '期初餘額要是整數';
      return { ...d, name: d.name.trim(), opening: Number(half(d.opening)) + 0 };
    },
    body: d => `<label>帳戶名稱<input name="name" maxlength="60" placeholder="例如：現金、合作金庫" value="${esc(d.name)}"></label>
      <label>種類<select name="kind">${options(KINDS.map(k => [k, k]), d.kind)}</select></label>
      <label>期初餘額（開始用本系統時的金額，透支請加負號）<input class="amt" name="opening" autocomplete="off" value="${esc(d.opening)}"></label>
      <label>備註<textarea name="note" rows="2" maxlength="500">${esc(d.note)}</textarea></label>
      <label class="check"><input type="checkbox" name="active"${d.active ? ' checked' : ''}>使用中（取消後不能再選，但餘額仍計入公司總額）</label>`
  },
  users: {
    title: '使用者',
    keys: ['name', 'role', 'active'],
    label: u => u.name,
    read: d => d.name.trim() ? { ...d, name: d.name.trim() } : '請輸入姓名',
    body: d => `<label>姓名<input name="name" maxlength="40" value="${esc(d.name)}"></label>
      <label>權限<select name="role">${options(Object.entries(ROLES), d.role)}</select></label>
      <label class="check"><input type="checkbox" name="active"${d.active ? ' checked' : ''}>允許登入</label>
      <button type="button" data-do="resetmail">寄送重設密碼信</button>`
  }
};
let form = null; // { col, id, isNew, base, draft, timer }
const recordOf = (col, id) => S[col].find(r => r.id === id);
const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));

function openForm(col, rec, isNew) {
  const keys = FORMS[col].keys;
  form = { col, id: isNew ? be.newId() : rec.id, isNew, base: isNew ? null : pick(rec, keys), draft: pick(rec, keys) };
  drawForm();
  if (!$('#dlg').open) $('#dlg').showModal();
  if (isNew) $('#dlg').querySelector('.amt, [name=name]')?.focus();
}
function drawForm() {
  const f = FORMS[form.col], ro = form.col === 'users' ? !isAdmin() : !canEdit();
  const rec = recordOf(form.col, form.id);
  $('#dlg').innerHTML = `<form class="form" autocomplete="off">
    <div class="head"><h2 id="dlg-title">${ro ? '' : form.isNew ? '新增' : '修改'}${f.title}</h2><button type="button" data-do="close">完成</button></div>
    <p id="save-state"></p><fieldset class="form" style="border:0;padding:0;margin:0"${ro ? ' disabled' : ''}>${f.body(form.draft)}</fieldset>
    ${form.col === 'entries' && !ro ? '<div class="bar"><button type="button" class="main" data-do="again">再記一筆</button><button type="button" class="danger" data-do="delete">刪除這筆</button></div>' : ''}
    ${rec ? `<p class="mute">${esc(rec.createdByName)} 於 ${clock(rec.createdAt)} 建立，${esc(rec.updatedByName)} 於 ${clock(rec.updatedAt)} 最後修改</p>` : ''}</form>`;
  state();
}
function state(msg, bad) {
  const el = $('#save-state');
  if (!el || !form) return;
  el.className = bad ? 'err' : '';
  el.textContent = msg || (!canEdit() ? '你的權限只能檢視' : form.isNew ? '填好必要欄位就會自動儲存' : '修改後會自動儲存');
}
const dirty = () => form && (form.isNew ? FORMS[form.col].keys.some(k => ['amount', 'name', 'party', 'note', 'voucher'].includes(k) && form.draft[k])
  : FORMS[form.col].keys.some(k => !same(k)));
function same(k) {
  const d = form.draft[k], b = form.base?.[k];
  return ['amount', 'opening'].includes(k) ? half(d) !== '' && Number(half(d)) === b : d === b;
}
// 把目前有效的內容存起來。回傳 false 代表還有內容沒辦法存。
function flush() {
  if (!form) return true;
  clearTimeout(form.timer); form.timer = null;
  const f = FORMS[form.col];
  if (!dirty()) { state(); return true; }
  const data = f.read(form.draft);
  if (typeof data === 'string') { state('尚未儲存：' + data, true); return false; }
  const old = form.base;
  const patch = old ? Object.fromEntries(Object.entries(data).filter(([k, v]) => v !== old[k])) : data;
  form.base = data; form.isNew = false;
  if (old && !Object.keys(patch).length) { state(); return true; }
  const mine = form;
  const say = (m, bad) => { if (form === mine && !form.timer) state(m, bad); };
  state(be.demo || navigator.onLine ? '儲存中…' : '離線中，連線後會自動上傳（請先不要關閉頁面）');
  save(form.col, form.id, patch, { old, label: f.label(data) }).then(() => say('已自動儲存 ' + clock(Date.now()).slice(11)), e => say('沒有存成功：' + explain(e), true));
  return true;
}
function closeForm() {
  if (!flush() && !confirm('這些內容還沒有儲存，要放棄嗎？')) return false;
  form = null; $('#dlg').close(); document.body.append($('#toast'));
  return true;
}
// 別人改了同一筆：只更新我沒動過的欄位。
function mergeRemote() {
  if (!form || form.isNew) return;
  const rec = recordOf(form.col, form.id);
  if (!rec) return;
  let redraw = false;
  for (const k of FORMS[form.col].keys) {
    if (same(k) && rec[k] !== form.base[k]) {
      form.draft[k] = rec[k];
      const el = $('#dlg').querySelector(`[name=${k}]`);
      if (k === 'type' || (el?.tagName === 'SELECT')) redraw = true;
      else if (el) el.type === 'checkbox' ? el.checked = rec[k] : el.value = rec[k];
    }
    form.base[k] = rec[k];
  }
  if (redraw) drawForm();
}
$('#dlg').addEventListener('cancel', e => { e.preventDefault(); form ? closeForm() : $('#dlg').close(); });
$('#dlg').addEventListener('input', e => {
  if (!form || !e.target.name) return;
  form.draft[e.target.name] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  clearTimeout(form.timer);
  form.timer = setTimeout(flush, 900);
  state('輸入中…');
});
$('#dlg').addEventListener('change', () => flush());
$('#dlg').addEventListener('submit', e => { e.preventDefault(); if (form) flush(); });
$('#dlg').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.do === 'dismiss') return $('#dlg').close();
  if (!form) return;
  if (b.dataset.type && b.dataset.type !== form.draft.type) {
    form.draft.type = b.dataset.type; form.draft.category = '';
    drawForm(); flush();
    $('#dlg').querySelector(`[data-type=${b.dataset.type}]`).focus();
  }
  const act = b.dataset.do;
  if (act === 'close') closeForm();
  if (act === 'again' && flush()) {
    if (form.isNew) return state('尚未儲存：請輸入金額', true);
    newEntry(form.draft);
  }
  if (act === 'delete') {
    const rec = recordOf('entries', form.id);
    clearTimeout(form.timer);
    form = null; $('#dlg').close();
    if (rec) setDeleted(rec, true);
  }
  if (act === 'resetmail') {
    const u = recordOf('users', form.id);
    be.resetMail(u.email).then(() => toast('已寄出重設密碼信到 ' + u.email), x => toast(explain(x)));
  }
});
function newEntry(like) {
  if (!S.accounts.some(a => a.active)) { S.view = 'accounts'; draw(); toast('請先新增一個帳戶，例如「現金」'); return; }
  const firstAcc = S.accounts.filter(a => a.active)[0].id;
  openForm('entries', {
    date: like?.date || today(), type: like?.type || 'in', amount: '', accountId: like?.accountId || filter.account || firstAcc,
    toAccountId: '', category: like?.category || '', party: '', voucher: '', note: '', deleted: false
  }, true);
}

/* ---------- 畫面 ---------- */
const VIEWS = { home: '總覽', ledger: '進出帳', accounts: '帳戶', users: '使用者', logs: '修改紀錄', settings: '設定' };
const ADMIN_ONLY = ['users', 'logs'];
function shell() {
  $('#app').innerHTML = `${be.demo ? '<p class="demo">試用模式：目前是範例資料，只存在這台裝置，尚未連上雲端。<button class="link" data-act="demo-reset">還原範例資料</button></p>' : ''}
  <header><div class="top"><h1>${COMPANY}</h1><span id="sync" role="status"></span><span class="who" id="who"></span><button data-act="logout">登出</button></div>
  <nav aria-label="主選單"></nav></header><main></main>`;
}
function draw() {
  if (!S.me) return;
  if (ADMIN_ONLY.includes(S.view) && !isAdmin()) S.view = 'home';
  $('nav').innerHTML = Object.entries(VIEWS).filter(([k]) => isAdmin() || !ADMIN_ONLY.includes(k))
    .map(([k, t]) => `<button data-view="${k}"${k === S.view ? ' aria-current="page"' : ''}>${t}</button>`).join('');
  $('main').innerHTML = PAGES[S.view]();
  if (S.view === 'ledger') drawList();
  watchLogs();
  refreshHead();
}
function refreshHead() { $('#who').textContent = `${S.me.name}・${ROLES[S.me.role].split('（')[0]}`; sync(); }
// 資料變動時重畫；進出帳只換清單，設定頁不動，才不會打斷正在輸入的欄位。
function refresh() {
  if (!S.me || !$('main')) return;
  refreshHead();
  if (S.view === 'ledger') drawList();
  else if (S.view !== 'settings') $('main').innerHTML = PAGES[S.view]();
  mergeRemote();
}
const addBtn = () => canEdit() ? '<button class="main" data-act="new-entry">＋ 記一筆</button>' : '';

const PAGES = {
  home() {
    const m = today().slice(0, 7), f = flow(m), net = f.in - f.out;
    const future = S.entries.filter(e => !e.deleted && e.date > today()).length;
    const months = Array.from({ length: 12 }, (_, i) => monthShift(-i));
    const first = S.entries.reduce((a, e) => !e.deleted && e.date < a ? e.date : a, m + '-01').slice(0, 7);
    const shares = {};
    for (const e of S.entries) if (!e.deleted && e.type === 'out' && e.date.startsWith(m)) shares[e.category || '未分類'] = (shares[e.category || '未分類'] || 0) + e.amount;
    const top = Object.entries(shares).sort((a, b) => b[1] - a[1]);
    return `<section class="total"><div><p>公司總餘額</p><p class="big">${fmt(balance(''))}</p>
      <p class="mute">截至今天 ${today()}${future ? `，另有 ${future} 筆未來日期的帳目尚未計入` : ''}</p></div>
      <div class="kv"><div><span>本月收入</span><b class="in">${fmt(f.in)}</b></div><div><span>本月支出</span><b class="out">${fmt(f.out)}</b></div>
      <div><span>本月淨額</span><b>${fmt(net)}</b></div>${addBtn()}</div></section>
    <div class="two"><section><h2>各帳戶餘額</h2>${accountTable()}</section>
      <section><h2>本月支出去向</h2>${top.length ? top.map(([c, v]) => `<div class="share"><span>${esc(c)}</span><i style="width:${v / top[0][1] * 100}%"></i><span class="num">${fmt(v)}</span></div>`).join('') : '<p class="mute">這個月還沒有支出</p>'}</section></div>
    <section><h2>每月收支</h2><div class="tw"><table><thead><tr><th>月份<th class="num">收入<th class="num">支出<th class="num">淨額<th class="num">月底餘額</tr></thead><tbody>
      ${months.filter(x => x >= first).map(x => { const r = flow(x); return `<tr><td class="num" style="text-align:left">${x}<td class="num in">${fmt(r.in)}<td class="num out">${fmt(r.out)}<td class="num">${fmt(r.in - r.out)}<td class="num">${fmt(balance('', x === m ? today() : x + '-31'))}</tr>`; }).join('')}
      </tbody></table></div></section>`;
  },
  ledger() {
    const cats = [...new Set([...S.cats.inCats, ...S.cats.outCats, ...S.entries.map(e => e.category).filter(Boolean)])];
    return `<div class="bar"><h2>進出帳記錄</h2><button class="noprint" data-act="csv">匯出 Excel（CSV）</button><button class="noprint" data-act="print">列印</button><span class="noprint">${addBtn()}</span></div>
    <div class="filters" id="filters">
      <label>期間<select name="period">${options([['month', '本月'], ['last', '上個月'], ['year', '今年'], ['all', '全部'], ['custom', '自訂日期']], filter.period)}</select></label>
      <label class="cust"${filter.period === 'custom' ? '' : ' hidden'}>從<input type="date" name="from" value="${filter.from}"></label>
      <label class="cust"${filter.period === 'custom' ? '' : ' hidden'}>到<input type="date" name="to" value="${filter.to}"></label>
      <label>類別<select name="type">${options([['', '全部'], ...Object.entries(TYPES)], filter.type)}</select></label>
      <label>帳戶<select name="account">${options([['', '全公司'], ...S.accounts.map(a => [a.id, a.name])], filter.account)}</select></label>
      <label>科目<select name="category">${options([['', '全部'], ...cats.map(c => [c, c])], filter.category)}</select></label>
      <label>搜尋<input type="search" name="q" placeholder="對象、單據、備註、金額" value="${esc(filter.q)}"></label>
      <label class="check"><input type="checkbox" name="deleted"${filter.deleted ? ' checked' : ''}>只看已刪除</label>
    </div><div id="list" style="display:grid;gap:14px"></div>`;
  },
  accounts: () => `<div class="bar"><h2>帳戶</h2>${canEdit() ? '<button class="main" data-act="new-account">＋ 新增帳戶</button>' : ''}</div>${accountTable(true)}`,
  users: () => `<div class="bar"><h2>使用者</h2><button class="main" data-act="new-user">＋ 新增使用者</button></div>
    <div class="tw"><table><thead><tr><th>姓名<th>權限<th>狀態</tr></thead><tbody>${[...S.users].sort((a, b) => b.active - a.active || a.createdAt - b.createdAt).map(u =>
      `<tr ${u.id === S.me.id ? '' : `data-act="edit-user" data-id="${esc(u.id)}" tabindex="0"`}><td>${esc(u.name)}${u.id === S.me.id ? '（你）' : ''}<small>${esc(u.email)}</small><td>${ROLES[u.role]}<td>${u.active ? '可登入' : '<span class="err">已停用</span>'}</tr>`).join('')}</tbody></table></div>
    <p class="mute">點一位使用者可以改權限、停用或寄重設密碼信。停用後立即看不到任何帳目，但過去的記錄會保留。</p>`,
  logs: () => `<h2>修改紀錄</h2><p class="mute">每次新增、修改、刪除都會留下紀錄，任何人都不能更改。</p><div class="tw"><table><thead><tr><th>時間<th>誰<th>內容</tr></thead><tbody>
    ${S.logs.map(l => `<tr><td class="num" style="text-align:left">${clock(l.at)}<td>${esc(l.byName)}<td><span class="tag">${esc(l.action)}${({ entries: '帳目', accounts: '帳戶', users: '使用者', meta: '設定' })[l.col] || ''}</span> ${esc(l.label)}
      ${l.action === '新增' ? '' : `<small>${(l.changes || []).map(c => `${esc(c.f)}：${esc(c.from) || '（空白）'} → ${esc(c.to) || '（空白）'}`).join('<br>')}</small>`}</tr>`).join('')}</tbody></table></div>
    ${S.logs.length >= S.logN ? '<button data-act="more-logs">顯示更早的紀錄</button>' : ''}`,
  settings: () => `<h2>設定</h2><div class="two"><section><h3>我的帳號</h3><p class="mute">${esc(S.me.email)}</p>
      <label>我的姓名<input id="my-name" maxlength="40" value="${esc(S.me.name)}"></label>
      <form id="pw-form" class="cards"><label>目前密碼<input type="password" name="old" autocomplete="current-password" required></label>
      <label>新密碼（至少 8 個字）<input type="password" name="pw" autocomplete="new-password" minlength="8" required></label><button>更改密碼</button></form></section>
    ${isAdmin() ? `<section><h3>收支科目</h3><p class="mute">一行一個，改完離開欄位就會自動儲存。已記的帳不受影響。</p>
      <label>收入科目<textarea id="inCats" rows="6">${esc(S.cats.inCats.join('\n'))}</textarea></label>
      <label>支出科目<textarea id="outCats" rows="10">${esc(S.cats.outCats.join('\n'))}</textarea></label></section>` : ''}</div>`
};
function accountTable(edit) {
  if (!S.accounts.length) return `<div class="empty"><p>還沒有帳戶。先把公司的現金和銀行帳戶加進來，填上目前的金額當作期初餘額。</p>${canEdit() ? '<button class="main" data-act="new-account">＋ 新增帳戶</button>' : ''}</div>`;
  const list = [...S.accounts].sort((a, b) => b.active - a.active || a.createdAt - b.createdAt);
  return `<div class="tw"><table><thead><tr><th>帳戶${edit ? '<th class="num">期初餘額' : ''}<th class="num">目前餘額</tr></thead><tbody>${list.map(a =>
    `<tr data-act="${edit ? 'edit-account' : 'see-account'}" data-id="${esc(a.id)}" tabindex="0"><td>${esc(a.name)}<small>${esc(a.kind)}${a.active ? '' : '・已停用'}</small>${edit ? `<td class="num">${fmt(a.opening)}` : ''}<td class="num"><b>${fmt(balance(a.id))}</b></tr>`).join('')}</tbody></table></div>`;
}

function range() {
  const m = monthShift(0);
  return { month: [m + '-01', m + '-31'], last: [monthShift(-1) + '-01', monthShift(-1) + '-31'], year: [m.slice(0, 4) + '-01-01', m.slice(0, 4) + '-12-31'],
    all: ['', '9999'], custom: [filter.from, filter.to || '9999'] }[filter.period];
}
// 餘額依「日期、建立時間」逐筆累計，篩選只影響顯示，不影響餘額。
function ledgerRows() {
  const acc = filter.account, [from, to] = range(), q = filter.q.trim().toLowerCase(), qn = half(q);
  let bal = opening(acc);
  const rows = [];
  for (const e of [...S.entries].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.createdAt - b.createdAt || (a.id < b.id ? -1 : 1))) {
    bal += effect(e, acc);
    if (e.deleted !== filter.deleted || e.date < from || e.date > to) continue;
    if (acc && e.accountId !== acc && e.toAccountId !== acc) continue;
    if (filter.type && e.type !== filter.type || filter.category && e.category !== filter.category) continue;
    if (q && ![e.party, e.voucher, e.note, e.category, accName(e.accountId)].join(' ').toLowerCase().includes(q) && !(qn && String(e.amount) === qn)) continue;
    rows.push({ e, bal });
  }
  return rows.reverse();
}
const signed = e => {
  const v = e.type === 'transfer' ? effect({ ...e, deleted: false }, filter.account) : e.type === 'in' ? e.amount : -e.amount;
  return { cls: v > 0 ? 'in' : v < 0 ? 'out' : '', text: v ? (v > 0 ? '+' : '') + fmt(v) : fmt(e.amount) };
};
const accCell = e => e.type === 'transfer' ? `${accName(e.accountId)} → ${accName(e.toAccountId)}` : accName(e.accountId);
function drawList() {
  const rows = ledgerRows(), sum = { in: 0, out: 0 };
  for (const { e } of rows) {
    const v = e.type === 'transfer' ? effect({ ...e, deleted: false }, filter.account) : e.type === 'in' ? e.amount : -e.amount;
    v > 0 ? sum.in += v : sum.out -= v;
  }
  const del = filter.deleted;
  $('#list').innerHTML = `<div class="sum"><span>共 ${rows.length} 筆</span><span>進帳 <b class="in num">${fmt(sum.in)}</b></span><span>出帳 <b class="out num">${fmt(sum.out)}</b></span><span>淨額 <b class="num">${fmt(sum.in - sum.out)}</b></span></div>
  ${rows.length ? `<table class="ledger"><thead><tr><th>日期<th>科目／對象<th>帳戶<th class="num">金額<th class="num">${del ? '' : (filter.account ? '帳戶餘額' : '公司餘額')}</tr></thead><tbody>${rows.slice(0, S.shown).map(({ e, bal }) => {
    const s = signed(e);
    return `<tr class="${del ? 'dead' : ''}" data-act="${del ? 'restore' : 'edit-entry'}" data-id="${esc(e.id)}" tabindex="0"><td class="d">${e.date}<td class="t">${esc(e.type === 'transfer' ? '轉帳' : e.category || '未分類')}${e.party ? '・' + esc(e.party) : ''}<small>${esc([e.voucher, e.note].filter(Boolean).join('　'))}</small><td class="p">${esc(accCell(e))}<td class="a num ${s.cls}">${s.text}<td class="${del ? '' : 'b '}num">${del ? (canEdit() ? '<button>復原</button>' : '') : fmt(bal)}</tr>`;
  }).join('')}</tbody></table>${rows.length > S.shown ? `<button data-act="more">顯示更多（還有 ${rows.length - S.shown} 筆）</button>` : ''}`
    : `<div class="empty"><p>${del ? '沒有已刪除的帳目' : S.entries.length ? '這個條件下沒有帳目，試試放寬期間或清除篩選。' : '還沒有帳目，記下第一筆吧。'}</p>${del ? '' : addBtn()}</div>`}`;
}
function exportCsv() {
  const safe = v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const head = ['日期', '類別', '科目', '往來對象', '帳戶', '轉入帳戶', '收入', '支出', '轉帳', filter.account ? '帳戶餘額' : '公司餘額', '單據號碼', '備註', '建立者', '最後修改者'];
  const lines = ledgerRows().reverse().map(({ e, bal }) => [e.date, TYPES[e.type], e.category, e.party, accName(e.accountId), accName(e.toAccountId),
    e.type === 'in' ? e.amount : '', e.type === 'out' ? e.amount : '', e.type === 'transfer' ? e.amount : '', bal, e.voucher, e.note, e.createdByName, e.updatedByName]);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + [head, ...lines].map(r => r.map(safe).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = `${COMPANY}_進出帳_${today()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 9999);
}

/* ---------- 新增使用者 ---------- */
function newUser() {
  $('#dlg').innerHTML = `<form class="form" id="user-form"><div class="head"><h2 id="dlg-title">新增使用者</h2><button type="button" data-do="dismiss">取消</button></div>
    <label>姓名<input name="name" maxlength="40" required></label><label>電子郵件（登入用）<input type="email" name="email" autocomplete="off" required></label>
    <label>初始密碼（至少 8 個字，請對方登入後自行更改）<input name="pw" minlength="8" autocomplete="off" required></label>
    <label>權限<select name="role">${options(Object.entries(ROLES), 'editor')}</select></label><p class="err" role="alert"></p><button class="main">建立帳號</button></form>`;
  $('#dlg').showModal();
  $('#user-form').onsubmit = busy(async d => {
    const email = d.email.trim().toLowerCase(), name = d.name.trim();
    if (!name) throw Error('請輸入姓名');
    if (S.users.some(u => u.email === email)) throw Error('這個電子郵件已經在使用者名單裡');
    const id = await be.createLogin(email, d.pw);
    await save('users', id, { name, email, role: d.role, active: true }, { label: name });
    $('#dlg').close();
    toast(`已建立 ${name} 的帳號`);
  });
}
// 表單送出：鎖住按鈕、把錯誤寫在表單裡
const busy = fn => async ev => {
  ev.preventDefault();
  const f = ev.target, btn = f.querySelector('button:not([type])'), err = f.querySelector('.err');
  btn.disabled = true; if (err) err.textContent = '';
  try { await fn(Object.fromEntries(new FormData(f)), f); }
  catch (e) { err ? err.textContent = explain(e) : toast(explain(e)); }
  finally { btn.disabled = false; }
};

/* ---------- 操作 ---------- */
const ACTS = {
  'new-entry': () => newEntry(),
  'edit-entry': id => openForm('entries', recordOf('entries', id)),
  restore: id => canEdit() && setDeleted(recordOf('entries', id), false),
  'new-account': () => openForm('accounts', { name: '', kind: S.accounts.length ? '銀行存款' : '現金', opening: '', active: true, note: '' }, true),
  'edit-account': id => openForm('accounts', recordOf('accounts', id)),
  'see-account': id => { filter = { ...F0(), account: id, period: 'all' }; S.view = 'ledger'; draw(); },
  'new-user': newUser,
  'edit-user': id => openForm('users', recordOf('users', id)),
  more: () => { S.shown += 200; drawList(); },
  'more-logs': () => { S.logN += 200; logsOn = 0; watchLogs(); },
  csv: exportCsv,
  print() { const n = S.shown; S.shown = Infinity; drawList(); print(); S.shown = n; drawList(); },
  async logout() {
    if (inflight && !confirm('還有內容沒上傳完成，現在登出會遺失。確定要登出嗎？')) return;
    leaving = true;
    await be.logout();
  },
  'demo-reset': () => { if (confirm('還原成一開始的範例資料？')) be.reset(); }
};
let leaving = false;
$('#app').addEventListener('click', e => {
  const v = e.target.closest('[data-view]'), a = e.target.closest('[data-act]');
  if (v) { S.view = v.dataset.view; S.shown = 200; draw(); scrollTo(0, 0); }
  else if (a) ACTS[a.dataset.act](a.dataset.id);
});
$('#app').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr[data-act]')) e.target.click(); });
$('#app').addEventListener('input', e => {
  if (!e.target.closest('#filters')) return;
  filter[e.target.name] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  document.querySelectorAll('.cust').forEach(x => x.hidden = filter.period !== 'custom');
  S.shown = 200; drawList();
});
$('#app').addEventListener('change', e => {
  const { id, value } = e.target;
  if (id === 'my-name') {
    const name = value.trim();
    if (!name) { e.target.value = S.me.name; return toast('姓名不能空白'); }
    if (name !== S.me.name) save('users', S.me.id, { name }, { old: S.me, label: name }).then(() => toast('已自動儲存'), () => {});
  }
  if (id === 'inCats' || id === 'outCats') {
    const list = [...new Set(value.split('\n').map(s => s.trim()).filter(Boolean))];
    if (!list.length) { e.target.value = S.cats[id].join('\n'); return toast('至少要留一個科目'); }
    const old = pick(S.cats, ['inCats', 'outCats']);
    save('meta', 'settings', { ...old, [id]: list }, { old, label: LABELS[id] }).then(() => toast('已自動儲存'), () => {});
  }
});
$('#app').addEventListener('submit', e => {
  if (e.target.id === 'pw-form') busy(async (d, f) => { await be.changePassword(d.old, d.pw); f.reset(); toast('密碼已更改'); })(e);
});
addEventListener('online', sync); addEventListener('offline', sync);
document.addEventListener('visibilitychange', () => { if (document.hidden && form?.timer) flush(); });
addEventListener('beforeunload', e => {
  if (leaving) return;
  const ok = flush();
  if (!ok || (inflight && !be.demo)) e.preventDefault();
});

/* ---------- 登入與資料訂閱 ---------- */
let subs = [], logsUnsub, logsOn = 0;
const stop = () => { subs.forEach(f => f()); subs = []; logsUnsub?.(); logsUnsub = null; logsOn = 0; };
const lost = e => { if (!leaving) toast(explain(e)); };
function watchLogs() {
  const want = S.view === 'logs' && isAdmin() ? S.logN : 0;
  if (want === logsOn) return;
  logsUnsub?.(); logsUnsub = null; logsOn = want;
  if (want) logsUnsub = be.watchLogs(want, l => { S.logs = l; if (S.view === 'logs') refresh(); }, lost);
}
function gate(html) {
  $('#app').innerHTML = `<div class="gate"><div class="brand"><h1>祥富興業<br>環保行</h1><p>雲端記帳系統</p></div><div>${html}</div></div>`;
}
const logoutBtn = '<button data-act="logout">登出</button>';
async function loginScreen() {
  if (be.demo) {
    gate(`<div class="box"><h2>試用登入</h2><p class="mute">尚未連上雲端，先選一個身分試用。正式使用時會改成電子郵件和密碼登入。</p>
      ${be.users().filter(u => u.active).map(u => `<button data-uid="${esc(u.id)}">${esc(u.name)}・${ROLES[u.role]}</button>`).join('')}</div>`);
    document.querySelectorAll('[data-uid]').forEach(b => b.onclick = () => be.loginAs(b.dataset.uid));
    return;
  }
  let ready;
  try { ready = await be.isSetUp(); }
  catch (e) { gate(`<div class="box"><h2>連不上資料庫</h2><p class="err">${esc(explain(e))}</p><button onclick="location.reload()">重試</button></div>`); return; }
  if (!ready) {
    gate(`<form><h2>第一次設定</h2><p class="mute">建立第一位管理員。完成後這個畫面就不會再出現，其他人的帳號由管理員新增。</p>
      <label>姓名<input name="name" maxlength="40" required></label><label>電子郵件<input type="email" name="email" autocomplete="username" required></label>
      <label>密碼（至少 8 個字）<input type="password" name="pw" minlength="8" autocomplete="new-password" required></label><p class="err" role="alert"></p><button class="main">建立管理員帳號</button></form>`);
    $('.gate form').onsubmit = busy(async d => {
      const name = d.name.trim(), email = d.email.trim().toLowerCase();
      if (!name) throw Error('請輸入姓名');
      settingUp = true;
      try {
        const id = await be.signUpFirst(email, d.pw);
        S.me = { id, name };
        await save('users', id, { name, email, role: 'admin', active: true }, { label: name, extra: [{ col: 'meta', id: 'setup', data: { uid: id } }] });
        S.me = null;
        enter({ uid: id, email });
      } finally { settingUp = false; S.me = S.role ? S.me : null; }
    });
    return;
  }
  gate(`<form><h2>登入</h2><label>電子郵件<input type="email" name="email" autocomplete="username" required></label>
    <label>密碼<input type="password" name="pw" autocomplete="current-password" required></label>
    <label class="check"><input type="checkbox" name="keep">在這台裝置保持登入（公用電腦請勿勾選）</label>
    <p class="err" role="alert"></p><button class="main">登入</button><button type="button" class="link" id="forgot">忘記密碼</button></form>`);
  $('.gate form').onsubmit = busy(d => be.login(d.email.trim(), d.pw, !!d.keep));
  $('#forgot').onclick = async () => {
    const email = $('.gate [name=email]').value.trim();
    if (!email) return toast('請先填電子郵件');
    try { await be.resetMail(email); toast('如果這個信箱有帳號，會收到重設密碼信'); } catch (e) { toast(explain(e)); }
  };
}
let settingUp = false;
function enter(user) {
  stop(); S.me = null; S.role = null;
  $('#app').innerHTML = '<p class="wait">讀取帳目中…</p>';
  subs.push(be.watchDoc('users', user.uid, u => {
    if (!u || !u.active) {
      const keep = subs[0]; subs.slice(1).forEach(f => f()); subs = [keep]; logsUnsub?.(); logsUnsub = null; logsOn = 0;
      S.me = S.role = null; form = null; if ($('#dlg').open) $('#dlg').close();
      S.entries = []; S.accounts = []; S.users = []; S.logs = [];
      gate(`<div class="box"><h2>${u ? '帳號已停用' : '帳號尚未開通'}</h2><p>${esc(user.email)} 目前不能查看帳目，請聯絡管理員。</p>${logoutBtn}</div>`);
      return;
    }
    S.me = u;
    if (S.role !== u.role) { S.role = u.role; subscribe(); } else refresh();
  }, e => gate(`<div class="box"><h2>讀取失敗</h2><p class="err">${esc(explain(e))}</p>${logoutBtn}</div>`)));
}
function subscribe() {
  const own = subs[0]; subs.slice(1).forEach(f => f()); subs = own ? [own] : [];
  logsUnsub?.(); logsUnsub = null; logsOn = 0; S.users = [];
  const waiting = new Set(['accounts', 'entries', 'settings']);
  const got = k => { if (waiting.delete(k) && !waiting.size) { shell(); draw(); } else if (!waiting.size) refresh(); };
  // 首次訂閱可能在 watchDoc 回傳前同步觸發，所以排到下一輪
  queueMicrotask(() => {
    subs.push(be.watchAll('accounts', l => { S.accounts = l.sort((a, b) => a.createdAt - b.createdAt); got('accounts'); }, lost));
    subs.push(be.watchAll('entries', l => { S.entries = l; got('entries'); }, lost));
    subs.push(be.watchDoc('meta', 'settings', d => { S.cats = d || DEFAULT_CATS; got('settings'); }, lost));
    if (isAdmin()) subs.push(be.watchAll('users', l => { S.users = l; if (!waiting.size) refresh(); }, lost));
  });
  track(be.settled()).catch(() => {});
}

const cfg = window.XF_CONFIG;
try {
  be = cfg?.apiKey ? await cloudBackend(cfg) : demoBackend(() => seed(DEFAULT_CATS));
  be.onAuth(user => { if (settingUp) return; if (user) enter(user); else { stop(); S.me = S.role = null; if (!leaving || be.demo) { leaving = false; loginScreen(); } } });
} catch (e) {
  $('#app').innerHTML = `<p class="wait err">系統無法啟動：${esc(explain(e))}</p>`;
}
