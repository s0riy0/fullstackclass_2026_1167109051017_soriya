(function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();

(function showGreetingAndClock() {
  const greetingEl = document.getElementById('greeting');
  const clockEl = document.getElementById('liveClock');

  function update() {
    const now = new Date();
    const hour = now.getHours();

    if (greetingEl) {
      let text = 'wellcome';
      if (hour >= 5 && hour < 12) text = 'สวัสดีตอนเช้าครับ';
      else if (hour >= 12 && hour < 17) text = 'สวัสดีตอนบ่ายครับ';
      else if (hour >= 17 && hour < 20) text = 'สวัสดีตอนเย็นครับ';
      else if (hour >= 20 && hour < 24) text = 'สวัสดีตอนค่ำครับ';
      greetingEl.textContent = text;
    }

    if (clockEl) {
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      clockEl.textContent = 'BKK ' + hh + ':' + mm;
    }
  }

  update();
  if (clockEl) setInterval(update, 30000);
})();

(function initScrollSpy() {
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.poster-nav a[data-nav]'));
  if (!navLinks.length || !('IntersectionObserver' in window)) return;

  const sectionMap = {};
  navLinks.forEach(function (link) {
    const id = link.getAttribute('data-nav');
    const sec = document.getElementById(id);
    if (sec) sectionMap[id] = sec;
  });

  function setActive(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
    });
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

  Object.keys(sectionMap).forEach(function (id) {
    observer.observe(sectionMap[id]);
  });
})();

(function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  document.documentElement.classList.add('js-ready');
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  items.forEach(function (el) { observer.observe(el); });
})();

(function initWorkflowTabs() {
  const tabs = Array.prototype.slice.call(document.querySelectorAll('.step-btn'));
  if (!tabs.length) return;

  function activate(targetTab) {
    tabs.forEach(function (tab) {
      const isSelected = tab === targetTab;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = !isSelected;
    });
  }

  tabs.forEach(function (tab, idx) {
    tab.setAttribute('tabindex', tab.getAttribute('aria-selected') === 'true' ? '0' : '-1');
    tab.addEventListener('click', function () { activate(tab); });

    tab.addEventListener('keydown', function (e) {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        tabs[nextIdx].focus();
        activate(tabs[nextIdx]);
      }
    });
  });
})();

(function initVizzelTrackDemo() {
  const modeBtns = Array.prototype.slice.call(document.querySelectorAll('.scan-mode'));
  const scanBtn = document.getElementById('simulateScanBtn');
  const statusEl = document.getElementById('scanStatus');
  const countEl = document.getElementById('scanCount');
  const tableBody = document.querySelector('#scanTable tbody');
  if (!modeBtns.length || !scanBtn || !statusEl || !countEl || !tableBody) return;

  let activeMode = 'UHF RFID';
  let seq = 4120;
  const samples = [
    'Server Rack Unit',
    'Network Switch 24P',
    'Studio Monitor Display',
    'Thermal Label Printer',
    'UPS Battery Pack'
  ];
  let sampleIdx = 0;

  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeMode = btn.getAttribute('data-mode');
      modeBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      statusEl.textContent = 'พร้อมสแกนโหมด ' + activeMode + ' (ตัวอย่างข้อมูล)';
    });
  });

  scanBtn.addEventListener('click', function () {
    seq += 1;
    const itemName = samples[sampleIdx % samples.length];
    sampleIdx += 1;
    const code = 'AST-' + seq;

    const tr = document.createElement('tr');
    const tdCode = document.createElement('td');
    tdCode.className = 'mono';
    tdCode.textContent = code;
    const tdName = document.createElement('td');
    tdName.textContent = itemName;
    const tdMode = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'badge-ok';
    badge.textContent = activeMode;
    tdMode.appendChild(badge);
    tr.append(tdCode, tdName, tdMode);

    tableBody.insertBefore(tr, tableBody.firstChild);
    while (tableBody.rows.length > 5) {
      tableBody.deleteRow(tableBody.rows.length - 1);
    }

    const total = sampleIdx + 3;
    countEl.textContent = 'TOTAL: ' + total;
    statusEl.textContent = 'ตรวจพบ ' + code + ' ด้วย ' + activeMode;
  });
})();

(function initFreeStreamDemo() {
  const stage = document.getElementById('streamStage');
  const pill = document.getElementById('streamLivePill');
  const toggleBtn = document.getElementById('streamToggleBtn');
  const qLabel = document.getElementById('streamQualityLabel');
  const qBtns = Array.prototype.slice.call(document.querySelectorAll('.quality-btn'));
  if (!stage || !pill || !toggleBtn || !qLabel) return;

  let playing = true;
  toggleBtn.addEventListener('click', function () {
    playing = !playing;
    stage.classList.toggle('is-paused', !playing);
    pill.classList.toggle('is-paused', !playing);
    pill.textContent = playing ? '● LIVE' : '❚❚ PAUSED';
    toggleBtn.textContent = playing ? 'PAUSE STREAM' : 'RESUME STREAM';
    toggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  });

  qBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      qLabel.textContent = btn.getAttribute('data-q');
      qBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });
})();

(function initGameStoreFilter() {
  const buttons = Array.prototype.slice.call(document.querySelectorAll('.game-filter'));
  const cards = Array.prototype.slice.call(document.querySelectorAll('#gameGrid .game-card'));
  if (!buttons.length || !cards.length) return;

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const mode = btn.getAttribute('data-gfilter');
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      cards.forEach(function (card) {
        card.hidden = mode !== 'all' && card.getAttribute('data-gcat') !== mode;
      });
    });
  });
})();

(function initStudioDeck() {
  const deckBtns = Array.prototype.slice.call(document.querySelectorAll('#studioDeck .deck-btn'));
  const summary = document.getElementById('studioSummary');
  if (!deckBtns.length || !summary) return;

  function updateSummary() {
    const active = deckBtns.filter(function (b) {
      return b.getAttribute('aria-pressed') === 'true';
    }).length;
    summary.textContent = 'ACTIVE: ' + active + ' / ' + deckBtns.length;
  }

  deckBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const next = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      const stateEl = btn.querySelector('.deck-state');
      if (stateEl) {
        if (btn.getAttribute('data-ch') === 'SCENE') stateEl.textContent = next ? 'LIVE' : 'STANDBY';
        else stateEl.textContent = next ? 'ON' : 'OFF';
      }
      updateSummary();
    });
  });
  updateSummary();
})();

(function initCopyButtons() {
  const buttons = Array.prototype.slice.call(document.querySelectorAll('[data-copy]'));
  if (!buttons.length) return;

  function fallbackCopy(text, onDone) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (e) {

    }
    document.body.removeChild(ta);
  }

  buttons.forEach(function (btn) {
    const originalText = btn.textContent;
    let timerId = null;

    btn.addEventListener('click', function () {
      const value = btn.getAttribute('data-copy');
      if (!value) return;

      function showCopied() {
        btn.textContent = 'คัดลอกแล้ว ✓';
        btn.classList.add('copied');
        if (timerId) clearTimeout(timerId);
        timerId = setTimeout(function () {
          btn.textContent = originalText;
          btn.classList.remove('copied');
        }, 2200);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(showCopied).catch(function () {
          fallbackCopy(value, showCopied);
        });
      } else {
        fallbackCopy(value, showCopied);
      }
    });
  });
})();

(function contactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const summary = document.getElementById('errorSummary');
  const status = document.getElementById('formStatus');
  const message = document.getElementById('message');
  const counter = document.getElementById('message-count');

  const rules = [
    { id: 'fullname', label: 'ชื่อ-นามสกุล', empty: 'กรุณากรอกชื่อ-นามสกุล' },
    {
      id: 'email', label: 'อีเมล', empty: 'กรุณากรอกอีเมล',
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      invalid: 'รูปแบบอีเมลไม่ถูกต้อง ตัวอย่างที่ถูกต้อง: name@example.com'
    },
    { id: 'subject', label: 'หัวข้อ', empty: 'กรุณากรอกหัวข้อ' },
    { id: 'message', label: 'ข้อความ', empty: 'กรุณากรอกข้อความ' }
  ];

  function setError(input, text) {
    const field = input.closest('.field');
    field.classList.toggle('invalid', Boolean(text));
    document.getElementById(input.id + '-error').textContent = text || '';
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
  }

  function validate(rule) {
    const input = document.getElementById(rule.id);
    const value = input.value.trim();
    let error = '';
    if (value === '') error = rule.empty;
    else if (rule.pattern && !rule.pattern.test(value)) error = rule.invalid;
    setError(input, error);
    return error;
  }

  function showSummary(errors) {
    summary.innerHTML = '';
    const title = document.createElement('p');
    title.textContent = 'กรุณาแก้ไข ' + errors.length + ' รายการก่อนส่งข้อความ';
    const list = document.createElement('ul');
    errors.forEach(function (item) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + item.id;
      link.textContent = item.label + ': ' + item.error;
      link.addEventListener('click', function (e) {
        e.preventDefault();
        document.getElementById(item.id).focus();
      });
      li.appendChild(link);
      list.appendChild(li);
    });
    summary.append(title, list);
    summary.hidden = false;
  }

  function updateCounter() {
    counter.textContent = message.value.length + ' / ' + message.maxLength + ' ตัวอักษร';
  }

  rules.forEach(function (rule) {
    const input = document.getElementById(rule.id);
    input.addEventListener('blur', function () {
      if (input.value !== '' || input.closest('.field').classList.contains('invalid')) validate(rule);
    });
    input.addEventListener('input', function () {
      status.hidden = true;
      if (input.closest('.field').classList.contains('invalid')) validate(rule);
    });
  });

  message.addEventListener('input', updateCounter);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    status.hidden = true;

    const errors = [];
    rules.forEach(function (rule) {
      const error = validate(rule);
      if (error) errors.push({ id: rule.id, label: rule.label, error: error });
    });

    if (errors.length > 0) {
      showSummary(errors);
      summary.focus();
      return;
    }

    summary.hidden = true;
    form.reset();
    updateCounter();
    status.hidden = false;
    status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
})();
