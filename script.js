/* Rujan Tandukar — Neo-Brutalist portfolio (vanilla JS, no dependencies) */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile menu ---------- */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  var menuTimer;
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    // lock page scroll on <html> (locking <body> breaks the sticky navbar)
    root.classList.toggle("is-locked", open);
    clearTimeout(menuTimer);
    if (open) {
      menu.hidden = false;
      void menu.offsetWidth; // let the closed state paint so the slide-down animates
      menu.classList.add("is-open");
    } else {
      menu.classList.remove("is-open");
      // hide after the slide-up finishes
      menuTimer = setTimeout(function () { menu.hidden = true; }, reduceMotion ? 0 : 320);
    }
  }
  if (burger && menu) {
    menu.querySelectorAll(".menu__links a, .menu__foot a").forEach(function (a, i) { a.style.setProperty("--i", i); });
    burger.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
    // iOS Safari can still drag the page behind an open menu; block touches outside the menu
    document.addEventListener("touchmove", function (e) {
      if (menu.classList.contains("is-open") && !e.target.closest(".menu")) e.preventDefault();
    }, { passive: false });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); burger.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 900 && menu.classList.contains("is-open")) setMenu(false); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('.nav__links a[href^="#"]');
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var link = byId[en.target.id];
        if (link && en.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove("is-active"); });
          link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("is-in");
        obs.unobserve(el);
        // drop the stagger delay afterwards so hover effects stay instant
        setTimeout(function () { el.style.transitionDelay = ""; }, (parseInt(el.style.transitionDelay, 10) || 0) + 900);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    var heroIndex = 0;
    reveals.forEach(function (el) {
      if (el.closest(".hero")) {
        // hero plays as one sequence on load: tag, name lines, text, buttons, terminal
        el.style.transitionDelay = (heroIndex++ * 110) + "ms";
      } else {
        // siblings that reveal together (toolkit cards, contact blocks) cascade
        var sibs = [].filter.call(el.parentNode.children, function (c) { return c.classList.contains("reveal"); });
        var pos = sibs.indexOf(el);
        if (sibs.length > 1 && !el.classList.contains("proj")) {
          var d = Math.min(pos, 4) * 90;
          el.style.transitionDelay = d + "ms";
          el.style.setProperty("--pd", d + "ms"); // children wait for their card
        }
      }
      obs.observe(el);
    });
    // items inside a revealed block (skill rows, tech chips) stagger in after it
    document.querySelectorAll(".kit__list, .chips").forEach(function (list) {
      [].forEach.call(list.children, function (li, i) { li.style.setProperty("--i", i); });
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Easter-egg messages go to the console (no on-page popups).
  function say(msg) { if (window.console && console.log) console.log(msg); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- Themes: the terminal's three dots (like the original site) ---------- */
  var THEMES = { bubblegum: "Bubblegum", volt: "Volt", mint: "Mint" };
  var dots = document.querySelectorAll(".term__dots button");
  function setTheme(name) {
    if (!THEMES[name]) name = "mint";
    if (name === "volt") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", name);
    dots.forEach(function (d) { d.setAttribute("aria-pressed", String(d.dataset.theme === name)); });
    store("neo-theme", name);
  }
  setTheme(store("neo-theme") || "mint"); // mint (teal) is the default
  dots.forEach(function (d) {
    d.addEventListener("click", function () { setTheme(d.dataset.theme); });
  });

  /* ---------- Greeting: random on load, click to cycle (like the original site) ---------- */
  var greetBtn = document.getElementById("greet");
  var greetEl = document.getElementById("greeting");
  var greetings = ["Hello", "Hi", "Namaste"];
  var moreGreetings = ["Hello", "Hi", "Namaste", "Hola", "Bonjour", "Ciao", "Konnichiwa", "Hallo", "Olá"];
  var gi = Math.floor(Math.random() * greetings.length);
  if (greetEl) greetEl.textContent = greetings[gi];
  var greetClicks = 0;
  if (greetBtn) {
    greetBtn.addEventListener("click", function () {
      var cur = moreGreetings.indexOf(greetEl.textContent);
      greetEl.textContent = moreGreetings[(cur + 1) % moreGreetings.length];
      greetBtn.classList.remove("is-flip"); void greetBtn.offsetWidth; greetBtn.classList.add("is-flip");
      if (++greetClicks === moreGreetings.length) say("🌍 That's every language I know. Mostly Python, honestly.");
    });
  }

  /* ---------- Typing terminal (from the original site) ---------- */
  var codeEl = document.getElementById("code");
  var lines = [
    '<span class="k">from</span> datetime <span class="k">import</span> date',
    '',
    '<span class="k">class</span> <span class="c">Human</span>:',
    '    <span class="k">def</span> <span class="f">__init__</span>(self, name, **kwargs):',
    '        self.name = <span class="s">"Rujan Tandukar"</span>',
    '        self.age = date.today().year - <span class="n">2002</span>',
    '        self.love = <span class="s">"Backend"</span>',
    '        self.coffee = <span class="s">"Liquid sanity"</span>'
  ];
  var cursor = '<span class="cursor"></span>';
  function num(i) { return '<span class="ln">' + (i + 1) + "</span>"; }
  var codeHTML = lines.map(function (l, i) { return num(i) + l; }).join("\n");
  var typed = false;

  if (codeEl) {
    if (reduceMotion) {
      codeEl.innerHTML = codeHTML + " " + cursor;
      typed = true;
    } else {
      var out = [];
      var i = 0;
      codeEl.innerHTML = num(0) + cursor;
      var typeLine = function () {
        if (i < lines.length) {
          out.push(num(i) + lines[i]);
          i++;
          codeEl.innerHTML = out.join("\n") + (i < lines.length ? "\n" + num(i) : " ") + cursor;
          setTimeout(typeLine, 260);
        } else {
          typed = true;
        }
      };
      setTimeout(typeLine, 900);
    }
  }

  /* ---------- "20+ projects delivered": count up when it scrolls into view ---------- */
  var countEl = document.querySelector("[data-count]");
  if (countEl && !reduceMotion && "IntersectionObserver" in window) {
    var target = parseInt(countEl.getAttribute("data-count"), 10);
    countEl.textContent = "0+";
    var countObs = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      countObs.disconnect();
      var start = null, dur = 1400;
      var tickCount = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3); // ease-out
        countEl.textContent = Math.round(eased * target) + "+";
        if (p < 1) requestAnimationFrame(tickCount);
        else countEl.classList.add("is-done");
      };
      requestAnimationFrame(tickCount);
    }, { threshold: 0.6 });
    countObs.observe(countEl);
  }

  /* ---------- Digital rain behind the hero ---------- */
  var rain = document.getElementById("rain");
  if (rain && rain.getContext && !reduceMotion) {
    var ctx = rain.getContext("2d");
    // Devanagari vowels + consonants (standalone letters only, so each one renders on its own)
    var glyphs = "अआइईउऊएऐओऔकखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह0123456789{}<>/=;:+*";
    // Personal words: each column spells one top to bottom, with a few random glyphs in between
    var words = [
      "AMOR FATI", "पैसा", "AMERICANO", "४०४", "403", "५०२", "२००२", "2058",
      "TIME", "WAKE UP, NEO", "MEMENTO VIVERE",
      "life", "नमस्ते",
      "WEALTH", "EXISTENCE", "reality.sh", "127.0.0.1",
      "DSOTM", "स्वतन्त्रता", "INFINITE", "VOID", "11:11", "HESOYAM", "BT", "rm -rf", "ctrl + alt + del",
    ];
    // split into whole letters so Devanagari vowel signs stay attached to their letter
    var seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter() : null;
    var wordParts = words.map(function (w) {
      return seg ? Array.from(seg.segment(w), function (p) { return p.segment; }) : Array.from(w);
    });
    var fs = 16, W = 0, H = 0, cols = [], rainOn = true, lastT = 0;
    var pick = function () { return glyphs.charAt(Math.floor(Math.random() * glyphs.length)); };
    var nextSeq = function () {
      var seq = [];
      for (var n = 2 + Math.floor(Math.random() * 5); n > 0; n--) seq.push(pick());
      return seq.concat(wordParts[Math.floor(Math.random() * wordParts.length)]);
    };
    var newCol = function (y) { return { y: y, seq: nextSeq(), k: 0, prev: "" }; };
    var sizeRain = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rain.clientWidth; H = rain.clientHeight;
      rain.width = Math.round(W * dpr); rain.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = "500 " + fs + "px 'JetBrains Mono', 'Noto Sans Devanagari', monospace";
      ctx.textBaseline = "top";
      cols = [];
      for (var d = 0; d < Math.ceil(W / fs); d++) cols.push(newCol(Math.floor(Math.random() * -H / fs)));
    };
    var frame = function (t) {
      requestAnimationFrame(frame);
      if (!rainOn || t - lastT < 70) return;
      lastT = t;
      // fade what's there so trails dissolve into the page (slow enough to read a phrase)
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,.07)";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      for (var i = 0; i < cols.length; i++) {
        var col = cols[i], x = i * fs, y = col.y * fs;
        if (y >= 0) {
          var ch = col.seq[col.k++];
          if (col.k >= col.seq.length) { col.seq = nextSeq(); col.k = 0; }
          // previous head turns green, new head is dark
          if (col.prev) {
            ctx.clearRect(x - 2, y - fs, fs + 4, fs);
            if (col.prev !== " ") { ctx.fillStyle = "#00B140"; ctx.fillText(col.prev, x, y - fs); }
          }
          if (ch !== " ") { ctx.fillStyle = "#0B2E17"; ctx.fillText(ch, x, y); }
          col.prev = ch;
        }
        col.y++;
        if (y > H && Math.random() > 0.975) cols[i] = newCol(0);
      }
    };
    sizeRain();
    var rainTimer;
    window.addEventListener("resize", function () { clearTimeout(rainTimer); rainTimer = setTimeout(sizeRain, 150); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { rainOn = en[0].isIntersecting; }).observe(rain);
    }
    requestAnimationFrame(frame);
  }

  /* Easter egg: actually "run" human.py */
  var runBtn = document.getElementById("run");
  var running = false;
  var session = [
    ['p', '&gt;&gt;&gt; rujan = Human(<span class="s">"Rujan"</span>)'],
    ['p', '&gt;&gt;&gt; rujan.love'],
    ['out', '<span class="s">\'Backend\'</span>'],
    ['p', '&gt;&gt;&gt; rujan.coffee'],
    ['out', '<span class="s">\'Liquid sanity\'</span>']
  ];
  if (runBtn && codeEl) {
    runBtn.addEventListener("click", function () {
      if (!typed) { say("⏳ Hold on, still writing the code…"); return; }
      if (running) { say("☕ Already running. Grab a coffee."); return; }
      running = true;
      var shown = [];
      var k = 0;
      var step = function () {
        if (k < session.length) {
          var row = session[k++];
          shown.push('<span class="' + row[0] + '">' + row[1] + "</span>");
          codeEl.innerHTML = codeHTML + "\n\n" + shown.join("\n") + " " + cursor;
          codeEl.scrollTop = codeEl.scrollHeight;
          setTimeout(step, reduceMotion ? 0 : 420);
        } else {
          setTimeout(function () {
            codeEl.innerHTML = codeHTML + " " + cursor;
            running = false;
          }, 5000);
        }
      };
      step();
    });
  }

  /* ---------- More easter eggs ---------- */
  // 1. Konami code → rock & roll mode
  var konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var kPos = 0;
  // 2. Secret words typed anywhere (outside form fields)
  var words = {
    coffee: "☕ Coffee refilled. Sanity +1.",
    sudo: "🚫 Nice try. This incident will be reported.",
    django: "🐍 The web framework for perfectionists with deadlines.",
    hello: "👋 Hello to you too!"
  };
  var buffer = "";
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;

    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kPos = key === konami[kPos] ? kPos + 1 : (key === konami[0] ? 1 : 0);
    if (kPos === konami.length) {
      kPos = 0;
      var on = root.classList.toggle("wonky");
      say(on ? "🎸 Rock & roll mode ON. Type the code again to sober up." : "🎸 Rock & roll mode off.");
    }

    if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
      buffer = (buffer + e.key.toLowerCase()).slice(-12);
      Object.keys(words).forEach(function (w) {
        if (buffer.slice(-w.length) === w) { say(words[w]); buffer = ""; }
      });
    }
  });

  // 3. Poke the wordmark five times
  var mark = document.querySelector(".wordmark");
  var pokes = 0, pokeTimer;
  if (mark) {
    mark.addEventListener("click", function () {
      pokes++;
      clearTimeout(pokeTimer);
      pokeTimer = setTimeout(function () { pokes = 0; }, 1500);
      if (pokes === 5) { say("🤖 Stop poking me, I'm compiling."); pokes = 0; }
    });
  }

  // 4. Double-click the portrait
  var portrait = document.querySelector(".portrait");
  if (portrait) {
    portrait.addEventListener("dblclick", function () { say("📸 Yes, that's really me. No AI was harmed."); });
  }

  // 5. Opening devtools turns on rock & roll mode (once per page load).
  // Browsers have no API for this. Modern Chromium shrinks outerWidth/Height
  // together with the viewport when devtools docks, so we watch for the viewport
  // shrinking by a big chunk in a single resize while the window itself stays put
  // (dragging a window edge resizes in small steps; maximize/fullscreen moves it).
  // Zoom changes (devicePixelRatio) are ignored. Undocked devtools can't be detected.
  // Skipped on touch devices.
  var devtoolsFired = false;
  function snap() { return { w: window.innerWidth, h: window.innerHeight, x: window.screenX, y: window.screenY, dpr: window.devicePixelRatio }; }
  var last = snap();
  function checkDevtools() {
    var now = snap();
    var jumped = now.dpr === last.dpr && now.x === last.x && now.y === last.y &&
      (last.w - now.w > 160 || last.h - now.h > 160);
    // Older browsers keep outer* at the window size, so a big gap means devtools (un-zoomed only).
    var oldGap = now.dpr % 1 === 0 && (window.outerWidth - now.w > 160 || window.outerHeight - now.h > 200);
    last = now;
    if (devtoolsFired || !(jumped || oldGap)) return;
    devtoolsFired = true;
    window.removeEventListener("resize", checkDevtools);
    if (!root.classList.contains("wonky")) {
      root.classList.add("wonky");
      say("🎸 Devtools spotted. Rock & roll mode ON. Konami code to sober up.");
    }
  }
  if (!window.matchMedia("(pointer: coarse)").matches) {
    window.addEventListener("resize", checkDevtools);
    checkDevtools();
  }

  // 6. A signature for the people who open devtools
  if (window.console && console.log) {
    console.log(
      "%c</Rujan>",
      "background:#171717;color:#E9FF59;font:900 28px/1.2 sans-serif;padding:8px 14px;border-radius:4px;"
    );
  }

  /* ---------- Contact form (Web3Forms, progressive enhancement) ---------- */
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  if (form && window.fetch && window.FormData) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      status.className = "form__status mono";
      status.textContent = "Sending…";
      fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (res.ok && res.d && res.d.success) {
            status.classList.add("is-ok");
            status.textContent = "✓ Message sent. I'll get back to you soon.";
            form.reset();
          } else {
            throw new Error((res.d && res.d.message) || "Request failed");
          }
        })
        .catch(function () {
          status.classList.add("is-err");
          status.textContent = "✕ Couldn't send. Email rujan.tandukar@gmail.com instead.";
        })
        .then(function () { btn.disabled = false; });
    });
  }
})();
