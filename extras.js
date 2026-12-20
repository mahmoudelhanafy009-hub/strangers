// extras.js: ميزات إضافية لغرباء (بدون تعديل الكود الأصلي)
module.exports = function ({ server, wss, PAGE, send, BANK }) {
  const AV = ['🦊','🐼','🐯','🦁','🐸','🐵','🦄','🐧','🐙','🐳'];
  const DESC = 'دردشة مجهولة مع غرباء من كل مكان: نص واستكرات وألعاب أسئلة.';
  const BOT = [
    'أهلاً! أنا بوت لحد ما حد حقيقي يدخل 😄',
    'إيه أخبارك النهاردة؟',
    'تحب الأفلام ولا الألعاب؟',
    'حكيلي حاجة جديدة عنك',
    'أنا بوت، فمتزعلش لو ردودي بسيطة 🙂',
    'إيه أكتر أكلة بتحبها؟',
    'لو سافرت أي دولة هتروح فين؟',
    'مين أحسن لاعب كورة في رأيك؟',
    'استنى شوية، يمكن حد حقيقي يدخل دلوقتي!',
    'جرّب لعبة الأسئلة الفردية من فوق 🎮',
  ];
  const shuf = (a) => a.slice().sort(() => Math.random() - 0.5);

  // ===== الصفحة: معاينة الرابط + الحقول الجديدة =====
  const HEAD = '<title>غرباء | دردشة مع شخص جديد</title>' +
    '<meta name="description" content="' + DESC + '">' +
    '<meta property="og:title" content="🗨️ غرباء">' +
    '<meta property="og:description" content="' + DESC + '">' +
    '<meta property="og:type" content="website">' +
    '<meta name="theme-color" content="#6a11cb">' +
    '<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🗨️</text></svg>">';

  const NICK = '<div style="display:flex;gap:8px">' +
    '<select id="av" style="padding:10px;border:0;border-radius:14px;font-size:20px">' +
    AV.map((a) => '<option>' + a + '</option>').join('') + '</select>' +
    '<input id="nk" type="text" maxlength="14" placeholder="اسمك المستعار" style="flex:1"></div>';

  const CARD = '<div id="dq" style="background:rgba(0,0,0,.3);border-radius:14px;' +
    'padding:12px;font-size:14px;line-height:1.9"></div>' +
    '<button id="inv">📤 ادعُ صاحبك</button>';

  const CLIENT = `
(function () {
  $('go').onclick = function () {
    var ints = $('int').value.split(/[,،]/)
      .map(function (s) { return s.trim(); }).filter(Boolean);
    send({ t: 'profile', nick: $('nk').value.trim() || 'غريب', av: $('av').value });
    $('home').hidden = true; $('chat').hidden = false;
    send({ t: 'start', adult: true, interests: ints });
  };

  $('inv').onclick = function () {
    var u = location.origin;
    if (navigator.share) navigator.share({ title: 'غرباء', text: 'تعال نتكلم على غرباء 🗨️', url: u });
    else if (navigator.clipboard) { navigator.clipboard.writeText(u); alert('تم نسخ الرابط'); }
  };

  function daily(d) {
    var b = $('dq'); b.innerHTML = '';
    var h = document.createElement('div');
    h.textContent = '🌟 سؤال اليوم: ' + d.q; b.appendChild(h);
    if (d.res) {
      var r = document.createElement('div'); r.textContent = d.res; b.appendChild(r);
    } else {
      d.opts.forEach(function (o) {
        var x = document.createElement('button'); x.textContent = o;
        x.style.cssText = 'margin:3px;padding:6px 10px;font-size:13px';
        x.onclick = function () { send({ t: 'daily', a: o }); };
        b.appendChild(x);
      });
    }
    if (d.win && d.win.length) {
      var w = document.createElement('div');
      w.textContent = '🏆 الأبطال: ' + d.win.join('، '); b.appendChild(w);
    }
  }

  var base = handle;
  handle = function (d) {
    if (d.t === 'waiting') {
      base(d);
      qui('تحب تستنى بلعبة أو بوت؟', ['🎮 أسئلة فردية', '🤖 بوت'], function (i) {
        send({ t: i ? 'bot' : 'solo' });
        if (i) {
          qhide(); setMatched(true);
          $('sb').disabled = true; $('qb').disabled = true;
          $('st').textContent = '🤖 بوت (لحد ما حد يدخل)';
          sys('أنت دلوقتي بتتكلم مع بوت 🤖 لحد ما شخص حقيقي يتوصل بيك.');
        }
      });
    } else if (d.t === 'peer') {
      $('st').textContent = '🟢 ' + d.av + ' ' + d.nick;
    } else if (d.t === 'sq') {
      picked = -1;
      qui('(' + d.n + '/' + d.total + ') ' + d.q, d.opts, function (i) {
        if (picked >= 0) return;
        picked = i; qbtns[i].classList.add('pk'); send({ t: 'sans', k: i });
      });
    } else if (d.t === 'sres') {
      qbtns.forEach(function (b, i) {
        if (i === d.c) b.classList.add('ok');
        else if (b.classList.contains('pk')) b.classList.add('no');
      });
    } else if (d.t === 'sdone') {
      qui('خلصت! نتيجتك ' + d.score + ' من ' + d.total + ' 🎯 ولسه بندوّر لك على شخص...',
        ['إغلاق'], qhide);
    } else if (d.t === 'dq') {
      daily(d);
    } else {
      base(d);
    }
  };
})();`;

  const page = PAGE
    .replace('<title>غرباء</title>', () => HEAD)
    .replace('<div>تحدّث مع شخص جديد</div>', (m) => m + NICK)
    .replace('<small id="cnt"></small>', (m) => m + CARD)
    .replace('</body>', () => '<script>' + CLIENT + '</script></body>');

  server.removeAllListeners('request');
  server.on('request', (req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(page);
  });

  // ===== سؤال اليوم =====
  let day = -1, done = new Set(), win = [];
  function dq() {
    const k = Math.floor(Date.now() / 864e5);
    if (k !== day) { day = k; done = new Set(); win = []; }
    const [q, c, ...w] = BANK[day % BANK.length];
    return { q, c, opts: shuf([c, ...w]) };
  }

  // ===== أسئلة فردية =====
  function ask(ws) {
    const s = ws.solo;
    if (!s || ws.partner) { ws.solo = null; return; }
    if (s.i >= s.qs.length) {
      send(ws, { t: 'sdone', score: s.score, total: s.qs.length });
      ws.solo = null;
      return;
    }
    const x = s.qs[s.i];
    s.open = true;
    send(ws, { t: 'sq', n: s.i + 1, total: s.qs.length, q: x.q, opts: x.o });
  }

  // ===== إرسال بيانات الغريب بعد المطابقة =====
  function peers(ws) {
    const p = ws.partner;
    if (!p || p === ws._peer) return;
    [[ws, p], [p, ws]].forEach(([a, b]) => {
      a._peer = b; a.bot = false; a.solo = null;
      send(a, { t: 'peer', nick: b.nick, av: b.av });
    });
  }

  wss.on('connection', (ws) => {
    ws.nick = 'غريب';
    ws.av = '👤';
    const x = dq();
    send(ws, done.has(ws.ip)
      ? { t: 'dq', q: x.q, res: 'رجّع بكرة لسؤال جديد 🌙', win }
      : { t: 'dq', q: x.q, opts: x.opts, win });

    ws.on('message', (raw) => {
      let d;
      try { d = JSON.parse(raw); } catch (e) { return; }
      const t = d.t;

      if (t === 'profile') {
        ws.nick = String(d.nick || 'غريب').slice(0, 14);
        ws.av = AV.includes(d.av) ? d.av : '👤';
      } else if (t === 'daily') {
        const q = dq();
        if (done.has(ws.ip)) return;
        done.add(ws.ip);
        const ok = d.a === q.c;
        if (ok && win.length < 5) win.push(ws.av + ' ' + ws.nick);
        send(ws, { t: 'dq', q: q.q, res: ok ? '✅ إجابة صحيحة!' : '❌ الإجابة الصحيحة: ' + q.c, win });
      } else if (t === 'solo') {
        if (!ws.ok || ws.partner || ws.solo) return;
        ws.solo = {
          i: 0, score: 0, open: false,
          qs: shuf(BANK).slice(0, 5).map(([q, c, ...w]) => ({ q, c, o: shuf([c, ...w]) })),
        };
        ask(ws);
      } else if (t === 'sans') {
        const s = ws.solo;
        if (!s || !s.open) return;
        const x2 = s.qs[s.i];
        s.open = false;
        if (x2.o[Number(d.k)] === x2.c) s.score++;
        send(ws, { t: 'sres', c: x2.o.indexOf(x2.c) });
        s.i++;
        setTimeout(() => ask(ws), 1500);
      } else if (t === 'bot') {
        if (ws.ok && !ws.partner) ws.bot = true;
      } else if (t === 'msg' && ws.bot && !ws.partner) {
        setTimeout(() => {
          if (ws.bot && !ws.partner) {
            send(ws, { t: 'msg', text: '🤖 ' + BOT[Math.floor(Math.random() * BOT.length)] });
          }
        }, 1000 + Math.random() * 1500);
      }

      if (['start', 'next', 'block', 'report'].includes(t)) {
        ws.bot = false;
        ws.solo = null;
        ws._peer = null;
        peers(ws);
      }
    });
  });
};
