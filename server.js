// غرباء: دردشة عشوائية (نص + استكرات + ألعاب أسئلة + إشعار للمالك)
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const NTFY = process.env.NTFY_TOPIC || '';

const STICKERS = ['😂','😍','😎','🥳','😭','😡','👍','👎','❤️','🔥',
  '🎉','🙏','😴','🤔','👋','😱','🤝','🍕','⚽','🌹'];

// [السؤال, الإجابة الصحيحة, خطأ1, خطأ2, خطأ3]
const BANK = [
  ['ما عاصمة أستراليا؟','كانبرا','سيدني','ملبورن','بيرث'],
  ['ما عاصمة كندا؟','أوتاوا','تورنتو','فانكوفر','مونتريال'],
  ['ما أكبر دولة في العالم مساحة؟','روسيا','كندا','الصين','أمريكا'],
  ['ما أطول نهر في أفريقيا؟','النيل','الكونغو','النيجر','زامبيزي'],
  ['ما عاصمة اليابان؟','طوكيو','كيوتو','أوساكا','سول'],
  ['ما عاصمة البرازيل؟','برازيليا','ريو دي جانيرو','ساو باولو','بوينس آيرس'],
  ['ما أصغر دولة في العالم مساحة؟','الفاتيكان','موناكو','سان مارينو','ليختنشتاين'],
  ['في أي دولة يقع برج إيفل؟','فرنسا','إيطاليا','إسبانيا','ألمانيا'],
  ['ما عاصمة تركيا؟','أنقرة','إسطنبول','إزمير','بورصة'],
  ['ما أعلى جبل في العالم؟','إيفرست','كيه 2','كليمنجارو','مون بلان'],
  ['ما أكبر محيط في العالم؟','الهادئ','الأطلسي','الهندي','المتجمد الشمالي'],
  ['ما عاصمة المغرب؟','الرباط','الدار البيضاء','مراكش','فاس'],
  ['أي دولة تُلقّب بأرض الشمس المشرقة؟','اليابان','الصين','كوريا','تايلاند'],
  ['ما عاصمة السعودية؟','الرياض','جدة','مكة','الدمام'],
  ['ما أكبر صحراء حارة في العالم؟','الصحراء الكبرى','الربع الخالي','كالاهاري','غوبي'],
  ['ما الكوكب الأقرب للشمس؟','عطارد','الزهرة','المريخ','الأرض'],
  ['ما الرمز الكيميائي للذهب؟','Au','Ag','Fe','Go'],
  ['كم عدد عظام جسم الإنسان البالغ؟','206','156','256','306'],
  ['ما أكبر كوكب في المجموعة الشمسية؟','المشتري','زحل','نبتون','الأرض'],
  ['ما الغاز الذي نتنفسه ليبقينا أحياء؟','الأكسجين','النيتروجين','ثاني أكسيد الكربون','الهيدروجين'],
  ['كم عدد ألوان قوس قزح؟','7','5','6','8'],
  ['ما أسرع حيوان بري؟','الفهد','الأسد','الغزال','الحصان'],
  ['من أي مادة يتكون الماس؟','الكربون','الحديد','الذهب','السيليكون'],
  ['ما الكوكب المعروف بالكوكب الأحمر؟','المريخ','الزهرة','المشتري','عطارد'],
  ['كم يساوي مجموع زوايا المثلث؟','180 درجة','90 درجة','270 درجة','360 درجة'],
  ['ما أكبر عضو في جسم الإنسان؟','الجلد','الكبد','القلب','الرئة'],
  ['عند أي درجة يغلي الماء على سطح البحر؟','100 مئوية','90 مئوية','110 مئوية','120 مئوية'],
  ['كم عدد أيام السنة الكبيسة؟','366','365','364','367'],
  ['من مخترع المصباح الكهربائي التجاري؟','توماس إديسون','نيكولا تسلا','ألكسندر بيل','أينشتاين'],
  ['كم عدد لاعبي فريق كرة القدم داخل الملعب؟','11','9','10','12'],
  ['في أي عام بدأت الحرب العالمية الثانية؟','1939','1914','1945','1929'],
  ['ما أكبر حيوان في العالم؟','الحوت الأزرق','الفيل الأفريقي','القرش الحوتي','الزرافة'],
  ['كم عدد قارات العالم؟','7','5','6','8'],
  ['ما اللغة الرسمية في البرازيل؟','البرتغالية','الإسبانية','الإنجليزية','الفرنسية'],
  ['ما عملة اليابان؟','الين','اليوان','الوون','الدولار'],
];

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
  #qz { background: rgba(0,0,0,.45); padding: 10px; text-align: center; font-size: 15px; }
  #qz button { margin: 4px; padding: 8px 12px; font-size: 14px; }
  #qz .ok { background: #3ddc84; }
  #qz .no { background: #ff6b6b; }
  #qz .pk { outline: 3px solid #fff; }
  #msgs { flex: 1; overflow-y: auto; padding: 12px; display: flex;
    flex-direction: column; gap: 8px; }
  .m { max-width: 80%; padding: 8px 12px; border-radius: 14px;
    word-break: break-word; background: rgba(0,0,0,.35); align-self: flex-start; }
  .m.me { background: #fff; color: #2b1055; align-self: flex-end; }
  .m.stk, .m.stk.me { background: transparent; font-size: 56px; padding: 0 6px;
    line-height: 1.2; }
  .sys { align-self: center; font-size: 13px; opacity: .9; text-align: center; }
  #typ { height: 18px; padding: 0 14px; font-size: 12px; opacity: .85; }
  #stk { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; padding: 8px;
    background: rgba(0,0,0,.35); }
  #stk button { background: transparent; font-size: 30px; padding: 4px; }
  form { display: flex; gap: 8px; padding: 10px; background: rgba(0,0,0,.3); }
  form input { flex: 1; }
  #sb { padding: 8px 12px; }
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
      <button id="qb" disabled>🎮 أسئلة</button>
      <button id="bl">🚫 حظر</button>
      <button id="rp">⚠️ إبلاغ</button>
      <button id="en">✖</button>
    </span>
  </div>
  <div id="qz" hidden></div>
  <div id="msgs"></div>
  <div id="typ"></div>
  <div id="stk" hidden></div>
  <form id="f">
    <button type="button" id="sb" disabled>😊</button>
    <input id="t" type="text" placeholder="اكتب رسالة..." autocomplete="off" disabled>
    <button id="sd" disabled>إرسال</button>
  </form>
</div>

<script>
  var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
  var ws, banned = false, matched = false, lastTyp = 0, typTimer;
  var STK = ${JSON.stringify(STICKERS)};
  var $ = function (id) { return document.getElementById(id); };
  var qz = $('qz'), qt, qbtns = [], picked = -1;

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
  function addMsg(t, me, stk) {
    var d = document.createElement('div');
    d.className = 'm' + (me ? ' me' : '') + (stk ? ' stk' : '');
    d.textContent = t; $('msgs').appendChild(d); toBottom();
  }
  function setMatched(v) {
    matched = v;
    $('t').disabled = !v; $('sd').disabled = !v;
    $('sb').disabled = !v; $('qb').disabled = !v;
    if (!v) $('stk').hidden = true;
    if (v) $('t').focus();
  }
  function clearMsgs() { $('msgs').innerHTML = ''; $('typ').textContent = ''; }

  // ===== لعبة الأسئلة =====
  function qui(text, labels, cb) {
    clearInterval(qt); qbtns = [];
    qz.innerHTML = ''; qz.hidden = false;
    var h = document.createElement('div'); h.textContent = text; qz.appendChild(h);
    labels.forEach(function (l, i) {
      var b = document.createElement('button'); b.textContent = l;
      b.onclick = function () { cb(i); };
      qz.appendChild(b); qbtns.push(b);
    });
  }
  function qhide() { clearInterval(qt); qz.hidden = true; }

  function handle(d) {
    if (d.t === 'count') {
      $('cnt').textContent = '🟢 ' + d.n + ' متصل الآن';
    } else if (d.t === 'waiting') {
      clearMsgs(); setMatched(false); qhide();
      $('st').textContent = '⏳ جارٍ البحث...';
      sys('بندوّر لك على شخص...');
    } else if (d.t === 'matched') {
      clearMsgs(); setMatched(true); qhide();
      $('st').textContent = '🟢 متصل بغريب';
      sys('اتوصّلت بغريب، سلّم عليه 👋' +
        (d.common.length ? ' (اهتمام مشترك: ' + d.common.join('، ') + ')' : ''));
    } else if (d.t === 'msg') {
      addMsg(d.text, false); $('typ').textContent = '';
    } else if (d.t === 'sticker') {
      addMsg(d.s, false, true); $('typ').textContent = '';
    } else if (d.t === 'typing') {
      $('typ').textContent = 'الغريب بيكتب...';
      clearTimeout(typTimer);
      typTimer = setTimeout(function () { $('typ').textContent = ''; }, 1500);
    } else if (d.t === 'left') {
      if (banned) return;
      setMatched(false); qhide();
      $('st').textContent = '🔴 الغريب غادر';
      sys('الغريب غادر الدردشة. اضغط التالي لشخص جديد.');
    } else if (d.t === 'info') {
      sys(d.text);
    } else if (d.t === 'qinvite') {
      qui('الغريب يدعوك للعبة أسئلة 🎮 (5 أسئلة)', ['قبول', 'رفض'], function (i) {
        send({ t: i === 0 ? 'qaccept' : 'qdecline' });
        if (i === 1) qhide();
      });
    } else if (d.t === 'qwait') {
      qui('بانتظار موافقة الغريب...', ['إلغاء'], function () {
        send({ t: 'qcancel' }); qhide();
      });
    } else if (d.t === 'q') {
      picked = -1;
      qui('سؤال ' + d.n + ' من ' + d.total + ': ' + d.q, d.opts, function (i) {
        if (picked >= 0) return;
        picked = i; send({ t: 'ans', k: i }); qbtns[i].classList.add('pk');
      });
      var tm = document.createElement('div'); qz.appendChild(tm);
      var s = d.time; tm.textContent = '⏱ ' + s;
      qt = setInterval(function () {
        s--; tm.textContent = '⏱ ' + Math.max(s, 0);
        if (s <= 0) clearInterval(qt);
      }, 1000);
    } else if (d.t === 'qres') {
      clearInterval(qt);
      qbtns.forEach(function (b, i) {
        if (i === d.c) b.classList.add('ok');
        else if (b.classList.contains('pk')) b.classList.add('no');
      });
      var r = document.createElement('div');
      r.textContent = 'نقاطك: ' + d.me + ' | الغريب: ' + d.them;
      qz.appendChild(r);
    } else if (d.t === 'qend') {
      var v = d.me > d.them ? '🏆 فزت!' : (d.me < d.them ? '😅 الغريب فاز.' : '🤝 تعادل.');
      qui(v + ' نقاطك ' + d.me + ' — الغريب ' + d.them, ['إغلاق'], qhide);
    } else if (d.t === 'qstop') {
      qhide(); if (d.why) sys(d.why);
    } else if (d.t === 'banned') {
      banned = true; setMatched(false); qhide();
      $('home').hidden = true; $('chat').hidden = false;
      $('st').textContent = '⛔ موقوف مؤقتاً';
      sys('تم إيقافك مؤقتاً بسبب بلاغات متعددة.');
    } else if (d.t === 'stopped') {
      setMatched(false); clearMsgs(); qhide();
      $('chat').hidden = true; $('home').hidden = false;
    }
  }

  // ===== الاستكرات =====
  var sp = $('stk');
  STK.forEach(function (s) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = s;
    b.onclick = function () {
      if (!matched) return;
      send({ t: 'sticker', s: s }); addMsg(s, true, true); sp.hidden = true;
    };
    sp.appendChild(b);
  });
  $('sb').onclick = function () { sp.hidden = !sp.hidden; };

  // ===== الأزرار =====
  $('adult').onchange = function () { $('go').disabled = !this.checked; };
  $('go').onclick = function () {
    var ints = $('int').value.split(/[,،]/)
      .map(function (s) { return s.trim(); }).filter(Boolean);
    $('home').hidden = true; $('chat').hidden = false;
    send({ t: 'start', adult: true, interests: ints });
  };
  $('nx').onclick = function () { send({ t: 'next' }); };
  $('en').onclick = function () { send({ t: 'stop' }); };
  $('qb').onclick = function () { if (matched) send({ t: 'qinvite' }); };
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
let lastNote = 0;

function send(ws, o) { if (ws.readyState === 1) ws.send(JSON.stringify(o)); }

// إشعار للمالك عبر ntfy (مرة كل دقيقة على الأكثر)
function notify(text) {
  if (!NTFY) return;
  fetch('https://ntfy.sh/' + encodeURIComponent(NTFY), { method: 'POST', body: text })
    .catch(() => {});
}

function online() {
  const n = wss.clients.size;
  wss.clients.forEach((c) => send(c, { t: 'count', n }));
}

// ===== لعبة الأسئلة =====
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickQs(n) {
  return shuffle(BANK.slice()).slice(0, n).map(([q, c, ...w]) => {
    const o = shuffle([c, ...w]);
    return { q, o, c: o.indexOf(c) };
  });
}

function endGame(g, why) {
  clearTimeout(g.timer);
  [g.a, g.b].forEach((w) => { w.game = null; send(w, { t: 'qstop', why }); });
}

function askQ(g) {
  const x = g.qs[g.i];
  g.ans = new Map();
  g.first = false;
  g.open = true;
  [g.a, g.b].forEach((w) =>
    send(w, { t: 'q', n: g.i + 1, total: g.qs.length, q: x.q, opts: x.o, time: 15 }));
  g.timer = setTimeout(() => finishQ(g), 15500);
}

function finishQ(g) {
  if (!g.open) return;
  g.open = false;
  clearTimeout(g.timer);
  const x = g.qs[g.i];
  [g.a, g.b].forEach((w) => {
    const o = w === g.a ? g.b : g.a;
    send(w, { t: 'qres', c: x.c, me: g.sc.get(w), them: g.sc.get(o) });
  });
  g.i++;
  g.timer = setTimeout(() => (g.i < g.qs.length ? askQ(g) : endQ(g)), 2500);
}

function endQ(g) {
  [g.a, g.b].forEach((w) => {
    const o = w === g.a ? g.b : g.a;
    send(w, { t: 'qend', me: g.sc.get(w), them: g.sc.get(o) });
    w.game = null;
  });
}

// ===== المطابقة =====
function leave(ws, notifyPartner) {
  queue = queue.filter((x) => x !== ws);
  if (ws.game) endGame(ws.game);
  const p = ws.partner;
  if (p) {
    p.partner = null;
    ws.partner = null;
    if (notifyPartner) send(p, { t: 'left' });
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
  ws.game = null;
  ws.interests = [];
  ws.blocked = new Set();
  ws.ok = false;
  ws.last = 0;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  online();

  const now = Date.now();
  if (now - lastNote > 60000) {
    lastNote = now;
    notify('👤 زائر جديد دخل غرباء. المتصلين الآن: ' + wss.clients.size);
  }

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
      const n = Date.now();
      if (!p || n - ws.last < 600) return;
      const text = String(d.text || '').trim().slice(0, 500);
      if (!text) return;
      ws.last = n;
      return send(p, { t: 'msg', text });
    }
    if (d.t === 'sticker') {
      const p = ws.partner;
      const n = Date.now();
      if (!p || n - ws.last < 600 || !STICKERS.includes(d.s)) return;
      ws.last = n;
      return send(p, { t: 'sticker', s: d.s });
    }
    if (d.t === 'typing') {
      if (ws.partner) send(ws.partner, { t: 'typing' });
      return;
    }

    // ----- لعبة الأسئلة -----
    if (d.t === 'qinvite') {
      const p = ws.partner;
      if (!p || ws.game || p.game) return;
      const g = { a: ws, b: p, inviter: ws, on: false, open: false, i: 0 };
      ws.game = g;
      p.game = g;
      send(p, { t: 'qinvite' });
      send(ws, { t: 'qwait' });
      return;
    }
    if (d.t === 'qaccept' || d.t === 'qdecline' || d.t === 'qcancel') {
      const g = ws.game;
      if (!g || g.on) return;
      const mine = g.inviter === ws;
      if (d.t === 'qcancel' && mine) return endGame(g, 'تم إلغاء الدعوة');
      if (d.t === 'qdecline' && !mine) return endGame(g, 'تم رفض اللعبة');
      if (d.t === 'qaccept' && !mine) {
        g.on = true;
        g.qs = pickQs(5);
        g.sc = new Map([[g.a, 0], [g.b, 0]]);
        return askQ(g);
      }
      return;
    }
    if (d.t === 'ans') {
      const g = ws.game;
      const k = Number(d.k);
      if (!g || !g.open || g.ans.has(ws) || !(k >= 0 && k < 4)) return;
      g.ans.set(ws, k);
      if (k === g.qs[g.i].c) {
        g.sc.set(ws, g.sc.get(ws) + (g.first ? 1 : 2));
        g.first = true;
      }
      if (g.ans.size === 2) finishQ(g);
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

require('./extras')({ server, wss, PAGE, send, BANK });
