// 兩個可互換的儲存後端：cloud（Firebase 雲端）與 demo（未設定 Firebase 時的試用模式）。
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1';
export const NOW = { now: true }; // 寫入時由伺服器填入時間
const isNow = v => v === NOW;

const MSG = {
  'auth/invalid-credential': '電子郵件或密碼不正確',
  'auth/wrong-password': '電子郵件或密碼不正確',
  'auth/user-not-found': '電子郵件或密碼不正確',
  'auth/invalid-email': '電子郵件格式不正確',
  'auth/email-already-in-use': '這個電子郵件已經有帳號，而且密碼不同',
  'auth/weak-password': '密碼太短，至少要 6 個字',
  'auth/too-many-requests': '嘗試太多次，請稍後再試',
  'auth/network-request-failed': '連不上網路，請檢查連線',
  'auth/operation-not-allowed': 'Firebase 還沒啟用「電子郵件/密碼」登入',
  'permission-denied': '沒有權限執行這個動作（若剛架設，請確認已發布 firestore.rules）',
  'unavailable': '連不上雲端資料庫，請檢查網路'
};
export const explain = e => MSG[e?.code] || e?.message || String(e);

export async function cloudBackend(cfg) {
  const [A, U, D] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`${SDK}/firebase-${m}.js`)));
  const keep = () => localStorage.getItem('xf-keep') === '1';
  const wasKept = keep();
  const app = A.initializeApp(cfg);
  const auth = U.getAuth(app);
  // 「保持登入」的裝置才把帳目快取在硬碟；公用電腦關掉分頁就不留資料。
  const db = D.initializeFirestore(app, {
    localCache: wasKept ? D.persistentLocalCache({ tabManager: D.persistentMultipleTabManager() }) : D.memoryLocalCache()
  });
  if (cfg.emulator) {
    U.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    D.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  const enter = async (fn, email, pw) => (await fn(auth, email, pw)).user.uid;
  const commit = writes => {
    const b = D.writeBatch(db);
    for (const w of writes) {
      const data = Object.fromEntries(Object.entries(w.data).map(([k, v]) => [k, isNow(v) ? D.serverTimestamp() : v]));
      b.set(D.doc(db, w.col, w.id), data, { merge: true });
    }
    return b.commit();
  };
  const plain = s => {
    const d = s.data({ serverTimestamps: 'estimate' });
    for (const k of ['at', 'createdAt', 'updatedAt']) if (d[k]?.toMillis) d[k] = d[k].toMillis();
    return { ...d, id: s.id };
  };
  return {
    demo: false,
    newId: () => D.doc(D.collection(db, 'logs')).id,
    onAuth: cb => U.onAuthStateChanged(auth, u => cb(u && { uid: u.uid, email: u.email })),
    isSetUp: async () => (await D.getDoc(D.doc(db, 'meta', 'setup'))).exists(),
    async login(email, pw, remember) {
      localStorage.setItem('xf-keep', remember ? '1' : '0');
      await U.setPersistence(auth, remember ? U.browserLocalPersistence : U.browserSessionPersistence);
      await enter(U.signInWithEmailAndPassword, email, pw);
      if (remember !== wasKept) location.reload(); // 快取方式只能在啟動時決定
    },
    async signUpFirst(email, pw) {
      await U.setPersistence(auth, U.browserSessionPersistence);
      try { return await enter(U.createUserWithEmailAndPassword, email, pw); }
      catch (e) { // 上次設定到一半，或已先在主控台建立帳號
        if (e.code !== 'auth/email-already-in-use') throw e;
        try { return await enter(U.signInWithEmailAndPassword, email, pw); } catch { throw e; }
      }
    },
    // 用另一個暫時的連線建立帳號，管理員自己才不會被登出。
    async createLogin(email, pw) {
      const tmp = A.initializeApp(cfg, 'create-' + Date.now());
      try {
        const a = U.initializeAuth(tmp, { persistence: U.inMemoryPersistence });
        if (cfg.emulator) U.connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true });
        try { return (await U.createUserWithEmailAndPassword(a, email, pw)).user.uid; }
        catch (e) {
          if (e.code !== 'auth/email-already-in-use') throw e;
          try { return (await U.signInWithEmailAndPassword(a, email, pw)).user.uid; } catch { throw e; }
        }
      } finally { await A.deleteApp(tmp); }
    },
    resetMail: email => U.sendPasswordResetEmail(auth, email),
    async changePassword(old, pw) {
      const u = auth.currentUser;
      await U.reauthenticateWithCredential(u, U.EmailAuthProvider.credential(u.email, old));
      await U.updatePassword(u, pw);
    },
    async logout() {
      await U.signOut(auth);
      await D.terminate(db);
      if (wasKept) await D.clearIndexedDbPersistence(db).catch(() => {}); // 其他分頁還開著時無法清除
      location.reload();
    },
    settled: () => D.waitForPendingWrites(db),
    commit,
    watchDoc: (col, id, cb, err) => D.onSnapshot(D.doc(db, col, id), { includeMetadataChanges: true }, s => {
      // 快取說「沒有這個使用者」不代表真的沒有，等伺服器確認（科目設定沒有則直接用預設值）
      if (col === 'users' && !s.exists() && s.metadata.fromCache) return;
      cb(s.exists() ? plain(s) : null);
    }, err),
    watchAll: (col, cb, err) => D.onSnapshot(D.collection(db, col), s => cb(s.docs.map(plain)), err),
    watchLogs: (n, cb, err) => D.onSnapshot(D.query(D.collection(db, 'logs'), D.orderBy('at', 'desc'), D.limit(n)), s => cb(s.docs.map(plain)), err)
  };
}

export function demoBackend(seed) {
  const KEY = 'xf-demo';
  let mem, who = null, authCb;
  const subs = new Set();
  const load = () => { try { const t = localStorage.getItem(KEY); if (t) mem = JSON.parse(t); } catch { /* 瀏覽器不給存就只放記憶體 */ } };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* 同上 */ } };
  load();
  if (!mem) { mem = seed(); keep(); }
  const list = col => Object.entries(mem[col] || {}).map(([id, d]) => ({ ...d, id }));
  const sub = (read, cb) => { const f = () => cb(read()); subs.add(f); queueMicrotask(f); return () => subs.delete(f); };
  const ping = () => subs.forEach(f => f());
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { load(); ping(); } });
  return {
    demo: true,
    newId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
    onAuth(cb) { authCb = cb; cb(null); },
    isSetUp: async () => true,
    loginAs(id) { who = id; authCb({ uid: id, email: mem.users[id].email }); },
    users: () => list('users'),
    async createLogin() { return this.newId(); },
    async resetMail() { throw Error('試用模式不會寄信；連上雲端後才能重設密碼'); },
    async changePassword() { throw Error('試用模式沒有密碼；連上雲端後才能修改'); },
    async logout() { who = null; authCb(null); },
    reset() { mem = seed(); keep(); ping(); },
    settled: async () => {},
    async commit(writes) {
      load();
      const t = Date.now();
      for (const w of writes) {
        const data = Object.fromEntries(Object.entries(w.data).map(([k, v]) => [k, isNow(v) ? t : v]));
        (mem[w.col] ||= {})[w.id] = { ...mem[w.col][w.id], ...data };
      }
      keep(); ping();
    },
    watchDoc: (col, id, cb) => sub(() => mem[col]?.[id] ? { ...mem[col][id], id } : null, cb),
    watchAll: (col, cb) => sub(() => list(col), cb),
    watchLogs: (n, cb) => sub(() => list('logs').sort((a, b) => b.at - a.at).slice(0, n), cb)
  };
}
