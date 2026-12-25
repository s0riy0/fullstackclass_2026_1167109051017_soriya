(() => {
  'use strict';

  // ---- Constants ----
  const STORAGE_KEYS = {
    products: 'campkit_products_v1',
    cart: 'campkit_cart_v1',
    orders: 'campkit_orders_v1',
    prefs: 'campkit_prefs_v1',
  };

  const FREE_SHIPPING_THRESHOLD = 2000;
  const SHIPPING_FEE = 80;

  const COUPONS = {
    CAMP10: { type: 'percent', value: 10, label: 'ลด 10%' },
    FREESHIP: { type: 'freeship', value: 0, label: 'ส่งฟรี' },
  };

  const CATEGORIES = {
    tent: { label: 'เต็นท์ & ที่พัก', artClass: 'art-tent' },
    sleep: { label: 'ที่นอน & ถุงนอน', artClass: 'art-sleep' },
    furniture: { label: 'โต๊ะ & เก้าอี้', artClass: 'art-furniture' },
    kitchen: { label: 'ครัวสนาม', artClass: 'art-kitchen' },
    light: { label: 'ไฟ & พลังงาน', artClass: 'art-light' },
    pack: { label: 'กระเป๋า & อุปกรณ์เสริม', artClass: 'art-pack' },
  };

  const STYLES = {
    ultralight: 'Ultralight',
    carcamp: 'Car Camp',
    allround: 'อเนกประสงค์',
  };

  // ภาพประกอบ SVG ประจำหมวดหมู่ (ไม่ต้องพึ่งรูปภายนอก)
  const CATEGORY_ART = {
    tent: `
      <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
        <ellipse cx="90" cy="100" rx="68" ry="9" fill="#2D4A3E" fill-opacity="0.14"/>
        <path d="M26 98L82 26L146 98H26Z" fill="#2D4A3E"/>
        <path d="M82 26L146 98H106L82 26Z" fill="#C8643B"/>
        <path d="M82 52L99 98H65L82 52Z" fill="#EDE6D6"/>
        <path d="M82 52L82 98" stroke="#2D4A3E" stroke-width="2"/>
        <path d="M16 98L48 64L62 98" stroke="#2D4A3E" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.5"/>
        <circle cx="144" cy="28" r="10" fill="#E39D4A" fill-opacity="0.85"/>
        <path d="M20 44Q40 38 60 44" stroke="#5B7A68" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </svg>`,
    sleep: `
      <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
        <ellipse cx="90" cy="101" rx="64" ry="8" fill="#5C4D3B" fill-opacity="0.16"/>
        <rect x="30" y="54" width="120" height="40" rx="20" fill="#2D4A3E"/>
        <rect x="30" y="54" width="44" height="40" rx="20" fill="#C8643B"/>
        <path d="M74 58H134" stroke="#EDE6D6" stroke-width="2" stroke-dasharray="5 4"/>
        <path d="M74 74H142" stroke="#5B7A68" stroke-width="2" opacity="0.7"/>
        <path d="M74 88H132" stroke="#EDE6D6" stroke-width="1.5" opacity="0.5"/>
        <rect x="24" y="42" width="38" height="20" rx="9" fill="#EDE6D6" stroke="#2D4A3E" stroke-width="2"/>
        <circle cx="142" cy="28" r="8" fill="#D5B88C"/>
        <path d="M142 20A8 8 0 0 0 148 33A6 6 0 0 1 142 20Z" fill="#EFE8DC"/>
      </svg>`,
    furniture: `
      <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
        <ellipse cx="90" cy="102" rx="58" ry="8" fill="#5C4D3B" fill-opacity="0.15"/>
        <path d="M54 98L82 48M126 98L98 48M60 98L120 62M120 98L60 62" stroke="#5A4636" stroke-width="4" stroke-linecap="round"/>
        <path d="M46 42C66 64 114 64 134 42L122 26C106 42 74 42 58 26L46 42Z" fill="#C8643B"/>
        <path d="M54 50C70 65 110 65 126 50" stroke="#EDE6D6" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="44" y="64" width="18" height="6" rx="3" fill="#2D4A3E"/>
        <rect x="118" y="64" width="18" height="6" rx="3" fill="#2D4A3E"/>
      </svg>`,
    kitchen: `
      <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
        <ellipse cx="90" cy="102" rx="56" ry="8" fill="#5C4D3B" fill-opacity="0.15"/>
        <path d="M54 96L74 82M126 96L106 82M90 98V82" stroke="#2D4A3E" stroke-width="4" stroke-linecap="round"/>
        <rect x="64" y="74" width="52" height="10" rx="5" fill="#465A50"/>
        <path d="M78 72C78 60 84 56 90 50C96 56 102 60 102 72H78Z" fill="#C8643B"/>
        <path d="M84 72C84 65 87 62 90 58C93 62 96 65 96 72H84Z" fill="#F4C16B"/>
        <rect x="58" y="34" width="64" height="30" rx="8" fill="#2D4A3E"/>
        <rect x="122" y="42" width="24" height="6" rx="3" fill="#5A4636"/>
        <path d="M74 26C74 20 79 18 79 12M92 26C92 20 97 18 97 12M108 26C108 20 113 18 113 12" stroke="#8C7E6D" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      </svg>`,
    light: `
      <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
        <circle cx="90" cy="60" r="46" fill="#F4C16B" fill-opacity="0.24"/>
        <ellipse cx="90" cy="102" rx="40" ry="7" fill="#5C4D3B" fill-opacity="0.16"/>
        <path d="M74 34C74 20 106 20 106 34" stroke="#2D4A3E" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="64" y="34" width="52" height="10" rx="4" fill="#2D4A3E"/>
        <rect x="70" y="44" width="40" height="40" rx="8" fill="#FFF3D1" stroke="#C8643B" stroke-width="3"/>
        <path d="M90 52V76M80 64H100" stroke="#E09434" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="60" y="84" width="60" height="12" rx="5" fill="#2D4A3E"/>
        <rect x="82" y="88" width="16" height="4" rx="2" fill="#EDE6D6"/>
      </svg>`,
    pack: `
      <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
        <ellipse cx="90" cy="102" rx="46" ry="7" fill="#2D4A3E" fill-opacity="0.16"/>
        <path d="M74 30C74 20 106 20 106 30" stroke="#2D4A3E" stroke-width="4" stroke-linecap="round"/>
        <rect x="52" y="30" width="76" height="68" rx="18" fill="#2D4A3E"/>
        <rect x="56" y="28" width="68" height="24" rx="12" fill="#5B7A68"/>
        <rect x="64" y="60" width="52" height="26" rx="8" fill="#C8643B"/>
        <path d="M70 50V66M110 50V66" stroke="#EDE6D6" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="67" y="46" width="6" height="6" rx="2" fill="#EDE6D6"/>
        <rect x="107" y="46" width="6" height="6" rx="2" fill="#EDE6D6"/>
        <rect x="44" y="54" width="10" height="32" rx="5" fill="#465A50"/>
        <rect x="126" y="54" width="10" height="32" rx="5" fill="#465A50"/>
      </svg>`,
  };

  // สินค้าตัวอย่าง (เก็บน้ำหนักเป็นกรัม)
  const DEFAULT_PRODUCTS = [
    {
      id: 'p-101',
      name: 'เต็นท์โดม Ultralight 2 คน',
      category: 'tent',
      style: 'ultralight',
      price: 3890,
      weightG: 1450,
      stock: 5,
      active: true,
      bestseller: true,
      image: 'images/tent-dome.jpg',
      description: 'ผ้าร่มไนลอนกันน้ำ 3,000 มม. เสาอะลูมิเนียม กางไวภายใน 3 นาที',
    },
    {
      id: 'p-102',
      name: 'ทาร์ปฟลายชีทกันฝน 3×4 ม.',
      category: 'tent',
      style: 'allround',
      price: 1190,
      weightG: 780,
      stock: 11,
      active: true,
      bestseller: false,
      image: 'images/tarp.jpg',
      description: 'เคลือบกัน UV สีเขียวโอลีฟ มาพร้อมสมอบกและเชือกสะท้อนแสง',
    },
    {
      id: 'p-103',
      name: 'เต็นท์ครอบครัว Tunnel 4 คน',
      category: 'tent',
      style: 'carcamp',
      price: 6490,
      weightG: 6200,
      stock: 2,
      active: true,
      bestseller: false,
      image: 'images/tent-tunnel.jpg',
      description: 'ห้องนอนกว้าง พร้อมระเบียงหน้าเต็นท์ระบายอากาศรอบด้าน',
    },
    {
      id: 'p-104',
      name: 'ถุงนอนขนเป็ด 15°C',
      category: 'sleep',
      style: 'ultralight',
      price: 1690,
      weightG: 620,
      stock: 8,
      active: true,
      bestseller: true,
      image: 'images/sleeping-bag.jpg',
      description: 'พับเก็บขนาดเท่าขวดน้ำ นุ่มอุ่นสบาย เหมาะกับภูเขาหน้าหนาว',
    },
    {
      id: 'p-105',
      name: 'แผ่นรองนอนพองลม R-3.2',
      category: 'sleep',
      style: 'ultralight',
      price: 1290,
      weightG: 480,
      stock: 6,
      active: true,
      bestseller: false,
      image: 'images/sleeping-pad.jpg',
      description: 'กันความชื้นและลมหนาวจากพื้น วาล์วเป่าลมแบบสองชั้นไม่รั่วง่าย',
    },
    {
      id: 'p-106',
      name: 'เก้าอี้สนามพับได้ผ้าแคนวาส',
      category: 'furniture',
      style: 'carcamp',
      price: 890,
      weightG: 1850,
      stock: 9,
      active: true,
      bestseller: true,
      image: 'images/camp-chair.jpg',
      description: 'โครงไม้บีชและอะลูมิเนียม รับน้ำหนักได้ 120 กก. พับใส่ท้ายรถสะดวก',
    },
    {
      id: 'p-107',
      name: 'โต๊ะพับอะลูมิเนียม Low Table',
      category: 'furniture',
      style: 'allround',
      price: 750,
      weightG: 960,
      stock: 7,
      active: true,
      bestseller: false,
      image: 'images/camp-table.jpg',
      description: 'หน้าโต๊ะกันรอยเช็ดง่าย ถอดประกอบได้ใน 1 นาที มาพร้อมถุงผ้า',
    },
    {
      id: 'p-108',
      name: 'หัวเตาแก๊สแมงมุมพกพา',
      category: 'kitchen',
      style: 'ultralight',
      price: 590,
      weightG: 195,
      stock: 14,
      active: true,
      bestseller: true,
      image: 'images/camp-stove.jpg',
      description: 'ไฟแรงสม่ำเสมอ มีปุ่มจุดไฟในตัว พับเก็บขนาดฝ่ามือ',
    },
    {
      id: 'p-109',
      name: 'ชุดหม้อสนามอะลูมิเนียม 2 ใบ',
      category: 'kitchen',
      style: 'allround',
      price: 690,
      weightG: 420,
      stock: 10,
      active: true,
      bestseller: false,
      image: 'images/cookset.jpg',
      description: 'เคลือบกันติด ด้ามจับหุ้มซิลิโคนกันร้อน ซ้อนเก็บประหยัดพื้นที่',
    },
    {
      id: 'p-110',
      name: 'ตะเกียง LED วอร์มไลท์ ชาร์จ USB-C',
      category: 'light',
      style: 'allround',
      price: 540,
      weightG: 260,
      stock: 3,
      active: true,
      bestseller: true,
      image: 'images/lantern.jpg',
      description: 'ปรับความสว่างได้ 3 ระดับ กันละอองน้ำ IPX4 เปิดต่อเนื่องสูงสุด 18 ชม.',
    },
    {
      id: 'p-111',
      name: 'พาวเวอร์แบงก์โซลาร์ 20,000 mAh',
      category: 'light',
      style: 'carcamp',
      price: 1390,
      weightG: 495,
      stock: 0,
      active: true,
      bestseller: false,
      image: 'images/powerbank.jpg',
      description: 'ตัวเครื่องกันกระแทก ชาร์จพร้อมกันได้ 2 เครื่อง มีไฟฉายฉุกเฉิน',
    },
    {
      id: 'p-112',
      name: 'เป้เดินป่า 40L โครงระบายอากาศ',
      category: 'pack',
      style: 'ultralight',
      price: 2290,
      weightG: 1120,
      stock: 4,
      active: true,
      bestseller: false,
      image: 'images/backpack.jpg',
      description: 'สายสะพายรับสรีระ ลดแรงกดไหล่ มาพร้อมผ้าคลุมกันฝนซ่อนด้านล่าง',
    },
  ];

  // ---- State ----
  const state = {
    products: loadJson(STORAGE_KEYS.products, null) || structuredClone(DEFAULT_PRODUCTS),
    cart: loadJson(STORAGE_KEYS.cart, {}), // { [productId]: qty }
    orders: loadJson(STORAGE_KEYS.orders, []),
    prefs: loadJson(STORAGE_KEYS.prefs, { packGoalG: 10000 }),
    filters: {
      query: '',
      category: '',
      style: '',
      sort: 'featured',
      inStockOnly: false,
      bestsellerOnly: false,
    },
    appliedCoupon: '',
    manageMode: false,
    currentReceiptId: null,
  };

  // ล้าง cart key ที่ไม่มีสินค้าอยู่แล้ว + เติมรูปสินค้าให้ข้อมูลเก่าใน localStorage
  backfillDefaultImages();
  pruneInvalidCartItems();

  // ---- Helpers ----
  const $ = (id) => document.getElementById(id);

  function sanitizeImageUrl(url) {
    const val = String(url || '').trim();
    if (!val) return '';
    if (
      val.startsWith('images/') ||
      val.startsWith('./images/') ||
      val.startsWith('https://') ||
      val.startsWith('http://') ||
      val.startsWith('data:image/')
    ) {
      return val;
    }
    return '';
  }

  function backfillDefaultImages() {
    const imageById = new Map(DEFAULT_PRODUCTS.map((p) => [p.id, p.image]));
    let changed = false;
    for (const p of state.products) {
      if (p.image === undefined && imageById.has(p.id)) {
        p.image = imageById.get(p.id);
        changed = true;
      }
    }
    if (changed) saveJson(STORAGE_KEYS.products, state.products);
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // เงียบไว้หากพื้นที่จัดเก็บเต็ม
    }
  }

  function persistAll() {
    saveJson(STORAGE_KEYS.products, state.products);
    saveJson(STORAGE_KEYS.cart, state.cart);
    saveJson(STORAGE_KEYS.orders, state.orders);
    saveJson(STORAGE_KEYS.prefs, state.prefs);
  }

  function escapeHtml(text) {
    return String(text ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  function formatBaht(amount) {
    const num = Number(amount) || 0;
    const hasDecimal = Math.abs(num - Math.round(num)) > 0.001;
    return '฿' + num.toLocaleString('th-TH', {
      minimumFractionDigits: hasDecimal ? 2 : 0,
      maximumFractionDigits: 2,
    });
  }

  function formatWeight(grams, compact = false) {
    const g = Math.max(0, Math.round(Number(grams) || 0));
    if (g >= 1000) {
      const kg = (g / 1000).toFixed(g % 1000 === 0 ? 1 : 2).replace(/\.?0+$/, '');
      return compact ? `${kg} กก.` : `${kg} กก.`;
    }
    return compact ? `${g} ก.` : `${g.toLocaleString('th-TH')} กรัม`;
  }

  function generateId(prefix = 'p') {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function findProduct(id) {
    return state.products.find((p) => p.id === id) || null;
  }

  function isBuyable(product) {
    return Boolean(product && product.active && product.stock > 0);
  }

  function pruneInvalidCartItems() {
    let changed = false;
    for (const [id, qty] of Object.entries(state.cart)) {
      const p = findProduct(id);
      if (!isBuyable(p) || qty <= 0) {
        delete state.cart[id];
        changed = true;
      } else if (qty > p.stock) {
        state.cart[id] = p.stock;
        changed = true;
      }
    }
    if (changed) saveJson(STORAGE_KEYS.cart, state.cart);
  }

  function showToast(message, isError = false) {
    const el = document.createElement('div');
    el.className = `toast${isError ? ' is-error' : ''}`;
    el.textContent = message;
    $('toastStack').appendChild(el);
    window.setTimeout(() => el.remove(), 2600);
  }

  // ---- Cart Calculations ----
  function getCartMetrics(deliveryMethod = 'shipping') {
    const items = [];
    let totalQty = 0;
    let subtotal = 0;
    let totalWeightG = 0;

    for (const [id, qty] of Object.entries(state.cart)) {
      const p = findProduct(id);
      if (!p || qty <= 0) continue;
      const lineTotal = p.price * qty;
      const lineWeightG = p.weightG * qty;
      items.push({ product: p, qty, lineTotal, lineWeightG });
      totalQty += qty;
      subtotal += lineTotal;
      totalWeightG += lineWeightG;
    }

    const coupon = state.appliedCoupon ? COUPONS[state.appliedCoupon] : null;
    let discount = 0;
    if (coupon && coupon.type === 'percent') {
      discount = Math.round(subtotal * (coupon.value / 100) * 100) / 100;
    }

    const qualifiesFreeShip =
      deliveryMethod === 'pickup' ||
      subtotal === 0 ||
      subtotal >= FREE_SHIPPING_THRESHOLD ||
      Boolean(coupon && coupon.type === 'freeship');

    const shipping = qualifiesFreeShip ? 0 : SHIPPING_FEE;
    const grandTotal = Math.max(0, subtotal - discount + shipping);

    return {
      items,
      totalQty,
      subtotal,
      discount,
      shipping,
      grandTotal,
      totalWeightG,
      coupon,
      remainingForFreeShip: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    };
  }

  // ---- Rendering ----
  function fillCategorySelect() {
    const select = $('productCategory');
    select.innerHTML = '';
    for (const [value, info] of Object.entries(CATEGORIES)) {
      select.add(new Option(info.label, value));
    }
  }

  function renderHeroStats() {
    const available = state.products.filter((p) => isBuyable(p)).length;
    const ultralight = state.products.filter((p) => p.style === 'ultralight' || p.weightG <= 500).length;
    $('statAvailable').textContent = available;
    $('statUltralight').textContent = ultralight;

    const orderBadge = $('orderCountBadge');
    orderBadge.textContent = state.orders.length;
    orderBadge.classList.toggle('hidden', state.orders.length === 0);
  }

  function renderCategoryChips() {
    const counts = { '': state.products.length };
    for (const key of Object.keys(CATEGORIES)) counts[key] = 0;
    for (const p of state.products) {
      if (counts[p.category] !== undefined) counts[p.category] += 1;
    }

    const entries = [['', 'ทั้งหมด'], ...Object.entries(CATEGORIES).map(([k, v]) => [k, v.label])];
    $('categoryChips').innerHTML = entries
      .map(([key, label]) => {
        const active = state.filters.category === key ? ' is-active' : '';
        return `<button type="button" class="cat-chip${active}" data-category="${key}" role="tab" aria-selected="${state.filters.category === key}">
          <span>${escapeHtml(label)}</span>
          <span class="cat-chip-num">${counts[key] ?? 0}</span>
        </button>`;
      })
      .join('');
  }

  function renderPresetChips() {
    document.querySelectorAll('.preset-chip').forEach((btn) => {
      const preset = btn.dataset.preset;
      const isActive =
        (preset === 'ultralight' && state.filters.style === 'ultralight') ||
        (preset === 'carcamp' && state.filters.style === 'carcamp') ||
        (preset === 'bestseller' && state.filters.bestsellerOnly);
      btn.classList.toggle('is-active', isActive);
    });
  }

  function getFilteredProducts() {
    const q = state.filters.query.trim().toLowerCase();
    const list = state.products.filter((p) => {
      if (state.filters.category && p.category !== state.filters.category) return false;
      if (state.filters.style && p.style !== state.filters.style) return false;
      if (state.filters.inStockOnly && !isBuyable(p)) return false;
      if (state.filters.bestsellerOnly && !p.bestseller) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${CATEGORIES[p.category]?.label ?? ''} ${STYLES[p.style] ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (state.filters.sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'weight-asc':
        sorted.sort((a, b) => a.weightG - b.weightG);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'th'));
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => {
          const scoreA = (isBuyable(a) ? 2 : 0) + (a.bestseller ? 1 : 0);
          const scoreB = (isBuyable(b) ? 2 : 0) + (b.bestseller ? 1 : 0);
          return scoreB - scoreA || a.price - b.price;
        });
        break;
    }
    return sorted;
  }

  function renderProducts() {
    const filtered = getFilteredProducts();
    const hasFilters = Boolean(
      state.filters.query ||
      state.filters.category ||
      state.filters.style ||
      state.filters.inStockOnly ||
      state.filters.bestsellerOnly
    );

    $('resultSummary').textContent = `แสดง ${filtered.length} จาก ${state.products.length} รายการ${state.filters.bestsellerOnly ? ' · เฉพาะสินค้าขายดี' : ''}`;
    $('clearFiltersBtn').classList.toggle('hidden', !hasFilters);

    if (filtered.length === 0) {
      $('productGrid').innerHTML = `
        <div class="empty-state">
          <div style="font-size:2rem" aria-hidden="true">⛺</div>
          <h3>ไม่พบอุปกรณ์ที่ตรงกับเงื่อนไข</h3>
          <p>ลองเปลี่ยนคำค้นหา ล้างตัวกรอง หรือเพิ่มสินค้าใหม่เข้าร้าน</p>
        </div>`;
      return;
    }

    $('productGrid').innerHTML = filtered
      .map((p) => {
        const cat = CATEGORIES[p.category] || { label: 'อื่นๆ', artClass: 'art-pack' };
        const art = CATEGORY_ART[p.category] || CATEGORY_ART.pack;
        const inCart = state.cart[p.id] || 0;
        const available = isBuyable(p);
        const stockFull = available && inCart >= p.stock;

        const leftBadges = [];
        if (p.bestseller) leftBadges.push('<span class="badge badge-hot">ขายดี</span>');
        if (p.weightG <= 500) leftBadges.push('<span class="badge badge-light">เบาพิเศษ</span>');

        let rightBadge = '';
        if (!p.active) rightBadge = '<span class="badge badge-off">ปิดการขาย</span>';
        else if (p.stock === 0) rightBadge = '<span class="badge badge-off">สินค้าหมด</span>';
        else if (p.stock <= 3) rightBadge = `<span class="badge badge-warn">เหลือ ${p.stock}</span>`;

        const stockClass = !p.active || p.stock === 0 ? 'stock-out' : p.stock <= 3 ? 'stock-low' : 'stock-ok';
        const stockLabel = !p.active ? 'พักจำหน่าย' : p.stock === 0 ? 'หมดสต็อก' : `เหลือ ${p.stock} ชิ้น`;

        let btnLabel = 'เพิ่มลงตะกร้า';
        if (!p.active) btnLabel = 'ไม่พร้อมขาย';
        else if (p.stock === 0) btnLabel = 'สินค้าหมด';
        else if (stockFull) btnLabel = `ครบสต็อก (${inCart})`;
        else if (inCart > 0) btnLabel = `เพิ่มอีก (${inCart})`;

        const manageHtml = state.manageMode
          ? `<div class="manage-actions">
              <button type="button" class="btn btn-sm btn-ghost" data-action="edit" data-id="${p.id}">แก้ไข</button>
              <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-active" data-id="${p.id}">${p.active ? 'ปิดขาย' : 'เปิดขาย'}</button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-action="delete" data-id="${p.id}" aria-label="ลบ ${escapeHtml(p.name)}">ลบ</button>
            </div>`
          : '';

        const safeImg = sanitizeImageUrl(p.image);
        const mediaHtml = safeImg
          ? `<img class="product-photo" src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" loading="lazy" data-fallback-cat="${escapeHtml(p.category)}">`
          : art;

        return `
          <article class="product-card${available ? '' : ' is-unavailable'}">
            <div class="product-art ${cat.artClass}">
              <div class="card-badges">
                <div class="badge-group">${leftBadges.join('')}</div>
                <div>${rightBadge}</div>
              </div>
              ${mediaHtml}
            </div>
            <div class="product-body">
              <div class="product-meta-top">
                <span>${escapeHtml(cat.label)}</span>
                <span class="style-pill">${escapeHtml(STYLES[p.style] || p.style)}</span>
              </div>
              <h3 class="product-title">${escapeHtml(p.name)}</h3>
              <p class="product-desc">${escapeHtml(p.description || 'อุปกรณ์แคมป์ปิ้งคุณภาพ พร้อมใช้งานภาคสนาม')}</p>

              <div class="spec-row">
                <span class="spec-item">น้ำหนัก <strong class="mono">${formatWeight(p.weightG, true)}</strong></span>
                <span class="spec-item"><strong class="${stockClass}">${stockLabel}</strong></span>
              </div>

              <div class="product-footer">
                <span class="product-price">${formatBaht(p.price)}</span>
                <button
                  type="button"
                  class="btn btn-sm ${available && !stockFull ? 'btn-primary' : 'btn-ghost'}"
                  data-action="add"
                  data-id="${p.id}"
                  ${!available || stockFull ? 'disabled' : ''}>
                  ${btnLabel}
                </button>
              </div>
              ${manageHtml}
            </div>
          </article>`;
      })
      .join('');
  }

  function renderCart() {
    const metrics = getCartMetrics();
    const goalG = Number(state.prefs.packGoalG) || 10000;

    $('cartItemCount').textContent = metrics.totalQty;
    $('clearCartBtn').classList.toggle('hidden', metrics.totalQty === 0);
    $('checkoutBtn').disabled = metrics.totalQty === 0;

    // Mobile FAB
    $('fabCount').textContent = metrics.totalQty;
    $('fabWeight').textContent = formatWeight(metrics.totalWeightG, true);
    $('fabTotal').textContent = formatBaht(metrics.grandTotal);

    // Weight meter
    const pct = Math.min(100, Math.round((metrics.totalWeightG / goalG) * 100));
    $('cartWeightText').textContent = formatWeight(metrics.totalWeightG);
    $('packGoalSelect').value = String(goalG);
    const bar = $('weightProgressBar');
    bar.style.width = `${pct}%`;
    bar.classList.toggle('is-warn', metrics.totalWeightG > goalG * 0.75 && metrics.totalWeightG <= goalG);
    bar.classList.toggle('is-heavy', metrics.totalWeightG > goalG);
    $('weightProgressTrack').setAttribute('aria-valuenow', String(pct));

    let hint = 'ยังไม่เลือกของ';
    if (metrics.totalQty > 0) {
      if (metrics.totalWeightG <= goalG * 0.6) hint = 'กำลังดี แบกสบาย';
      else if (metrics.totalWeightG <= goalG) hint = 'ใกล้ถึงเป้าแล้ว';
      else hint = 'เกินเป้า! แนะนำแชร์ของหรือไปรถ';
    }
    $('weightHint').textContent = hint;

    // Free shipping bar
    const shipPct = Math.min(100, Math.round((metrics.subtotal / FREE_SHIPPING_THRESHOLD) * 100));
    $('shippingProgressBar').style.width = `${metrics.shipping === 0 && metrics.totalQty > 0 ? 100 : shipPct}%`;
    const shipText = $('shippingProgressText');
    if (metrics.totalQty === 0) {
      shipText.textContent = `ส่งฟรีเมื่อซื้อครบ ${formatBaht(FREE_SHIPPING_THRESHOLD)} (ปกติ ฿${SHIPPING_FEE})`;
      shipText.classList.remove('is-free');
    } else if (metrics.shipping === 0) {
      shipText.textContent = metrics.coupon?.type === 'freeship'
        ? 'ใช้โค้ด FREESHIP แล้ว — ส่งฟรี!'
        : 'ยินดีด้วย! คุณได้รับสิทธิ์จัดส่งฟรีแล้ว';
      shipText.classList.add('is-free');
    } else {
      shipText.textContent = `เพิ่มอีก ${formatBaht(metrics.remainingForFreeShip)} เพื่อรับสิทธิ์ส่งฟรี`;
      shipText.classList.remove('is-free');
    }

    // Cart items
    if (metrics.items.length === 0) {
      $('cartList').innerHTML = '<li class="cart-empty">ยังไม่มีอุปกรณ์ในตะกร้า<br>กด “เพิ่มลงตะกร้า” เพื่อเริ่มจัดชุด</li>';
    } else {
      $('cartList').innerHTML = metrics.items
        .map(({ product: p, qty, lineTotal, lineWeightG }) => {
          const safeImg = sanitizeImageUrl(p.image);
          const thumbHtml = safeImg
            ? `<img class="cart-thumb" src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" loading="lazy" data-thumb-fallback="1">`
            : '<span class="cart-thumb cart-thumb-fallback" aria-hidden="true">⛺</span>';
          return `
          <li class="cart-item">
            <div class="cart-item-top">
              <div class="cart-item-main">
                ${thumbHtml}
                <div>
                  <div class="cart-item-name">${escapeHtml(p.name)}</div>
                  <div class="cart-item-sub">${formatBaht(p.price)} · ${formatWeight(p.weightG, true)}/ชิ้น</div>
                </div>
              </div>
              <button type="button" class="cart-remove" data-action="remove" data-id="${p.id}" aria-label="ลบ ${escapeHtml(p.name)}">✕</button>
            </div>
            <div class="cart-item-bottom">
              <div class="qty-control">
                <button type="button" class="qty-btn" data-action="dec" data-id="${p.id}" aria-label="ลดจำนวน">−</button>
                <span class="qty-val">${qty}</span>
                <button type="button" class="qty-btn" data-action="inc" data-id="${p.id}" aria-label="เพิ่มจำนวน" ${qty >= p.stock ? 'disabled' : ''}>+</button>
              </div>
              <div class="cart-line-right">
                <span class="cart-line-total">${formatBaht(lineTotal)}</span>
                <span class="cart-line-weight">${formatWeight(lineWeightG, true)}</span>
              </div>
            </div>
          </li>`;
        })
        .join('');
    }

    // Totals
    $('cartSubtotal').textContent = formatBaht(metrics.subtotal);
    $('discountRow').classList.toggle('hidden', !metrics.coupon);
    if (metrics.coupon) {
      $('appliedCouponCode').textContent = `${state.appliedCoupon} · ${metrics.coupon.label}`;
      $('cartDiscount').textContent = metrics.discount > 0 ? `-${formatBaht(metrics.discount)}` : 'ฟรีค่าส่ง';
    }
    $('cartShipping').textContent = metrics.totalQty === 0 ? '฿0' : metrics.shipping === 0 ? 'ฟรี' : formatBaht(metrics.shipping);
    $('cartTotal').textContent = formatBaht(metrics.grandTotal);
  }

  function renderAll() {
    renderHeroStats();
    renderCategoryChips();
    renderPresetChips();
    renderProducts();
    renderCart();
  }

  // ---- Modals & Drawer ----
  function openModal(id) {
    $(id).classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
    const anyOpen = document.querySelector('.modal:not(.hidden)');
    if (!anyOpen && !$('cartPanel').classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  }

  function toggleMobileCart(open) {
    $('cartPanel').classList.toggle('is-open', open);
    $('cartBackdrop').classList.toggle('hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function setManageMode(enabled) {
    state.manageMode = enabled;
    $('toggleManageBtn').classList.toggle('is-active', enabled);
    $('toggleManageBtn').setAttribute('aria-pressed', String(enabled));
    $('manageBanner').classList.toggle('hidden', !enabled);
    renderProducts();
  }

  // ---- Product CRUD ----
  function openAddProductModal() {
    $('productModalTitle').textContent = 'เพิ่มสินค้าใหม่';
    $('saveProductBtn').textContent = 'บันทึกสินค้า';
    $('editingProductId').value = '';
    $('productForm').reset();
    $('productActive').checked = true;
    $('productBestseller').checked = false;
    $('productStock').value = '10';
    openModal('productModal');
    $('productName').focus();
  }

  function openEditProductModal(id) {
    const p = findProduct(id);
    if (!p) return;
    $('productModalTitle').textContent = 'แก้ไขข้อมูลสินค้า';
    $('saveProductBtn').textContent = 'บันทึกการแก้ไข';
    $('editingProductId').value = p.id;
    $('productName').value = p.name;
    $('productCategory').value = p.category;
    $('productStyle').value = p.style;
    $('productPrice').value = String(p.price);
    $('productWeight').value = String(p.weightG);
    $('productStock').value = String(p.stock);
    $('productActive').checked = Boolean(p.active);
    $('productBestseller').checked = Boolean(p.bestseller);
    $('productImage').value = p.image || '';
    $('productDescription').value = p.description || '';
    openModal('productModal');
    $('productName').focus();
  }

  function handleSaveProduct(event) {
    event.preventDefault();
    const editingId = $('editingProductId').value;
    const name = $('productName').value.trim();
    const price = Number($('productPrice').value);
    const weightG = Math.round(Number($('productWeight').value));
    const stock = Math.max(0, Math.round(Number($('productStock').value)));
    const rawImage = $('productImage').value.trim();
    const image = sanitizeImageUrl(rawImage);

    if (!name) return $('productName').focus();
    if (!Number.isFinite(price) || price < 0) return showToast('กรุณากรอกราคาที่ถูกต้อง', true);
    if (!Number.isFinite(weightG) || weightG < 1) return showToast('กรุณากรอกน้ำหนักอย่างน้อย 1 กรัม', true);
    if (rawImage && !image) {
      return showToast('ลิงก์รูปต้องขึ้นต้นด้วย images/ หรือ https:// หรือ http://', true);
    }

    const payload = {
      name,
      category: $('productCategory').value,
      style: $('productStyle').value,
      price,
      weightG,
      stock,
      active: $('productActive').checked,
      bestseller: $('productBestseller').checked,
      image,
      description: $('productDescription').value.trim(),
    };

    if (editingId) {
      const idx = state.products.findIndex((p) => p.id === editingId);
      if (idx !== -1) {
        state.products[idx] = { ...state.products[idx], ...payload };
        showToast(`อัปเดต “${name}” แล้ว`);
      }
    } else {
      state.products.unshift({ id: generateId('p'), ...payload });
      showToast(`เพิ่ม “${name}” เข้าร้านแล้ว`);
    }

    pruneInvalidCartItems();
    persistAll();
    renderAll();
    closeModal('productModal');
  }

  function handleDeleteProduct(id) {
    const p = findProduct(id);
    if (!p) return;
    if (!window.confirm(`ต้องการลบ “${p.name}” ออกจากร้านหรือไม่?`)) return;
    state.products = state.products.filter((x) => x.id !== id);
    delete state.cart[id];
    persistAll();
    renderAll();
    showToast(`ลบ “${p.name}” แล้ว`);
  }

  function handleToggleProductActive(id) {
    const p = findProduct(id);
    if (!p) return;
    p.active = !p.active;
    pruneInvalidCartItems();
    persistAll();
    renderAll();
    showToast(p.active ? `เปิดขาย “${p.name}” แล้ว` : `พักจำหน่าย “${p.name}” แล้ว`);
  }

  // ---- Cart Actions ----
  function addToCart(id) {
    const p = findProduct(id);
    if (!isBuyable(p)) return showToast('สินค้านี้ไม่พร้อมจำหน่ายในขณะนี้', true);
    const current = state.cart[id] || 0;
    if (current >= p.stock) return showToast(`เพิ่มได้สูงสุด ${p.stock} ชิ้นตามสต็อก`, true);
    state.cart[id] = current + 1;
    persistAll();
    renderProducts();
    renderCart();
    showToast(`เพิ่ม “${p.name}” ลงตะกร้าแล้ว`);
  }

  function updateCartQty(id, delta) {
    const p = findProduct(id);
    if (!p) return;
    const next = (state.cart[id] || 0) + delta;
    if (next <= 0) {
      delete state.cart[id];
    } else if (next > p.stock) {
      showToast(`สินค้าเหลือเพียง ${p.stock} ชิ้น`, true);
      return;
    } else {
      state.cart[id] = next;
    }
    persistAll();
    renderProducts();
    renderCart();
  }

  function removeFromCart(id) {
    delete state.cart[id];
    persistAll();
    renderProducts();
    renderCart();
  }

  function clearCart() {
    if (Object.keys(state.cart).length === 0) return;
    state.cart = {};
    state.appliedCoupon = '';
    $('couponStatus').classList.add('hidden');
    persistAll();
    renderProducts();
    renderCart();
    showToast('ล้างตะกร้าเรียบร้อย');
  }

  // ---- Checkout & Receipts ----
  function updateCheckoutPreview() {
    const method = $('deliveryMethod').value;
    const m = getCartMetrics(method);
    const isPickup = method === 'pickup';

    $('addressField').classList.toggle('hidden', isPickup);
    $('customerAddress').required = !isPickup;

    $('checkoutPreview').innerHTML = `
      <span>รวม <strong>${m.totalQty} ชิ้น</strong> · น้ำหนัก <strong class="mono">${formatWeight(m.totalWeightG)}</strong></span>
      <span>ยอดชำระ <strong class="mono">${formatBaht(m.grandTotal)}</strong> (${m.shipping === 0 ? 'ส่งฟรี' : `รวมค่าส่ง ${formatBaht(m.shipping)}`})</span>`;
  }

  function openCheckoutModal() {
    const m = getCartMetrics();
    if (m.totalQty === 0) return;
    toggleMobileCart(false);
    updateCheckoutPreview();
    openModal('checkoutModal');
    $('customerName').focus();
  }

  function createOrderNumber() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const seq = String(state.orders.length + 1).padStart(3, '0');
    return `CK-${y}${m}${d}-${seq}`;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    const deliveryMethod = $('deliveryMethod').value;
    const metrics = getCartMetrics(deliveryMethod);
    if (metrics.totalQty === 0) return closeModal('checkoutModal');

    const customerName = $('customerName').value.trim();
    const customerPhone = $('customerPhone').value.trim();
    const customerAddress = deliveryMethod === 'pickup' ? 'รับที่หน้าร้าน CampKit' : $('customerAddress').value.trim();

    if (!customerName || !customerPhone) return showToast('กรุณากรอกชื่อและเบอร์โทรผู้สั่งซื้อ', true);
    if (deliveryMethod !== 'pickup' && !customerAddress) return showToast('กรุณากรอกที่อยู่จัดส่ง', true);

    // ตัดสต็อกจริง
    for (const { product, qty } of metrics.items) {
      const target = findProduct(product.id);
      if (target) target.stock = Math.max(0, target.stock - qty);
    }

    const order = {
      id: createOrderNumber(),
      createdAt: new Date().toISOString(),
      customerName,
      customerPhone,
      deliveryMethod,
      customerAddress,
      tripDate: $('tripDate').value || '',
      note: $('orderNote').value.trim(),
      couponCode: state.appliedCoupon || '',
      items: metrics.items.map(({ product, qty, lineTotal, lineWeightG }) => ({
        id: product.id,
        name: product.name,
        price: product.price,
        weightG: product.weightG,
        qty,
        lineTotal,
        lineWeightG,
      })),
      totalQty: metrics.totalQty,
      totalWeightG: metrics.totalWeightG,
      subtotal: metrics.subtotal,
      discount: metrics.discount,
      shipping: metrics.shipping,
      grandTotal: metrics.grandTotal,
    };

    state.orders.unshift(order);
    state.cart = {};
    state.appliedCoupon = '';
    $('couponInput').value = '';
    $('couponStatus').classList.add('hidden');
    $('checkoutForm').reset();
    persistAll();
    renderAll();

    closeModal('checkoutModal');
    showReceipt(order);
    showToast(`สั่งซื้อสำเร็จ · ${order.id}`);
  }

  function showReceipt(order) {
    state.currentReceiptId = order.id;
    const dateText = new Date(order.createdAt).toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const rows = order.items
      .map(
        (it) => `
          <tr>
            <td>
              <strong>${escapeHtml(it.name)}</strong><br>
              <small style="color:#5c6660">${it.qty} × ${formatBaht(it.price)} (${formatWeight(it.lineWeightG, true)})</small>
            </td>
            <td class="mono">${formatBaht(it.lineTotal)}</td>
          </tr>`
      )
      .join('');

    $('receiptContent').innerHTML = `
      <div class="receipt-brand">
        <img src="images/logo.jpg" alt="โลโก้ CampKit" class="receipt-logo" width="52" height="52">
        <h3>CampKit</h3>
        <div>ร้านอุปกรณ์แคมป์ปิ้ง &amp; เดินป่า</div>
        <span class="receipt-badge-ok">บันทึกคำสั่งซื้อเรียบร้อย</span>
      </div>

      <div class="receipt-meta">
        <div>เลขที่: <strong class="mono">${escapeHtml(order.id)}</strong></div>
        <div>วันที่: <strong>${escapeHtml(dateText)}</strong></div>
        <div>ผู้สั่ง: <strong>${escapeHtml(order.customerName)}</strong></div>
        <div>โทร: <strong>${escapeHtml(order.customerPhone)}</strong></div>
        <div style="grid-column:1/-1">วิธีรับสินค้า: <strong>${order.deliveryMethod === 'pickup' ? 'รับที่หน้าร้าน CampKit' : 'จัดส่งพัสดุ'}</strong></div>
        <div style="grid-column:1/-1">ที่อยู่: <strong>${escapeHtml(order.customerAddress)}</strong></div>
        ${order.tripDate ? `<div>วันออกทริป: <strong>${escapeHtml(order.tripDate)}</strong></div>` : ''}
        <div>น้ำหนักรวม: <strong class="mono">${formatWeight(order.totalWeightG)}</strong></div>
        ${order.note ? `<div style="grid-column:1/-1">หมายเหตุ: <strong>${escapeHtml(order.note)}</strong></div>` : ''}
      </div>

      <table class="receipt-table">
        <thead>
          <tr><th>รายการสินค้า</th><th>รวม</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="receipt-totals">
        <div><span>ยอดรวมสินค้า (${order.totalQty} ชิ้น)</span><span class="mono">${formatBaht(order.subtotal)}</span></div>
        ${order.discount > 0 ? `<div style="color:#2d7a56"><span>ส่วนลด (${escapeHtml(order.couponCode)})</span><span class="mono">-${formatBaht(order.discount)}</span></div>` : ''}
        <div><span>ค่าจัดส่ง</span><span class="mono">${order.shipping === 0 ? 'ฟรี' : formatBaht(order.shipping)}</span></div>
        <div class="receipt-grand"><span>ยอดสุทธิ</span><span class="mono">${formatBaht(order.grandTotal)}</span></div>
      </div>

      <p class="receipt-foot">ขอบคุณที่เลือกจัดชุดออกทริปกับ CampKit · ขอให้เดินทางปลอดภัยครับ ⛺</p>`;

    openModal('receiptModal');
  }

  function openOrdersModal() {
    $('clearOrdersBtn').classList.toggle('hidden', state.orders.length === 0);
    if (state.orders.length === 0) {
      $('ordersList').innerHTML = `
        <div class="empty-state" style="padding:2rem 1rem">
          <div style="font-size:1.7rem" aria-hidden="true">🧾</div>
          <h3>ยังไม่มีประวัติคำสั่งซื้อ</h3>
          <p>เมื่อสั่งซื้อสินค้า ใบเสร็จจะถูกบันทึกไว้ที่นี่เพื่อเปิดดูย้อนหลังได้</p>
        </div>`;
    } else {
      $('ordersList').innerHTML = state.orders
        .map((o) => {
          const dt = new Date(o.createdAt).toLocaleString('th-TH', {
            dateStyle: 'medium',
            timeStyle: 'short',
          });
          return `
            <div class="order-card">
              <div class="order-card-info">
                <h4>${escapeHtml(o.id)}</h4>
                <p>${escapeHtml(o.customerName)} · ${escapeHtml(dt)} · ${o.totalQty} ชิ้น (${formatWeight(o.totalWeightG, true)})</p>
              </div>
              <div class="order-card-right">
                <div class="order-card-total">
                  <strong>${formatBaht(o.grandTotal)}</strong>
                  <small>${o.deliveryMethod === 'pickup' ? 'รับหน้าร้าน' : 'จัดส่งพัสดุ'}</small>
                </div>
                <button type="button" class="btn btn-sm btn-outline-dark" data-action="view-receipt" data-id="${escapeHtml(o.id)}">ดูใบเสร็จ</button>
              </div>
            </div>`;
        })
        .join('');
    }
    openModal('ordersModal');
  }

  // ---- Event Wiring ----
  function bindEvents() {
    // Topbar
    $('openAddModalBtn').addEventListener('click', openAddProductModal);
    $('toggleManageBtn').addEventListener('click', () => setManageMode(!state.manageMode));
    $('closeManageBtn').addEventListener('click', () => setManageMode(false));
    $('openOrdersBtn').addEventListener('click', openOrdersModal);

    $('resetSampleBtn').addEventListener('click', () => {
      if (!window.confirm('รีเซ็ตรายการสินค้ากลับเป็นค่าเริ่มต้นหรือไม่? (ประวัติสั่งซื้อจะยังคงอยู่)')) return;
      state.products = structuredClone(DEFAULT_PRODUCTS);
      pruneInvalidCartItems();
      persistAll();
      renderAll();
      showToast('รีเซ็ตสินค้าตัวอย่างเรียบร้อย');
    });

    // Filters
    $('searchInput').addEventListener('input', (e) => {
      state.filters.query = e.target.value;
      renderProducts();
    });

    $('styleFilter').addEventListener('change', (e) => {
      state.filters.style = e.target.value;
      renderPresetChips();
      renderProducts();
    });

    $('sortSelect').addEventListener('change', (e) => {
      state.filters.sort = e.target.value;
      renderProducts();
    });

    $('inStockOnly').addEventListener('change', (e) => {
      state.filters.inStockOnly = e.target.checked;
      renderProducts();
    });

    $('categoryChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-category]');
      if (!chip) return;
      state.filters.category = chip.dataset.category;
      renderCategoryChips();
      renderProducts();
    });

    document.querySelectorAll('.preset-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.preset;
        if (preset === 'ultralight' || preset === 'carcamp') {
          state.filters.style = state.filters.style === preset ? '' : preset;
          state.filters.bestsellerOnly = false;
          $('styleFilter').value = state.filters.style;
        } else if (preset === 'bestseller') {
          state.filters.bestsellerOnly = !state.filters.bestsellerOnly;
          state.filters.style = '';
          $('styleFilter').value = '';
        }
        renderPresetChips();
        renderProducts();
        document.querySelector('.toolbar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    $('clearFiltersBtn').addEventListener('click', () => {
      state.filters = {
        query: '',
        category: '',
        style: '',
        sort: 'featured',
        inStockOnly: false,
        bestsellerOnly: false,
      };
      $('searchInput').value = '';
      $('styleFilter').value = '';
      $('sortSelect').value = 'featured';
      $('inStockOnly').checked = false;
      renderAll();
    });

    // Product Grid delegation
    $('productGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'add') addToCart(id);
      else if (action === 'edit') openEditProductModal(id);
      else if (action === 'toggle-active') handleToggleProductActive(id);
      else if (action === 'delete') handleDeleteProduct(id);
    });

    // Cart delegation
    $('cartList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'inc') updateCartQty(id, 1);
      else if (action === 'dec') updateCartQty(id, -1);
      else if (action === 'remove') removeFromCart(id);
    });

    $('clearCartBtn').addEventListener('click', clearCart);
    $('packGoalSelect').addEventListener('change', (e) => {
      state.prefs.packGoalG = Number(e.target.value) || 10000;
      persistAll();
      renderCart();
    });

    // Coupon
    $('couponForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = $('couponInput').value.trim().toUpperCase();
      const status = $('couponStatus');
      status.classList.remove('hidden', 'is-ok', 'is-err');

      if (!code) {
        status.textContent = 'กรุณากรอกโค้ดส่วนลด';
        status.classList.add('is-err');
        return;
      }

      if (COUPONS[code]) {
        state.appliedCoupon = code;
        status.textContent = `ใช้โค้ด ${code} สำเร็จ (${COUPONS[code].label})`;
        status.classList.add('is-ok');
        renderCart();
      } else {
        status.textContent = 'ไม่พบโค้ดนี้ ลองใช้ CAMP10 หรือ FREESHIP';
        status.classList.add('is-err');
      }
    });

    $('removeCouponBtn').addEventListener('click', () => {
      state.appliedCoupon = '';
      $('couponInput').value = '';
      $('couponStatus').classList.add('hidden');
      renderCart();
    });

    // Mobile drawer
    $('mobileCartFab').addEventListener('click', () => toggleMobileCart(true));
    $('closeCartBtn').addEventListener('click', () => toggleMobileCart(false));
    $('cartBackdrop').addEventListener('click', () => toggleMobileCart(false));

    // Product Modal
    $('productForm').addEventListener('submit', handleSaveProduct);

    // Checkout & Receipt
    $('checkoutBtn').addEventListener('click', openCheckoutModal);
    $('deliveryMethod').addEventListener('change', updateCheckoutPreview);
    $('checkoutForm').addEventListener('submit', handleCheckoutSubmit);
    $('printReceiptBtn').addEventListener('click', () => window.print());

    // Orders History
    $('ordersList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="view-receipt"]');
      if (!btn) return;
      const order = state.orders.find((o) => o.id === btn.dataset.id);
      if (!order) return;
      closeModal('ordersModal');
      showReceipt(order);
    });

    $('clearOrdersBtn').addEventListener('click', () => {
      if (!window.confirm('ต้องการล้างประวัติคำสั่งซื้อทั้งหมดหรือไม่?')) return;
      state.orders = [];
      persistAll();
      renderHeroStats();
      openOrdersModal();
      showToast('ล้างประวัติคำสั่งซื้อแล้ว');
    });

    // รูปภาพโหลดไม่สำเร็จให้สลับกลับไปใช้ภาพประกอบหมวดหมู่แทน
    document.addEventListener(
      'error',
      (e) => {
        const img = e.target;
        if (!(img instanceof HTMLImageElement)) return;
        if (img.dataset.fallbackCat) {
          const wrapper = document.createElement('div');
          wrapper.innerHTML = CATEGORY_ART[img.dataset.fallbackCat] || CATEGORY_ART.pack;
          if (wrapper.firstElementChild) img.replaceWith(wrapper.firstElementChild);
        } else if (img.dataset.thumbFallback) {
          const span = document.createElement('span');
          span.className = 'cart-thumb cart-thumb-fallback';
          span.setAttribute('aria-hidden', 'true');
          span.textContent = '⛺';
          img.replaceWith(span);
        }
      },
      true
    );

    // Close buttons & backdrop clicks on modals
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal').forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal.id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const openModals = document.querySelectorAll('.modal:not(.hidden)');
      if (openModals.length > 0) {
        closeModal(openModals[openModals.length - 1].id);
      } else if ($('cartPanel').classList.contains('is-open')) {
        toggleMobileCart(false);
      }
    });
  }

  // ---- Init ----
  fillCategorySelect();
  bindEvents();
  renderAll();
})();
