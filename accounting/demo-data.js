// 試用模式的範例資料（虛構），正式連上雲端後不會用到。
export function seed(cats) {
  const now = new Date(), pad = n => String(n).padStart(2, '0');
  const day = back => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back); return [`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, d.getTime() + 36e5 * 9]; };
  const by = { createdByName: '範例管理員', updatedByName: '範例管理員', updatedBy: 'demo-admin', logId: '' };
  const t0 = day(95)[1];
  const user = (name, role, i) => ({ name, role, email: `${role}@example.com`, active: true, createdAt: t0 + i, updatedAt: t0 + i, ...by });
  const acc = (name, kind, opening, i) => ({ name, kind, opening, active: true, note: '', createdAt: t0 + i, updatedAt: t0 + i, ...by });
  const entries = {};
  let n = 0;
  const add = (back, type, amount, accountId, category, party = '', note = '', toAccountId = '') => {
    const [date, t] = day(back), at = Math.min(t + n * 1000, Date.now() - 6e4 + n);
    entries['demo-' + n++] = { date, type, amount, accountId, toAccountId, category, party, voucher: '', note, deleted: false, createdAt: at, updatedAt: at, ...by };
  };
  for (const b of [90, 60, 30, 0]) {
    add(b + 4, 'in', 86400 + b * 130, 'bank', '回收物銷售', '大成鋼鐵', '廢鐵 7.2 噸');
    add(b + 3, 'out', 18650 + b * 40, 'cash', '收購回收物', '散戶收購', '紙類、鋁罐');
    add(b + 2, 'in', 32000, 'bank', '清運服務費', '和平社區管委會', '大型家具清運');
    add(b + 2, 'out', 6280 + b * 11, 'cash', '油資', '', '3.5 噸貨車');
    add(b + 1, 'out', 14800, 'bank', '處理費／進場費', '焚化廠', '');
    add(b + 1, 'transfer', 20000, 'bank', '', '', '補零用金', 'cash');
    add(b, 'in', 7450 + b * 20, 'cash', '回收物銷售', '永豐紙業', '廢紙 1.9 噸');
  }
  add(35, 'out', 9600, 'bank', '車輛維修', '順發汽車', '更換輪胎');
  add(5, 'out', 42000, 'bank', '薪資', '', '');
  return {
    users: { 'demo-admin': user('範例管理員', 'admin', 0), 'demo-editor': user('範例會計', 'editor', 1), 'demo-viewer': user('範例股東', 'viewer', 2) },
    accounts: { cash: acc('現金', '現金', 25000, 0), bank: acc('銀行帳戶', '銀行存款', 320000, 1) },
    entries, logs: {}, meta: { settings: { ...cats } }
  };
}
