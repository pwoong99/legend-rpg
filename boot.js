/**
 * (주인공)의 전설 — 선생님 잠금
 * 선생님이 관리자 계정으로 로그인해 [수업 열기]를 눌러야만 암호화된 게임 코드(game.enc)를 풀 열쇠를 읽을 수 있어요.
 * 열쇠는 Firestore legendRpg_lock/key 에 있고, 보안 규칙이 "열림"일 때만 읽기를 허락해요.
 */
(() => {
  const BOOT_VER = '1.85';
  const $ = (s) => document.querySelector(s);
  const show = (s) => $(s).classList.remove('hidden');
  const hide = (s) => $(s).classList.add('hidden');

  let db = null, auth = null;
  try {
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    db = firebase.firestore(); auth = firebase.auth();
  } catch (e) { db = null; }

  const lockMsg = (t, ok) => { const el = $('#lockMsg'); el.textContent = t || ''; el.className = ok ? 'ok' : ''; };
  const tMsg = (t, ok) => { const el = $('#tMsg'); el.textContent = t || ''; el.className = ok ? 'ok' : ''; };

  if (!db) { $('#lockState').textContent = '인터넷에 연결되지 않아 잠금을 확인할 수 없어요.'; return; }
  const LOCK = db.collection('legendRpg_lock');

  let isOpen = false, started = false, starting = false, admin = false, teacherView = false, encCache = null;

  // ---------- 암호 풀기 ----------
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function loadEnc() {
    if (encCache) return encCache;
    const r = await fetch('game.enc?v=' + BOOT_VER, { cache: 'no-cache' });
    if (!r.ok) throw new Error('enc');
    encCache = await r.json();
    return encCache;
  }
  async function decrypt(keyStr) {
    const enc = await loadEnc();
    const key = await crypto.subtle.importKey('raw', b64(keyStr.trim()), 'AES-GCM', false, ['decrypt']);
    const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.data));
    return new TextDecoder().decode(buf);
  }

  async function startGame() {
    if (started || starting || !isOpen) return;
    starting = true; lockMsg('게임을 여는 중…', true);
    try {
      const snap = await LOCK.doc('key').get();
      const k = snap.exists ? snap.data().k : '';
      if (!k) throw new Error('nokey');
      const code = await decrypt(k);
      const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = url; sc.onload = res; sc.onerror = rej; document.body.appendChild(sc); });
      URL.revokeObjectURL(url);
      started = true; hide('#lock'); lockMsg('');
    } catch (e) {
      const m = String(e && e.message);
      lockMsg(m === 'nokey' ? '선생님이 아직 게임 열쇠를 등록하지 않았어요.' : m.includes('permission') ? '수업이 닫혀 있어요.' : '게임을 열지 못했어요. 새로고침해 보세요.');
    }
    starting = false;
  }

  // 선생님이 닫으면: 저장하고 잠김 화면으로 (새로고침해서 풀린 코드도 지움)
  async function lockNow() {
    show('#lock'); hide('#lockCard'); show('#lockClosing');
    try { if (window.__legendLockNow) await Promise.race([window.__legendLockNow(), new Promise((r) => setTimeout(r, 6000))]); } catch (e) { /* 무시 */ }
    setTimeout(() => location.reload(), 600);
  }

  // ---------- 열림/닫힘 지켜보기 ----------
  LOCK.doc('state').onSnapshot((snap) => {
    const d = snap.exists ? snap.data() : {};
    isOpen = d.open === true;
    $('#lockState').textContent = isOpen ? '🔓 수업이 열려 있어요' : '🔒 선생님이 수업을 열어 주셔야 게임을 할 수 있어요';
    $('#lockState').className = isOpen ? 'open' : '';
    drawTeacher();
    if (isOpen && !started && !teacherView) startGame();
    if (!isOpen && started) lockNow();
  }, () => { $('#lockState').textContent = '인터넷에 연결되지 않아 잠금을 확인할 수 없어요.'; });

  // ---------- 선생님 ----------
  $('#tToggle').addEventListener('click', () => {
    teacherView = true;
    hide('#tToggle'); show('#teacher');
    if (admin) drawTeacher(); else { show('#tLogin'); hide('#tPanel'); setTimeout(() => $('#tEmail').focus(), 50); }
  });
  $('#tCancel').addEventListener('click', () => {
    teacherView = false; hide('#teacher'); show('#tToggle'); tMsg('');
    if (isOpen) startGame();
  });
  $('#tPw').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#tLoginBtn').click(); });
  $('#tLoginBtn').addEventListener('click', async () => {
    const em = $('#tEmail').value.trim(), pw = $('#tPw').value;
    if (!em || !pw) return tMsg('이메일과 비밀번호를 써 주세요.');
    tMsg('로그인하는 중…', true);
    try { await auth.signInWithEmailAndPassword(em, pw); $('#tPw').value = ''; tMsg(''); } catch (e) { tMsg('로그인하지 못했어요. 이메일과 비밀번호를 확인해 주세요.'); }
  });
  auth.onAuthStateChanged(async (u) => {
    admin = !!u;
    if (admin) { teacherView = true; hide('#tToggle'); show('#teacher'); }
    await checkKey();
    drawTeacher();
  });
  let hasKey = null;
  async function checkKey() {
    if (!admin) { hasKey = null; return; }
    try { const s = await LOCK.doc('key').get(); hasKey = s.exists && !!s.data().k; } catch (e) { hasKey = null; tMsg('이 계정은 관리자가 아니에요.'); }
  }
  function drawTeacher() {
    if (!admin) { show('#tLogin'); hide('#tPanel'); return; }
    hide('#tLogin'); show('#tPanel');
    $('#tWho').textContent = (auth.currentUser && auth.currentUser.email) || '';
    $('#tOpen').classList.toggle('hidden', isOpen);
    $('#tClose').classList.toggle('hidden', !isOpen);
    $('#tPlay').classList.toggle('hidden', !isOpen || !hasKey);
    $('#tKeyBox').classList.toggle('hidden', hasKey === true && !$('#tKeyBox').dataset.force);
    $('#tKeyChange').classList.toggle('hidden', hasKey !== true);
  }
  async function setOpen(open) {
    tMsg(open ? '여는 중…' : '닫는 중…', true);
    try {
      await LOCK.doc('state').set(open
        ? { open: true, openedAt: firebase.firestore.FieldValue.serverTimestamp() }
        : { open: false, closedAt: firebase.firestore.FieldValue.serverTimestamp() });
      tMsg(open ? '수업을 열었어요. 학생 화면이 바로 열려요.' : '수업을 닫았어요. 학생들은 저장된 뒤 잠김 화면으로 돌아가요.', true);
    } catch (e) { tMsg('바꾸지 못했어요. 관리자 계정인지 확인해 주세요.'); }
  }
  $('#tOpen').addEventListener('click', () => { if (!hasKey) return tMsg('먼저 게임 열쇠를 등록해 주세요.'); setOpen(true); });
  $('#tClose').addEventListener('click', () => setOpen(false));
  $('#tPlay').addEventListener('click', () => { teacherView = false; hide('#teacher'); show('#tToggle'); startGame(); });
  $('#tOut').addEventListener('click', async () => { await auth.signOut(); teacherView = false; hide('#teacher'); show('#tToggle'); tMsg(''); if (isOpen) startGame(); });
  $('#tKeyChange').addEventListener('click', () => { $('#tKeyBox').dataset.force = '1'; drawTeacher(); });
  $('#tKeySave').addEventListener('click', async () => {
    const k = $('#tKey').value.trim();
    if (!k) return tMsg('열쇠를 붙여 넣어 주세요.');
    tMsg('열쇠가 맞는지 확인하는 중…', true);
    try { await decrypt(k); } catch (e) { return tMsg('이 열쇠로는 게임이 풀리지 않아요. 다시 확인해 주세요.'); }
    try {
      await LOCK.doc('key').set({ k, at: firebase.firestore.FieldValue.serverTimestamp() });
      hasKey = true; delete $('#tKeyBox').dataset.force; $('#tKey').value = '';
      tMsg('열쇠를 등록했어요 ✓', true); drawTeacher();
    } catch (e) { tMsg('등록하지 못했어요. 관리자 계정인지 확인해 주세요.'); }
  });
})();
