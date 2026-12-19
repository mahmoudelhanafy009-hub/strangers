// غرباء: دردشة عشوائية بين شخصين (نص فقط)
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;

const PAGE = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>غرباء</title>
<style>
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body { font-family: system-ui, sans-serif; color: #fff;
    background:
      radial-gradient(circle, rgba(255,255,255,.14) 0 2px, transparent 3px) 0 0 / 38px 38px,
      linear-gradient(135deg, #1b1464 0%, #6a11cb 55%, #ff5e9c 100%);
    background-attachment: fixed; }
  [hidden] { display: none !important; }
  .card { max-width: 420px; margin: 0 auto; padding: 28px 20px; text-align: center;
    display: flex; flex-direction: column; gap: 14px; min-height: 100%;
    justify-content: center; }
  h1 { margin: 0; font-size: 40px; }
  input[type=text] { padding: 12px 14px; border: 0; border-radius: 14px;
    font-size: 16px; width: 100%; }
  button { border: 0; border-radius: 14px; padding: 12px 16px; font-size: 16px;
    cursor: pointer; background: #ffd166; color: #2b1055; font-weight: 700; }
  button:disabled { opacity: .45; }
  .chk { display: flex; gap: 8px; align-items: center; justify-content: center;
    font-size: 14px; }
  small { opacity: .85; line-height: 1.7; }
  #chat { display: flex; flex-direction: column; height: 100%;
    max-width: 600px; margin: 0 auto; }
  #bar { padding: 10px; background: rgba(0,0,0,.3); display: flex; flex-wrap: wrap;
    gap: 6px; align-items: center; justify-content: space-between; }
  #bar button { padding: 6px 10px; font-size: 14px; }
  #st { font-size: 14px; }
  #msgs { flex: 1; overflow-y: auto; padding: 12px; display: flex;
    flex-direction: column; gap: 8px; }
  .m { max-width: 80%; padding: 8px 12px; border-radius: 14px;
    word-break: break-word; background: rgba(0,0,0,.35); align-self: flex-start; }
  .m.me { background: #fff; color: #2b1055; align-self: flex-end; }
  .sys { align-self: center; font-size: 13px; opacity: .9; text-align: center; }
  #typ { height: 18px; padding: 0 14px; font-size: 12px; opacity: .85; }
  form { display: flex; gap: 8px; padding: 10px; background: rgba(0,0,0,.3); }
  form input { flex: 1; }
</style>
</head>
<body>
<div id="home" class="card">
  <h1>🗨️ غرباء</h1>
  <div>تحدّث مع شخص جديد</div>
  <input id="int" type="text" placeholder="اهتماماتك (اختياري): ألعاب، أفلام">
  <label class="chk"><input id="adult" type="checkbox"> أؤكد أن عمري 18 سنة أو أكثر</label>
  <button id="go" disabled>ابدأ الدردشة</button>
  <small>الدردشة نصية فقط. الإساءة ممنوعة، ويمكنك الإبلاغ أو الحظر في أي وقت.</small>
  <small id="cnt"></small>
</div>

<div id="chat" hidden>
  <div id="bar">
    <span id="st"></span>
    <span>
      <button id="nx">⏭ التالي</button>
      <button id="bl">🚫 حظر</button>
      <button id="rp">⚠️ إبلاغ</button>
      <button id="en">✖</button>
    </span>
  </div>
  <div id="msgs"></div>
  <div id="typ"></div>
  <form id="f">
    <input id="t" type="text" placeholder="اكتب رسالة..." autocomplete="off" disabled>
    <button id="sd" disabled>إرسال</button>
  </form>
</div>

<script>
  var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
  var ws, banned = false, matched = false, lastTyp = 0, typTimer;
  var $ = function (id) { return document.getElementById(id); };

  function connect() {
    ws = new WebSocket(proto + location.host);
    ws.onmessage = function (e) { handle(JSON.parse(e.data)); };
    ws.onclose = function () {
      if (banned) return;
      setMatched(false);
      $('st').textContent = '⚠️ غير متصل';
      sys('انقطع الاتصال، حدّث الصفحة.');
    };
  }
  function send(o) { if (ws.readyState === 1) ws.send(JSON.stringify(o)); }
  function toBottom() { var m = $('msgs'); m.scrollTop = m.scrollHeight; }
  function sys(t) {
    var d = document.createElement('div'); d.className = 'sys';
    d.textContent = t; $('msgs').appendChild(d); toBottom();
  }
  function addMsg(t, me) {
    var d = document.createElement('div'); d.className = 'm' + (me ? ' me' : '');
    d.textContent = t; $('msgs').appendChild(d); toBottom();
  }
  function setMatched(v) {
    matched = v; $('t').disabled = !v; $('sd').disabled = !v;
    if (v) $('t').focus();
  }
  function clearMsgs() { $('msgs').innerHTML = ''; $('typ').textContent = ''; }

  function handle(d) {
    if (d.t === 'count') {
      $('cnt').textContent = '🟢 ' + d.n + ' متصل الآن';
    } else if (d.t === 'waiting') {
      clearMsgs(); setMatched(false);
      $('st').textContent = '⏳ جارٍ البحث...';
      sys('بندوّر لك على شخص...');
    } else if (d.t === 'matched') {
      clearMsgs(); setMatched(true);
      $('st').textContent = '🟢 متصل بغريب';
      sys('اتوصّلت بغريب، سلّم عليه 👋' +
        (d.common.length ? ' (اهتمام مشترك: ' + d.common.join('، ') + ')' : ''));
    } else if (d.t === 'msg') {
      addMsg(d.text, false); $('typ').textContent = '';
    } else if (d.t === 'typing') {
      $('typ').textContent = 'الغريب بيكتب...';
      clearTimeout(typTimer);
      typTimer = setTimeout(function () { $('typ').textContent = ''; }, 1500);
    } else if (d.t === 'left') {
      if (banned) return;
      setMatched(false);
      $('st').textContent = '🔴 الغريب غادر';
      sys('الغريب غادر الدردشة. اضغط التالي لشخص جديد.');
    } else if (d.t === 'info') {
      sys(d.text);
    } else if (d.t === 'banned') {
      banned = true; setMatched(false);
      $('home').hidden = true; $('chat').hidden = false;
      $('st').textContent = '⛔ موقوف مؤقتاً';
      sys('تم إيقافك مؤقتاً بسبب بلاغات متعددة.');
    } else if (d.t === 'stopped') {
      setMatched(false); clearMsgs();
      $('chat').hidden = true; $('home').hidden = false;
    }
  }

  $('adult').onchange = function () { $('go').disabled = !this.checked; };
  $('go').onclick = function () {
    var ints = $('int').value.split(/[,،]/)
      .map(function (s) { return s.trim(); }).filter(Boolean);
    $('home').hidden = true; $('chat').hidden = false;
    send({ t: 'start', adult: true, interests: ints });
  };
  $('nx').onclick = function () { send({ t: 'next' }); };
  $('en').onclick = function () { send({ t: 'stop' }); };
  $('bl').onclick = function () { if (matched) send({ t: 'block' }); };
  $('rp').onclick = function () {
    if (matched && confirm('تبلّغ عن الشخص ده؟')) send({ t: 'report' });
  };
  $('f').onsubmit = function (e) {
    e.preventDefault();
    var v = $('t').value.trim();
    if (!v || !matched) return;
    send({ t: 'msg', text: v });
    addMsg(v, true);
    $('t').value = '';
  };
  $('t').oninput = function () {
    var n = Date.now();
    if (matched && n - lastTyp > 1500) { lastTyp = n; send({ t: 'typing' }); }
  };

  connect();
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(PAGE);
});

const wss = new WebSocketServer({ server, maxPayload: 4096 });

let queue = [];
const bans = new Map();    // ip -> وقت انتهاء الإيقاف
const reports = new Map(); // ip -> عدد البلاغات

function send(ws, o) { if (ws.readyState === 1) ws.send(JSON.stringify(o)); }

function online() {
  const n = wss.clients.size;
  wss.clients.forEach((c) => send(c, { t: 'count', n }));
}

function leave(ws, notify) {
  queue = queue.filter((x) => x !== ws);
  const p = ws.partner;
  if (p) {
    p.partner = null;
    ws.partner = null;
    if (notify) send(p, { t: 'left' });
  }
}

function compatible(a, b) {
  if (a === b || a.partner || b.partner) return false;
  if (a.blocked.has(b.ip) || b.blocked.has(a.ip)) return false;
  if (!a.interests.length || !b.interests.length) return true;
  return a.interests.some((i) => b.interests.includes(i));
}

function start(ws) {
  leave(ws, true);
  const m = queue.find((q) => compatible(ws, q));
  if (m) {
    queue = queue.filter((q) => q !== m);
    ws.partner = m;
    m.partner = ws;
    const common = ws.interests.filter((i) => m.interests.includes(i));
    send(ws, { t: 'matched', common });
    send(m, { t: 'matched', common });
  } else {
    queue.push(ws);
    send(ws, { t: 'waiting' });
  }
}

wss.on('connection', (ws, req) => {
  ws.ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
    .split(',')[0].trim();
  if ((bans.get(ws.ip) || 0) > Date.now()) {
    send(ws, { t: 'banned' });
    return ws.close();
  }
  ws.partner = null;
  ws.interests = [];
  ws.blocked = new Set();
  ws.ok = false;
  ws.last = 0;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  online();

  ws.on('message', (raw) => {
    let d;
    try { d = JSON.parse(raw); } catch (e) { return; }

    if (d.t === 'start') {
      if (d.adult !== true) return;
      ws.ok = true;
      ws.interests = (Array.isArray(d.interests) ? d.interests : [])
        .map((s) => String(s).trim().toLowerCase().slice(0, 20))
        .filter(Boolean).slice(0, 5);
      return start(ws);
    }
    if (!ws.ok) return;

    if (d.t === 'next') return start(ws);
    if (d.t === 'stop') {
      leave(ws, true);
      return send(ws, { t: 'stopped' });
    }
    if (d.t === 'msg') {
      const p = ws.partner;
      const now = Date.now();
      if (!p || now - ws.last < 600) return;
      const text = String(d.text || '').trim().slice(0, 500);
      if (!text) return;
      ws.last = now;
      return send(p, { t: 'msg', text });
    }
    if (d.t === 'typing') {
      if (ws.partner) send(ws.partner, { t: 'typing' });
      return;
    }
    if (d.t === 'block' || d.t === 'report') {
      const p = ws.partner;
      if (!p) return;
      ws.blocked.add(p.ip);
      let ban = false;
      if (d.t === 'report') {
        const c = (reports.get(p.ip) || 0) + 1;
        reports.set(p.ip, c);
        if (c >= 3) {
          ban = true;
          reports.delete(p.ip);
          bans.set(p.ip, Date.now() + 60 * 60 * 1000); // ساعة
          send(p, { t: 'banned' });
        }
      }
      start(ws);
      send(ws, { t: 'info', text: d.t === 'report' ? 'تم تسجيل البلاغ.' : 'تم حظر الشخص.' });
      if (ban) p.close();
    }
  });

  ws.on('close', () => {
    leave(ws, true);
    online();
  });
});

// نبض للحفاظ على الاتصال وتنظيف المنقطعين
setInterval(() => {
  wss.clients.forEach((c) => {
    if (!c.alive) return c.terminate();
    c.alive = false;
    c.ping();
  });
}, 30000);

server.listen(PORT, () => console.log('غرباء شغّال على المنفذ ' + PORT));
