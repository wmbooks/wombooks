/* ============================================================================
   WOMBOOKS — TELEGRAM MINI APP
   Админка открыта строго для @aennaea (плюс резервная проверка по Telegram ID)
   ============================================================================ */

const APP_CONFIG = {
  ADMIN_USERNAME: 'aennaea',
  ADMIN_IDS: ['1098066054'],
  BOT_USERNAME: 'wombookbot',
  PRODAMUS_URL: 'https://link.payform.ru/?paymentLinkId=1622fba7-bcff-4309-af4e-8b466ee7d3cc',
  API_URL: 'https://script.google.com/macros/s/AKfycby6NVKaNNjjnrst88gwVoAxSfJImBFXVEdaH7J2kUUKqs81qI8ACBXuNY9swqNPxw5ceg/exec',
};

const DEFAULT_BOOK_NOTE =
  'Книга предназначена исключительно для личного пользования.';

const DEMO_BOOKS = [
  {
    id: 'book-savage-wounds',
    title: 'Дикие раны',
    series: 'Семья Мессина',
    seriesNumber: '4',
    author: 'Лилиан Харрис',
    genre: 'Дарк романс, 18+',
    price: 290,
    releaseAt: Date.now() + 9 * 24 * 60 * 60 * 1000,
    cover: '',
    blurb: 'В мире, где фамилия значит больше клятв, одна случайная встреча переворачивает хрупкое перемирие.',
    note: DEFAULT_BOOK_NOTE,
    fileUrl: '',
    hasFile: false,
    chapters: [
      {
        title: 'Ознакомительный фрагмент',
        text: 'Дождь стучал по панорамным окнам особняка, размывая огни ночного города в мягкие розовые блики. Она знала, что переступать этот порог было ошибкой, но отступать уже поздно.',
      },
    ],
  },
];

const state = {
  tg: null,
  initData: '',
  user: { id: null, username: '', firstName: 'Читатель', lastName: '', photoUrl: '' },
  isAdmin: false,
  activeTab: 'catalog',
  filter: 'all',
  orderFilter: 'waiting',
  books: [],
  orders: [],
  selectedBookId: null,
  fontSize: 16,
  pendingCoverData: '',
};

/* ==================== 1. TELEGRAM MINI APP ==================== */
function parseUserFromInitData(initData) {
  try {
    if (!initData) return null;
    const rawUser = new URLSearchParams(initData).get('user');
    return rawUser ? JSON.parse(rawUser) : null;
  } catch (_) {
    return null;
  }
}

function initTelegram() {
  const tg = window.Telegram?.WebApp || null;
  state.tg = tg;

  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (typeof tg.disableVerticalSwipes === 'function') tg.disableVerticalSwipes();
      if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#FBD6E8');
      if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#FEF1F7');
      tg.BackButton?.onClick(handleBackButton);
    } catch (_) {}

    state.initData = tg.initData || '';
    const u = tg.initDataUnsafe?.user || parseUserFromInitData(state.initData);

    if (u) {
      state.user = {
        id: u.id || null,
        username: String(u.username || '').replace(/^@/, '').trim(),
        firstName: u.first_name || 'Читатель',
        lastName: u.last_name || '',
        photoUrl: u.photo_url || '',
      };
    }
  }

  const byUsername = state.user.username.toLowerCase() === APP_CONFIG.ADMIN_USERNAME.toLowerCase();
  const byId =
    state.user.id !== null &&
    APP_CONFIG.ADMIN_IDS.map((x) => String(x)).includes(String(state.user.id));

  state.isAdmin = byUsername || byId;
}

function renderRoleVisibility() {
  document.getElementById('nav-admin-btn')?.classList.toggle('hidden', !state.isAdmin);
  document.getElementById('profile-admin-shortcut')?.classList.toggle('hidden', !state.isAdmin);
}

function haptic(type = 'light') {
  try {
    const hf = state.tg?.HapticFeedback;
    if (!hf) return;
    if (['success', 'error', 'warning'].includes(type)) hf.notificationOccurred(type);
    else hf.impactOccurred(type);
  } catch (_) {}
}

function syncBackButton() {
  const tg = state.tg;
  if (!tg?.BackButton) return;
  const hasModal =
    !document.getElementById('checkout-modal')?.classList.contains('hidden') ||
    !document.getElementById('reader-view')?.classList.contains('hidden') ||
    !document.getElementById('book-modal')?.classList.contains('hidden');

  if (hasModal || state.activeTab !== 'catalog') tg.BackButton.show();
  else tg.BackButton.hide();
}

function handleBackButton() {
  haptic('light');
  if (!document.getElementById('checkout-modal')?.classList.contains('hidden')) return closeCheckoutModal();
  if (!document.getElementById('reader-view')?.classList.contains('hidden')) return closeReader();
  if (!document.getElementById('book-modal')?.classList.contains('hidden')) return closeBookModal();
  if (state.activeTab !== 'catalog') switchTab('catalog');
}

/* ==================== 2. ОБЛОЖКИ ==================== */
function extractDriveId(url) {
  const s = String(url || '').trim();
  if (!s || s.startsWith('data:image/')) return '';
  const m1 = s.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]{20,})/);
  if (m1) return m1[1];
  const m2 = s.match(/\/d\/([a-zA-Z0-9_-]{20,})/);
  if (m2) return m2[1];
  const m3 = s.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if (m3) return m3[1];
  return '';
}

function normalizeCoverUrl(url) {
  const s = String(url || '').trim();
  if (!s || s.startsWith('data:image/')) return s;
  const driveId = extractDriveId(s);
  return driveId ? `https://lh3.googleusercontent.com/d/${driveId}=w800` : s;
}

function handleCoverError(imgEl) {
  const driveId = imgEl.dataset.driveId || '';
  const step = Number(imgEl.dataset.fallbackStep || '0');
  if (driveId && step === 0) {
    imgEl.dataset.fallbackStep = '1';
    imgEl.src = `https://drive.google.com/thumbnail?id=${driveId}&sz=w800`;
    return;
  }
  const fallback = document.createElement('div');
  fallback.className = imgEl.classList.contains('detail-cover') ? 'detail-cover cover-fallback' : 'cover-fallback';
  fallback.innerHTML = `<strong>${escapeHtml(imgEl.dataset.title || '')}</strong>`;
  imgEl.replaceWith(fallback);
}
window.handleCoverError = handleCoverError;

function renderCoverHtml(book, imgClass, fallbackClass) {
  const src = normalizeCoverUrl(book.cover);
  if (!src) return `<div class="${fallbackClass}"><strong>${escapeHtml(book.title)}</strong></div>`;
  const driveId = extractDriveId(book.cover);
  return `<img class="${imgClass}" src="${escapeHtml(src)}" alt="${escapeHtml(book.title)}" loading="lazy" referrerpolicy="no-referrer" data-drive-id="${escapeHtml(driveId)}" data-title="${escapeHtml(book.title)}" onerror="handleCoverError(this)" />`;
}

/* ==================== 3. API ==================== */
async function apiPost(payload) {
  const res = await fetch(APP_CONFIG.API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, initData: state.initData }),
  });
  return await res.json();
}

async function loadPublicCatalog() {
  if (!APP_CONFIG.API_URL) {
    const localBooks = localStorage.getItem('wb_demo_books');
    state.books = localBooks ? JSON.parse(localBooks) : DEMO_BOOKS;
    const localOrders = localStorage.getItem('wb_demo_orders');
    state.orders = localOrders ? JSON.parse(localOrders) : [];
    return;
  }

  try {
    const res = await fetch(APP_CONFIG.API_URL, { cache: 'no-store' });
    const data = await res.json();
    state.books = data.ok && Array.isArray(data.books) && data.books.length ? data.books : DEMO_BOOKS;
  } catch (_) {
    state.books = DEMO_BOOKS;
    showToast('Не удалось загрузить витрину — показаны демо-книги');
  }
}

async function syncAdminData() {
  if (!state.isAdmin) return;
  const statusEl = document.getElementById('admin-sync-status');

  if (!APP_CONFIG.API_URL) {
    if (statusEl) statusEl.textContent = 'Локальный демо-режим (укажите API_URL в app.js)';
    renderAdmin();
    return;
  }

  if (statusEl) statusEl.textContent = 'Проверяем почту и таблицу...';
  try {
    const data = await apiPost({ action: 'admin_sync' });
    if (!data.ok) {
      if (statusEl) statusEl.textContent = data.error || 'Ошибка доступа к серверу';
      showToast(data.error || 'Ошибка синхронизации');
      return;
    }
    if (Array.isArray(data.books) && data.books.length) state.books = data.books;
    state.orders = Array.isArray(data.orders) ? data.orders : [];
    if (statusEl) statusEl.textContent = 'Синхронизировано: ' + new Date().toLocaleTimeString('ru-RU');
    renderCatalog();
    renderAdmin();
  } catch (_) {
    if (statusEl) statusEl.textContent = 'Ошибка соединения с Google Apps Script';
  }
}

/* ==================== 4. СТАТУСЫ, ТАЙМЕР И СЕРИЯ ==================== */
function isBookSoon(book) {
  return !book.releaseAt || Number(book.releaseAt) <= Date.now() || book.status === 'soon';
}

function formatTimeShort(releaseAt) {
  const diff = Number(releaseAt) - Date.now();
  if (!releaseAt || diff <= 0) return 'Скоро';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  if (d === 0 && h === 0) {
    return `${Math.max(1, Math.floor((diff / 60000) % 60))}м`;
  }
  return `${d}д ${h}ч`;
}

function renderCardCountdownInner(releaseAt) {
  const diff = Number(releaseAt) - Date.now();
  if (!releaseAt || diff <= 0) return `<span class="cd-time">Скоро</span>`;
  return `<span class="cd-time">${formatTimeShort(releaseAt)}</span><span class="cd-sub">до выхода</span>`;
}

function formatSeriesLabel(book) {
  const s = (book.series || '').trim();
  const num = (book.seriesNumber || '').trim();
  if (!s && !num) return '';
  if (s && num) return `${s} • #${num}`;
  return s || `Книга #${num}`;
}

/* ==================== 5. ВИТРИНА И ПРОФИЛЬ ==================== */
function switchTab(tabName) {
  if (tabName === 'admin' && !state.isAdmin) {
    showToast('Доступ только для @' + APP_CONFIG.ADMIN_USERNAME);
    return;
  }

  state.activeTab = tabName;
  haptic('light');

  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.getElementById(`view-${tabName}`)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));

  if (tabName === 'profile') renderProfile();
  if (tabName === 'admin') {
    renderAdmin();
    syncAdminData();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
  syncBackButton();
}
window.switchTab = switchTab;

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  if (!grid) return;

  const list = state.books.filter((b) => {
    const soon = isBookSoon(b);
    if (state.filter === 'early' && soon) return false;
    if (state.filter === 'soon' && !soon) return false;
    return true;
  });

  const countEl = document.getElementById('hero-count');
  if (countEl) countEl.textContent = `${list.length} ${pluralizeBooks(list.length)}`;

  if (!list.length) {
    grid.innerHTML = `<div class="glass-card" style="grid-column:1/-1;padding:28px;text-align:center;">
      <p class="muted-label">Книги по этому фильтру не найдены</p></div>`;
    return;
  }

  grid.innerHTML = list
    .map((book) => {
      const soon = isBookSoon(book);
      const seriesLabel = formatSeriesLabel(book);
      const coverHtml = renderCoverHtml(book, 'book-cover-img', 'cover-fallback');

      return `
        <article class="book-card" onclick="openBookModal('${escapeHtml(book.id)}')">
          <div class="book-cover-wrap">
            ${coverHtml}
            <span class="cover-badge ${soon ? 'badge-soon' : 'badge-early'}">
              ${soon ? 'Скоро' : 'Ранний доступ'}
            </span>
          </div>
          ${seriesLabel ? `<span class="book-card-series">${escapeHtml(seriesLabel)}</span>` : ''}
          <h3 class="book-card-title">${escapeHtml(book.title)}</h3>
          <p class="book-card-author">${escapeHtml(book.author)}</p>
          <div class="book-card-footer">
            <div class="countdown-pill" data-release="${book.releaseAt || 0}" data-mode="card">
              ${renderCardCountdownInner(book.releaseAt)}
            </div>
            ${soon ? '' : `<span class="price-tag">${book.price} ₽</span>`}
          </div>
        </article>`;
    })
    .join('');
}

function renderProfile() {
  const avatar = document.getElementById('profile-avatar');
  const fullName = `${state.user.firstName} ${state.user.lastName}`.trim() || 'Читатель';
  if (avatar) {
    avatar.innerHTML = state.user.photoUrl
      ? `<img src="${escapeHtml(state.user.photoUrl)}" alt="" referrerpolicy="no-referrer" />`
      : escapeHtml(fullName.slice(0, 2).toUpperCase());
  }

  const nameEl = document.getElementById('profile-name');
  const userEl = document.getElementById('profile-username');
  const idEl = document.getElementById('profile-id');
  const badge = document.getElementById('profile-role-badge');

  if (nameEl) nameEl.textContent = fullName;
  if (userEl) userEl.textContent = state.user.username ? `@${state.user.username}` : 'Открыто вне Telegram или без @username';
  if (idEl) idEl.textContent = `Telegram ID: ${state.user.id || 'не передан'}`;
  if (badge) {
    badge.textContent = state.isAdmin ? 'Администратор' : 'Читатель';
    badge.classList.toggle('admin', state.isAdmin);
  }
}

/* ==================== 6. КАРТОЧКА КНИГИ И ПОКУПКА ==================== */
function openBookModal(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  state.selectedBookId = bookId;
  haptic('light');

  const soon = isBookSoon(book);
  const seriesLabel = formatSeriesLabel(book);
  const hasPreview = Boolean(book.chapters && book.chapters[0]?.text);
  const noteText = (book.note !== undefined ? book.note : DEFAULT_BOOK_NOTE).trim();
  const coverHtml = renderCoverHtml(book, 'detail-cover', 'detail-cover cover-fallback');

  const genresList = String(book.genre || '')
    .split(/[,•]/)
    .map((item) => item.trim())
    .filter(Boolean);
  const genresHtml = (genresList.length ? genresList : ['Перевод'])
    .map((item) => `<span class="detail-genre">${escapeHtml(item)}</span>`)
    .join('');

  document.getElementById('book-modal-content').innerHTML = `
    <div class="detail-hero">
      ${coverHtml}
      <div class="detail-meta">
        ${seriesLabel ? `<p class="detail-series">${escapeHtml(seriesLabel)}</p>` : ''}
        <h2>${escapeHtml(book.title)}</h2>
        <p class="muted-label">${escapeHtml(book.author)}</p>
        <div class="detail-genres">${genresHtml}</div>
      </div>
    </div>

    <div class="detail-countdown-box">
      <span class="muted-label">${soon ? 'Статус' : 'До выхода в общий канал'}</span>
      <strong data-release="${book.releaseAt || 0}" data-mode="detail">${formatTimeShort(book.releaseAt)}</strong>
    </div>

    <p class="detail-blurb">${escapeHtml(book.blurb)}</p>

    ${noteText ? `<div class="detail-note-box">${escapeHtml(noteText)}</div>` : ''}

    <div class="detail-actions">
      ${hasPreview ? `<button class="btn-dark full-width" onclick="openReader('${escapeHtml(book.id)}')">Читать ознакомительный фрагмент</button>` : ''}
      ${
        soon
          ? `<div class="soon-notice">Скоро откроется в раннем доступе</div>`
          : `<button class="btn-bordeaux full-width" onclick="openCheckoutModal('${escapeHtml(book.id)}')">
               Купить ранний доступ — ${book.price} ₽
             </button>`
      }
    </div>
  `;

  document.getElementById('book-modal')?.classList.remove('hidden');
  syncBackButton();
}
window.openBookModal = openBookModal;

function closeBookModal() {
  document.getElementById('book-modal')?.classList.add('hidden');
  syncBackButton();
}
window.closeBookModal = closeBookModal;

function openCheckoutModal(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  state.selectedBookId = bookId;

  document.getElementById('checkout-book-title').textContent = book.title;
  document.getElementById('checkout-price').textContent = `${book.price} ₽`;
  document.getElementById('checkout-tg-user').textContent = state.user.username
    ? `@${state.user.username}`
    : `ID ${state.user.id || '—'}`;

  const emailInput = document.getElementById('checkout-email');
  if (emailInput) {
    emailInput.value = localStorage.getItem('wb_buyer_email') || '';
  }

  document.getElementById('checkout-modal')?.classList.remove('hidden');
  haptic('light');
  syncBackButton();
}
window.openCheckoutModal = openCheckoutModal;

function closeCheckoutModal() {
  document.getElementById('checkout-modal')?.classList.add('hidden');
  syncBackButton();
}
window.closeCheckoutModal = closeCheckoutModal;

function buildProdamusLink(book, orderId, buyerEmail) {
  const baseUrl = APP_CONFIG.PRODAMUS_URL.trim();
  const extra = `tg_id:${state.user.id || 'unknown'}|username:${state.user.username || 'none'}|book:${book.id}`;

  const params = new URLSearchParams({
    do: 'pay',
    order_id: orderId,
    customer_email: buyerEmail,
    customer_extra: extra,
    'products[0][name]': `Ранний доступ: ${book.title}`,
    'products[0][price]': String(book.price),
    'products[0][quantity]': '1',
    'products[0][sku]': book.id,
  });

  const cleanBot = String(APP_CONFIG.BOT_USERNAME || '').replace(/^@/, '').trim();
  if (cleanBot && !cleanBot.includes('НИК_ВАШЕГО_БОТА')) {
    params.set('urlSuccess', `https://t.me/${cleanBot}?start=paid_${orderId}`);
    params.set('urlReturn', `https://t.me/${cleanBot}`);
  }

  return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${params.toString()}`;
}

async function proceedToProdamus() {
  const book = state.books.find((b) => b.id === state.selectedBookId);
  if (!book) return;

  const emailInput = document.getElementById('checkout-email');
  const buyerEmail = (emailInput?.value || '').trim().toLowerCase();

  if (!buyerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    haptic('error');
    showToast('Пожалуйста, укажите корректную почту');
    emailInput?.focus();
    return;
  }

  localStorage.setItem('wb_buyer_email', buyerEmail);
  const orderId = `WB-${Date.now()}-${state.user.id || 'guest'}`;
  const btn = document.getElementById('pay-prodamus-btn');

  // 1. Сохраняем скрытый черновик (почта + книга + Telegram ID) до перехода на Prodamus
  if (APP_CONFIG.API_URL && state.initData) {
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Подготавливаем оплату...';
    }
    try {
      await Promise.race([
        apiPost({
          action: 'create_pending',
          orderId,
          bookId: book.id,
          bookTitle: book.title,
          amount: book.price,
          email: buyerEmail,
        }),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
    } catch (_) {}
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Перейти к оплате в Prodamus';
    }
  }

  // 2. Открываем Prodamus с запросом разрешения боту писать покупателю
  const openPayment = () => {
    const payUrl = buildProdamusLink(book, orderId, buyerEmail);
    if (state.tg && typeof state.tg.openLink === 'function') {
      state.tg.openLink(payUrl, { try_instant_view: false });
    } else {
      window.open(payUrl, '_blank', 'noopener');
    }
    showToast('Открываем форму оплаты Prodamus...');
  };

  if (state.tg && typeof state.tg.requestWriteAccess === 'function') {
    state.tg.requestWriteAccess((allowed) => {
      if (!allowed) showToast('Разрешите сообщения от бота, чтобы получить файл автоматически');
      openPayment();
    });
  } else {
    openPayment();
  }
}

/* ==================== 7. ОЗНАКОМИТЕЛЬНЫЙ ФРАГМЕНТ ==================== */
function openReader(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  const text = book?.chapters?.[0]?.text;
  if (!book || !text) return;

  state.selectedBookId = bookId;
  document.getElementById('reader-book-title').textContent = book.title;

  const article = document.getElementById('reader-content');
  article.style.fontSize = `${state.fontSize}px`;
  article.innerHTML = text
    .split(/\n+/)
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');

  const ctaBox = document.getElementById('reader-cta-box');
  if (ctaBox) ctaBox.classList.toggle('hidden', isBookSoon(book));

  const buyBtn = document.getElementById('reader-buy-btn');
  if (buyBtn) {
    buyBtn.onclick = () => {
      closeReader();
      openCheckoutModal(book.id);
    };
  }

  document.getElementById('reader-view')?.classList.remove('hidden');
  syncBackButton();
}
window.openReader = openReader;

function closeReader() {
  document.getElementById('reader-view')?.classList.add('hidden');
  syncBackButton();
}
window.closeReader = closeReader;

/* ==================== 8. ОБЛОЖКИ PNG / JPEG ==================== */
function updateCoverPreviewUI(src) {
  const wrap = document.getElementById('cover-preview-wrap');
  const img = document.getElementById('cover-preview-img');
  const clearBtn = document.getElementById('clear-cover-btn');
  if (!wrap || !img || !clearBtn) return;

  const normalized = normalizeCoverUrl(src);
  if (normalized) {
    img.src = normalized;
    wrap.classList.remove('hidden');
    clearBtn.classList.remove('hidden');
  } else {
    img.src = '';
    wrap.classList.add('hidden');
    clearBtn.classList.add('hidden');
  }
}

function handleCoverFileSelect(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    showToast('Пожалуйста, выберите файл в формате PNG или JPEG');
    e.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 540;
      const scale = Math.min(1, maxWidth / img.width);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);

      const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const dataUrl = outMime === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.84);

      state.pendingCoverData = dataUrl;
      updateCoverPreviewUI(dataUrl);
      haptic('light');
      showToast('Обложка прикреплена');
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ==================== 9. ПАНЕЛЬ АДМИНИСТРАТОРА (@aennaea) ==================== */
function updateAdminBadge() {
  const waitingCount = state.orders.filter((o) => o.status !== 'sent').length;
  const badge = document.getElementById('admin-nav-badge');
  if (!badge) return;
  badge.textContent = waitingCount;
  badge.classList.toggle('hidden', waitingCount === 0);
}

function renderAdmin() {
  if (!state.isAdmin) return;

  const waiting = state.orders.filter((o) => o.status !== 'sent');
  // Выручка считается только по заказам без метки сброса [rev_reset]
  const revenue = state.orders
    .filter((o) => !o.revenueReset)
    .reduce((s, o) => s + (Number(o.amount) || 0), 0);

  document.getElementById('kpi-waiting').textContent = waiting.length;
  document.getElementById('kpi-revenue').textContent = `${revenue} ₽`;
  document.getElementById('kpi-orders').textContent = state.orders.length;
  updateAdminBadge();

  const ordersEl = document.getElementById('admin-orders-list');
  const filteredOrders = state.orders.filter((o) => {
    if (state.orderFilter === 'waiting') return o.status !== 'sent';
    if (state.orderFilter === 'sent') return o.status === 'sent';
    return true;
  });

  if (!filteredOrders.length) {
    ordersEl.innerHTML = `<p class="muted-label" style="text-align:center;padding:14px 0;">
      ${state.orderFilter === 'waiting' ? 'Все заказы обработаны ✨' : 'Заказов пока нет'}
    </p>`;
  } else {
    ordersEl.innerHTML = filteredOrders
      .map((o) => {
        const isSent = o.status === 'sent';
        const matchedBook = state.books.find((b) => String(b.id) === String(o.bookId));
        const hasFile = matchedBook ? Boolean(matchedBook.fileUrl || matchedBook.hasFile) : false;
        const safeId = escapeHtml(o.orderId);

        // Если книга не определилась автоматически (напр. старая оплата), даём выбрать её прямо в карточке
        const bookPickerHtml =
          !matchedBook && !isSent && state.books.length
            ? `<select id="picker-${safeId}" class="order-book-picker">
                 <option value="">Выберите книгу для отправки...</option>
                 ${state.books
                   .map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.title)}</option>`)
                   .join('')}
               </select>`
            : '';

        return `
          <div class="order-card ${isSent ? 'sent' : 'waiting'}">
            <div class="order-top">
              <strong>${escapeHtml(o.bookTitle)} • ${o.amount} ₽</strong>
              <span class="order-status-pill ${isSent ? 'sent' : 'waiting'}">
                ${isSent ? 'Отправлено ✓' : 'Ждёт файл'}
              </span>
            </div>
            <div class="order-details">
              <span class="order-email-line">📧 ${escapeHtml(o.email || 'почта не указана')}</span>
              <span>👤 ${o.username ? '@' + escapeHtml(o.username) : 'без ника'} • ID: ${escapeHtml(o.tgId || '—')}</span>
              <span>🕒 ${escapeHtml(o.createdAt)}${o.sentAt ? ' • Отправлено: ' + escapeHtml(o.sentAt) : ''}</span>
            </div>
            ${bookPickerHtml}
            <div class="order-actions">
              ${
                !isSent
                  ? `<button class="btn-bordeaux" onclick="sendFileFromAdmin('${safeId}', this)">
                       ${!matchedBook ? '📩 Отправить выбранную' : hasFile ? '📩 Отправить файл в Telegram' : '⚠️ Прикрепите файл к книге'}
                     </button>`
                  : `<button class="btn-ghost-sm" onclick="sendFileFromAdmin('${safeId}', this)">Отправить повторно</button>`
              }
              ${
                o.username
                  ? `<button class="btn-ghost-sm" onclick="openBuyerChat('${escapeHtml(o.username)}')">Чат</button>`
                  : ''
              }
              <button class="btn-ghost-sm" onclick="copyText('${escapeHtml(o.email)}', 'Почта скопирована')">Почта</button>
              ${
                !isSent
                  ? `<button class="btn-ghost-sm" onclick="markOrderSentManually('${safeId}')">✓ Вручную</button>`
                  : ''
              }
              <button class="btn-danger-sm" onclick="deleteOrderFromAdmin('${safeId}')" title="Удалить заказ">✕</button>
            </div>
          </div>`;
      })
      .join('');
  }

  const booksEl = document.getElementById('admin-books-list');
  booksEl.innerHTML = state.books
    .map((b) => {
      const attached = Boolean(b.fileUrl || b.hasFile);
      const seriesLabel = formatSeriesLabel(b);
      return `
        <div class="admin-item">
          <div class="admin-item-meta">
            <strong>${escapeHtml(b.title)} (${isBookSoon(b) ? 'Скоро' : b.price + ' ₽'})</strong>
            <span>${seriesLabel ? escapeHtml(seriesLabel) + ' • ' : ''}${escapeHtml(b.author)} • ${formatTimeShort(b.releaseAt)}</span>
            <span class="file-status ${attached ? 'ok' : 'miss'}">
              ${attached ? '📎 Файл прикреплён' : '⚠️ Файл не прикреплён'}
            </span>
          </div>
          <div class="admin-item-btns">
            <button class="btn-ghost-sm" onclick="startEditBook('${escapeHtml(b.id)}')">Изм.</button>
            <button class="btn-danger-sm" onclick="deleteBook('${escapeHtml(b.id)}')">✕</button>
          </div>
        </div>`;
    })
    .join('');
}

async function sendFileFromAdmin(orderId, btnEl) {
  if (!state.isAdmin) return;
  const order = state.orders.find((o) => o.orderId === orderId);
  const picker = document.getElementById(`picker-${orderId}`);
  const targetBookId = (picker && picker.value) || order?.bookId || '';
  const book = state.books.find((b) => String(b.id) === String(targetBookId));

  if (!book) {
    showToast('Выберите книгу в выпадающем списке заказа');
    return;
  }
  if (!book.fileUrl && !book.hasFile) {
    showToast('Сначала прикрепите ссылку на файл к этой книге (кнопка «Изм.»)');
    startEditBook(book.id);
    return;
  }

  if (!APP_CONFIG.API_URL) {
    order.status = 'sent';
    order.sentAt = new Date().toLocaleTimeString('ru-RU');
    localStorage.setItem('wb_demo_orders', JSON.stringify(state.orders));
    haptic('success');
    renderAdmin();
    showToast('Демо: файл отправлен покупателю через бота!');
    return;
  }

  const oldText = btnEl.textContent;
  btnEl.disabled = true;
  btnEl.textContent = 'Отправляем файл...';

  try {
    const res = await apiPost({ action: 'send_book', orderId, overrideBookId: book.id });
    if (!res.ok) {
      haptic('error');
      showToast(res.error || 'Не удалось отправить файл');
      btnEl.disabled = false;
      btnEl.textContent = oldText;
      return;
    }
    state.orders = res.orders || state.orders;
    haptic('success');
    renderAdmin();
    showToast('Файл успешно отправлен покупателю в Telegram!');
  } catch (_) {
    haptic('error');
    showToast('Ошибка сети при отправке файла');
    btnEl.disabled = false;
    btnEl.textContent = oldText;
  }
}
window.sendFileFromAdmin = sendFileFromAdmin;

async function markOrderSentManually(orderId) {
  if (!state.isAdmin) return;
  if (!APP_CONFIG.API_URL) {
    const o = state.orders.find((x) => x.orderId === orderId);
    if (o) o.status = 'sent';
    localStorage.setItem('wb_demo_orders', JSON.stringify(state.orders));
    renderAdmin();
    return;
  }
  const res = await apiPost({ action: 'mark_sent', orderId });
  if (res.ok) {
    state.orders = res.orders;
    haptic('success');
    renderAdmin();
    showToast('Заказ отмечен как выполненный');
  }
}
window.markOrderSentManually = markOrderSentManually;

async function deleteOrderFromAdmin(orderId) {
  if (!state.isAdmin) return;
  if (!confirm('Удалить этот заказ из списка?')) return;

  if (!APP_CONFIG.API_URL) {
    state.orders = state.orders.filter((x) => x.orderId !== orderId);
    localStorage.setItem('wb_demo_orders', JSON.stringify(state.orders));
    renderAdmin();
    showToast('Заказ удалён');
    return;
  }

  const res = await apiPost({ action: 'delete_order', orderId });
  if (res.ok) {
    state.orders = res.orders;
    haptic('warning');
    renderAdmin();
    showToast('Заказ удалён');
  } else {
    showToast(res.error || 'Не удалось удалить заказ');
  }
}
window.deleteOrderFromAdmin = deleteOrderFromAdmin;

async function handleClearCompletedOrders() {
  if (!state.isAdmin) return;
  const completedCount = state.orders.filter((o) => o.status === 'sent').length;
  if (!completedCount) {
    showToast('Нет завершённых заказов для очистки');
    return;
  }
  if (!confirm(`Удалить завершённые заказы (${completedCount} шт.)? Они больше не появятся из почты.`)) return;

  if (!APP_CONFIG.API_URL) {
    state.orders = state.orders.filter((o) => o.status !== 'sent');
    localStorage.setItem('wb_demo_orders', JSON.stringify(state.orders));
    renderAdmin();
    showToast('Завершённые заказы очищены');
    return;
  }

  const res = await apiPost({ action: 'clear_completed_orders' });
  if (res.ok) {
    state.orders = res.orders;
    haptic('success');
    renderAdmin();
    showToast(`Очищено завершённых заказов: ${res.removed}`);
  } else {
    showToast(res.error || 'Ошибка очистки');
  }
}

async function handleResetRevenue() {
  if (!state.isAdmin) return;
  if (!confirm('Сбросить счётчик выручки до 0 ₽? Текущие заказы останутся, новые продажи начнут суммироваться с нуля.')) return;

  if (!APP_CONFIG.API_URL) {
    state.orders.forEach((o) => { o.revenueReset = true; });
    localStorage.setItem('wb_demo_orders', JSON.stringify(state.orders));
    renderAdmin();
    showToast('Выручка сброшена до 0 ₽');
    return;
  }

  const res = await apiPost({ action: 'reset_revenue' });
  if (res.ok) {
    state.orders = res.orders;
    haptic('success');
    renderAdmin();
    showToast('Выручка сброшена до 0 ₽');
  } else {
    showToast(res.error || 'Ошибка сброса выручки');
  }
}

function openBuyerChat(username) {
  const url = `https://t.me/${username.replace(/^@/, '')}`;
  if (state.tg && typeof state.tg.openTelegramLink === 'function') state.tg.openTelegramLink(url);
  else window.open(url, '_blank', 'noopener');
}
window.openBuyerChat = openBuyerChat;

function startEditBook(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;

  const soon = isBookSoon(book);
  document.getElementById('edit-book-id').value = book.id;
  document.getElementById('new-title').value = book.title;
  document.getElementById('new-series').value = book.series || '';
  document.getElementById('new-series-num').value = book.seriesNumber || '';
  document.getElementById('new-author').value = book.author;
  document.getElementById('new-price').value = book.price;
  document.getElementById('new-status').value = soon ? 'soon' : 'early';

  const daysLeft = soon ? 0 : Math.max(1, Math.ceil((book.releaseAt - Date.now()) / 86400000));
  document.getElementById('new-days').value = daysLeft;
  document.getElementById('new-days').disabled = soon;

  document.getElementById('new-genre').value = book.genre || '';
  document.getElementById('new-file-url').value = book.fileUrl || '';
  document.getElementById('new-blurb').value = book.blurb || '';
  document.getElementById('new-note').value = book.note !== undefined ? book.note : DEFAULT_BOOK_NOTE;
  document.getElementById('new-preview').value = book.chapters?.[0]?.text || '';
  document.getElementById('new-cover-file').value = '';

  state.pendingCoverData = book.cover || '';
  updateCoverPreviewUI(state.pendingCoverData);

  document.getElementById('book-form-title').textContent = 'Редактировать книгу';
  document.getElementById('cancel-edit-btn').classList.remove('hidden');
  document.getElementById('admin-book-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
window.startEditBook = startEditBook;

function resetBookForm() {
  document.getElementById('admin-book-form')?.reset();
  const editId = document.getElementById('edit-book-id');
  const noteEl = document.getElementById('new-note');
  const daysEl = document.getElementById('new-days');
  if (editId) editId.value = '';
  if (noteEl) noteEl.value = DEFAULT_BOOK_NOTE;
  if (daysEl) {
    daysEl.value = 10;
    daysEl.disabled = false;
  }
  state.pendingCoverData = '';
  updateCoverPreviewUI('');
  const titleEl = document.getElementById('book-form-title');
  if (titleEl) titleEl.textContent = 'Добавить книгу и прикрепить файл';
  document.getElementById('cancel-edit-btn')?.classList.add('hidden');
}

async function handleSaveBook(e) {
  e.preventDefault();
  if (!state.isAdmin) return;

  const existingId = document.getElementById('edit-book-id').value;
  const statusVal = document.getElementById('new-status').value;
  const days = Number(document.getElementById('new-days').value) || 0;
  const previewText = document.getElementById('new-preview').value.trim();
  const isSoon = statusVal === 'soon' || days <= 0;

  const book = {
    id: existingId || `book-${Date.now()}`,
    title: document.getElementById('new-title').value.trim(),
    series: document.getElementById('new-series').value.trim(),
    seriesNumber: document.getElementById('new-series-num').value.trim(),
    author: document.getElementById('new-author').value.trim(),
    price: Number(document.getElementById('new-price').value) || 0,
    releaseAt: isSoon ? 0 : Date.now() + days * 86400000,
    genre: document.getElementById('new-genre').value.trim() || 'Перевод',
    cover: state.pendingCoverData || '',
    fileUrl: document.getElementById('new-file-url').value.trim(),
    hasFile: Boolean(document.getElementById('new-file-url').value.trim()),
    blurb: document.getElementById('new-blurb').value.trim(),
    note: document.getElementById('new-note').value.trim(),
    chapters: previewText ? [{ title: 'Ознакомительный фрагмент', text: previewText }] : [],
  };

  if (!APP_CONFIG.API_URL) {
    const idx = state.books.findIndex((b) => b.id === book.id);
    if (idx >= 0) state.books[idx] = book;
    else state.books.unshift(book);
    localStorage.setItem('wb_demo_books', JSON.stringify(state.books));
    resetBookForm();
    renderCatalog();
    renderAdmin();
    haptic('success');
    showToast('Книга сохранена (демо-режим)');
    return;
  }

  const btn = document.getElementById('save-book-btn');
  btn.disabled = true;
  btn.textContent = 'Сохраняем в Google Таблицу...';
  try {
    const res = await apiPost({ action: 'save_book', book });
    if (res.ok) {
      state.books = res.books;
      resetBookForm();
      renderCatalog();
      renderAdmin();
      haptic('success');
      showToast('Книга и обложка сохранены!');
    } else {
      showToast(res.error || 'Ошибка сохранения');
    }
  } catch (_) {
    showToast('Ошибка сети при сохранении книги');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Сохранить книгу';
  }
}

async function deleteBook(bookId) {
  if (!state.isAdmin) return;
  if (!APP_CONFIG.API_URL) {
    state.books = state.books.filter((b) => b.id !== bookId);
    localStorage.setItem('wb_demo_books', JSON.stringify(state.books));
    renderCatalog();
    renderAdmin();
    return;
  }
  const res = await apiPost({ action: 'delete_book', bookId });
  if (res.ok) {
    state.books = res.books;
    renderCatalog();
    renderAdmin();
    haptic('warning');
    showToast('Книга удалена');
  }
}
window.deleteBook = deleteBook;

async function createTestOrder() {
  if (!state.isAdmin) return;
  const firstBook = state.books[0];
  if (!firstBook) return showToast('Сначала добавьте книгу');

  if (!APP_CONFIG.API_URL) {
    state.orders.unshift({
      orderId: 'TEST-' + Date.now().toString().slice(-4),
      createdAt: new Date().toLocaleTimeString('ru-RU'),
      bookId: firstBook.id,
      bookTitle: firstBook.title,
      amount: firstBook.price,
      email: 'reader@gmail.com',
      username: state.user.username || 'aennaea',
      tgId: String(state.user.id || '0'),
      status: 'waiting',
      revenueReset: false,
    });
    localStorage.setItem('wb_demo_orders', JSON.stringify(state.orders));
    renderAdmin();
    showToast('Тестовый заказ добавлен');
    return;
  }

  const res = await apiPost({
    action: 'create_test_order',
    bookId: firstBook.id,
    bookTitle: firstBook.title,
    amount: firstBook.price,
    email: 'test-reader@gmail.com',
  });
  if (res.ok) {
    state.orders = res.orders;
    renderAdmin();
    haptic('success');
    showToast('Тест-заказ создан!');
  }
}

/* ==================== УТИЛИТЫ И СТАРТ ==================== */
function on(id, event, handler) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(event, handler);
}

function copyText(text, msg) {
  navigator.clipboard?.writeText(text || '').then(() => {
    haptic('light');
    showToast(msg || 'Скопировано');
  });
}
window.copyText = copyText;

function showToast(message) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = message;
  t.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.add('hidden'), 2800);
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pluralizeBooks(n) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'книга';
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return 'книги';
  return 'книг';
}

function bindEvents() {
  document.querySelectorAll('.nav-item').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  document.querySelectorAll('.filter-chip').forEach((c) => {
    c.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((x) => x.classList.remove('active'));
      c.classList.add('active');
      state.filter = c.dataset.filter;
      renderCatalog();
    });
  });

  document.querySelectorAll('.order-tab').forEach((t) => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.order-tab').forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
      state.orderFilter = t.dataset.ostatus;
      renderAdmin();
    });
  });

  on('book-modal-backdrop', 'click', closeBookModal);
  on('pay-prodamus-btn', 'click', proceedToProdamus);
  on('admin-book-form', 'submit', handleSaveBook);
  on('cancel-edit-btn', 'click', resetBookForm);
  on('admin-refresh-btn', 'click', syncAdminData);
  on('admin-test-order-btn', 'click', createTestOrder);
  on('admin-clear-sent-btn', 'click', handleClearCompletedOrders);
  on('admin-reset-rev-btn', 'click', handleResetRevenue);

  on('new-status', 'change', (e) => {
    const daysInput = document.getElementById('new-days');
    if (!daysInput) return;
    const isSoon = e.target.value === 'soon';
    daysInput.disabled = isSoon;
    daysInput.value = isSoon ? 0 : daysInput.value > 0 ? daysInput.value : 10;
  });

  on('new-cover-file', 'change', handleCoverFileSelect);
  on('clear-cover-btn', 'click', () => {
    state.pendingCoverData = '';
    const fileInput = document.getElementById('new-cover-file');
    if (fileInput) fileInput.value = '';
    updateCoverPreviewUI('');
  });

  on('font-dec-btn', 'click', () => {
    state.fontSize = Math.max(13, state.fontSize - 1);
    const content = document.getElementById('reader-content');
    if (content) content.style.fontSize = `${state.fontSize}px`;
  });

  on('font-inc-btn', 'click', () => {
    state.fontSize = Math.min(24, state.fontSize + 1);
    const content = document.getElementById('reader-content');
    if (content) content.style.fontSize = `${state.fontSize}px`;
  });

  setInterval(() => {
    document.querySelectorAll('[data-release]').forEach((el) => {
      const ts = Number(el.dataset.release);
      if (!ts) return;
      if (el.dataset.mode === 'card') {
        el.innerHTML = renderCardCountdownInner(ts);
      } else {
        el.textContent = formatTimeShort(ts);
      }
    });
  }, 60000);
}

(async function bootstrap() {
  initTelegram();
  renderRoleVisibility();
  bindEvents();

  const noteEl = document.getElementById('new-note');
  if (noteEl) noteEl.value = DEFAULT_BOOK_NOTE;

  await loadPublicCatalog();
  renderCatalog();
  if (state.isAdmin) syncAdminData();
  syncBackButton();
})();
