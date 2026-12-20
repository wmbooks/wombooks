/* ============================================================================
   VELVET PAGES — TELEGRAM MINI APP
   Доступ к панели администратора открыт строго для Telegram-ника @aennaea
   ============================================================================ */

const ADMIN_USERNAME = 'aennaea';
const STORAGE_KEYS = {
  books: 'vp_books_v1',
  orders: 'vp_orders_v1',
  settings: 'vp_settings_v1',
  readerPrefs: 'vp_reader_prefs_v1',
};

// Демо-каталог (используется, если рядом на GitHub ещё нет файла books.json)
const DEFAULT_BOOKS = [
  {
    id: 'book-savage-wounds',
    title: 'Дикие раны',
    author: 'Лилиан Харрис',
    genre: 'Дарк романс • 18+',
    price: 290,
    cover: '',
    releaseAt: Date.now() + 8 * 24 * 60 * 60 * 1000, // через 8 дней
    blurb:
      'В мире, где фамилия значит больше клятв, одна случайная встреча переворачивает хрупкое перемирие. Полный перевод доступен за 10 дней до публикации в канале.',
    chapters: [
      {
        title: 'Глава 1. Тишина перед бурей',
        freePreview: true,
        text: 'Дождь стучал по панорамным окнам особняка, размывая огни ночного города в мягкие розовые блики. Она знала, что переступать этот порог было ошибкой, но отступать уже поздно.\n\n«Ты опоздала», — голос прозвучал из полумрака раньше, чем она успела рассмотреть его силуэт. В этой комнате каждый шаг имел цену, и сегодня счёт был выставлен именно ей.',
      },
      {
        title: 'Глава 2. Сделка на рассвете',
        freePreview: false,
        text: 'Утренний туман ещё держался над садом, когда на столе появился запечатанный конверт. Внутри лежал ключ и короткая записка: «Десять дней. Ни минутой больше».\n\nОна сжала плотную бумагу в пальцах, понимая, что правила игры только что изменились навсегда.',
      },
      {
        title: 'Глава 3. Цена молчания',
        freePreview: false,
        text: 'За закрытыми дверями кабинета никто не повышал голоса — самые опасные решения всегда принимаются шёпотом. Он взглянул на часы и едва заметно усмехнулся: время работало против них обоих.',
      },
    ],
  },
  {
    id: 'book-feel-it-all',
    title: 'Почувствуй это всё',
    author: 'Молли Гоинс',
    genre: 'Маленький город • Слоубёрн',
    price: 250,
    cover: '',
    releaseAt: Date.now() + 4 * 24 * 60 * 60 * 1000, // через 4 дня
    blurb:
      'Возвращение в Астер-Крик должно было стать тихой передышкой, но старые письма и человек, которого она поклялась забыть, меняют все планы.',
    chapters: [
      {
        title: 'Глава 1. Дорога в Астер-Крик',
        freePreview: true,
        text: 'Вывеска на въезде в городок выцвела ещё прошлым летом, но запах сосен и свежего кофе из угловой пекарни остался точно таким же.\n\nОна припарковала машину у старого крыльца и сделала глубокий вдох. Десять месяцев тишины закончились в ту секунду, когда открылась дверь соседнего дома.',
      },
      {
        title: 'Глава 2. Оставленные ключи',
        freePreview: false,
        text: 'На деревянной полке в прихожей до сих пор лежала связка с потёртым брелоком. Он не стал ничего убирать — словно знал, что однажды ей придётся вернуться.',
      },
    ],
  },
  {
    id: 'book-velvet-letters',
    title: 'Письма в бархатном переплёте',
    author: 'Амели Росс',
    genre: 'Романтика • Бесплатно',
    price: 0,
    cover: '',
    releaseAt: Date.now() - 2 * 24 * 60 * 60 * 1000, // уже в общем доступе
    blurb:
      'Книга уже вышла в общий доступ в канале — можно читать полностью прямо здесь, чтобы оценить удобство встроенной читалки.',
    chapters: [
      {
        title: 'Глава 1. Букинистическая лавка',
        freePreview: true,
        text: 'Между страницами старого романа лежала открытка без марки и адреса. Почерк был стремительным, чуть наклонным — будто автор боялся не успеть дописать последнюю строчку до отправления поезда.',
      },
    ],
  },
];

// Глобальное состояние
const state = {
  tg: null,
  user: {
    id: null,
    username: '',
    firstName: 'Читатель',
    lastName: '',
    photoUrl: '',
  },
  isAdmin: false,
  activeTab: 'catalog',
  filter: 'all',
  search: '',
  books: [],
  orders: [],
  settings: {
    prodamusUrl: 'https://your-shop.payform.ru/',
    demoMode: true,
  },
  selectedBookId: null,
  checkoutDiscount: 0,
  reader: {
    bookId: null,
    chapterIndex: 0,
    fontSize: 16,
    theme: 'theme-soft',
  },
};

/* ==================== 1. ИНИЦИАЛИЗАЦИЯ TELEGRAM MINI APP ==================== */
function initTelegram() {
  const tg = window.Telegram?.WebApp || null;
  state.tg = tg;

  if (tg) {
    tg.ready();
    tg.expand();

    // Отключаем закрытие приложения свайпом вниз (важно для скролла читалки и модалок)
    if (typeof tg.disableVerticalSwipes === 'function') {
      tg.disableVerticalSwipes();
    }

    // Синхронизируем цвет системной шапки Telegram с палитрой Soft Pink
    if (typeof tg.setHeaderColor === 'function') {
      tg.setHeaderColor('#FBD6E8');
    }
    if (typeof tg.setBackgroundColor === 'function') {
      tg.setBackgroundColor('#FEF1F7');
    }

    // Получаем данные текущего пользователя Telegram
    const tgUser = tg.initDataUnsafe?.user;
    if (tgUser) {
      state.user = {
        id: tgUser.id,
        username: (tgUser.username || '').replace(/^@/, '').trim(),
        firstName: tgUser.first_name || 'Читатель',
        lastName: tgUser.last_name || '',
        photoUrl: tgUser.photo_url || '',
      };
    }

    // Обработка нативной кнопки "Назад" в Telegram
    tg.BackButton.onClick(handleBackButton);
  }

  // Строгая проверка прав администратора: только @aennaea
  state.isAdmin = state.user.username.toLowerCase() === ADMIN_USERNAME;
}

function haptic(type = 'light') {
  try {
    const hf = state.tg?.HapticFeedback;
    if (!hf) return;
    if (type === 'success' || type === 'error' || type === 'warning') {
      hf.notificationOccurred(type);
    } else {
      hf.impactOccurred(type);
    }
  } catch (_) {}
}

function syncBackButton() {
  const tg = state.tg;
  if (!tg?.BackButton) return;

  const hasOverlay =
    !document.getElementById('checkout-modal').classList.contains('hidden') ||
    !document.getElementById('reader-view').classList.contains('hidden') ||
    !document.getElementById('book-modal').classList.contains('hidden');

  if (hasOverlay || state.activeTab !== 'catalog') {
    tg.BackButton.show();
  } else {
    tg.BackButton.hide();
  }
}

function handleBackButton() {
  haptic('light');
  if (!document.getElementById('checkout-modal').classList.contains('hidden')) {
    closeCheckoutModal();
    return;
  }
  if (!document.getElementById('reader-view').classList.contains('hidden')) {
    closeReader();
    return;
  }
  if (!document.getElementById('book-modal').classList.contains('hidden')) {
    closeBookModal();
    return;
  }
  if (state.activeTab !== 'catalog') {
    switchTab('catalog');
  }
}

/* ==================== 2. ЗАГРУЗКА И ХРАНЕНИЕ ДАННЫХ ==================== */
async function loadData() {
  // Настройки Prodamus
  const savedSettings = localStorage.getItem(STORAGE_KEYS.settings);
  if (savedSettings) {
    try {
      state.settings = { ...state.settings, ...JSON.parse(savedSettings) };
    } catch (_) {}
  }

  // Настройки читалки
  const savedReader = localStorage.getItem(STORAGE_KEYS.readerPrefs);
  if (savedReader) {
    try {
      const prefs = JSON.parse(savedReader);
      state.reader.fontSize = prefs.fontSize || 16;
      state.reader.theme = prefs.theme || 'theme-soft';
    } catch (_) {}
  }

  // Заказы / выданные доступы
  const savedOrders = localStorage.getItem(STORAGE_KEYS.orders);
  if (savedOrders) {
    try {
      state.orders = JSON.parse(savedOrders);
    } catch (_) {
      state.orders = [];
    }
  }

  // Книги: сначала пробуем локальные изменения, затем ./books.json с GitHub, затем DEFAULT_BOOKS
  const savedBooks = localStorage.getItem(STORAGE_KEYS.books);
  if (savedBooks) {
    try {
      state.books = JSON.parse(savedBooks);
      return;
    } catch (_) {}
  }

  try {
    const res = await fetch('./books.json', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json) && json.length) {
        state.books = json;
        return;
      }
    }
  } catch (_) {}

  state.books = DEFAULT_BOOKS;
}

function saveBooks() {
  localStorage.setItem(STORAGE_KEYS.books, JSON.stringify(state.books));
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
}

/* ==================== 3. ДОСТУП К КНИГАМ И ТАЙМЕРЫ ==================== */
function isBookReleased(book) {
  return !book.releaseAt || book.releaseAt <= Date.now() || Number(book.price) === 0;
}

function hasAccessToBook(book) {
  if (state.isAdmin) return true; // @aennaea может проверять все книги в читалке
  if (isBookReleased(book)) return true;

  const currentUsername = state.user.username.toLowerCase();
  const currentId = state.user.id ? String(state.user.id) : null;

  return state.orders.some((order) => {
    if (order.bookId !== book.id || order.status !== 'paid') return false;
    const matchUsername =
      currentUsername && order.username && order.username.toLowerCase() === currentUsername;
    const matchId = currentId && order.tgId && String(order.tgId) === currentId;
    const matchLocalGuest = !currentId && !currentUsername && order.tgId === 'guest';
    return matchUsername || matchId || matchLocalGuest;
  });
}

function formatCountdown(releaseAt) {
  const diff = releaseAt - Date.now();
  if (diff <= 0) return 'В общем доступе';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);

  if (days > 0) return `${days}д ${hours}ч до выхода`;
  return `${hours}ч ${mins}м до выхода`;
}

/* ==================== 4. НАВИГАЦИЯ ПО ВКЛАДКАМ ==================== */
function switchTab(tabName) {
  // Защита админ-вкладки от неавторизованного перехода
  if (tabName === 'admin' && !state.isAdmin) {
    showToast('Доступ только для администратора @aennaea');
    return;
  }

  state.activeTab = tabName;
  haptic('light');

  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  const target = document.getElementById(`view-${tabName}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  if (tabName === 'library') renderLibrary();
  if (tabName === 'profile') renderProfile();
  if (tabName === 'admin') renderAdmin();

  window.scrollTo({ top: 0, behavior: 'smooth' });
  syncBackButton();
}
window.switchTab = switchTab;

/* ==================== 5. РЕНДЕР КАТАЛОГА, ПОЛКИ, ПРОФИЛЯ ==================== */
function renderProfileAndAdminVisibility() {
  const greeting = document.getElementById('hero-greeting');
  const displayName = state.user.firstName || 'Читатель';
  greeting.textContent = state.user.username
    ? `Привет, ${displayName} (@${state.user.username})`
    : `Привет, ${displayName}`;

  // Открываем UI админки исключительно для @aennaea
  const adminNavBtn = document.getElementById('nav-admin-btn');
  const adminShortcut = document.getElementById('profile-admin-shortcut');
  adminNavBtn.classList.toggle('hidden', !state.isAdmin);
  adminShortcut.classList.toggle('hidden', !state.isAdmin);
}

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  const query = state.search.trim().toLowerCase();

  const filtered = state.books.filter((book) => {
    const owned = hasAccessToBook(book);
    const released = isBookReleased(book);

    if (state.filter === 'early' && released) return false;
    if (state.filter === 'owned' && !owned) return false;
    if (state.filter === 'free' && !released) return false;

    if (query) {
      const hay = `${book.title} ${book.author} ${book.genre}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  document.getElementById('hero-count').textContent = `${filtered.length} ${pluralizeBooks(filtered.length)}`;

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="glass-card empty-card" style="grid-column: 1 / -1;">
        <h3>Ничего не найдено</h3>
        <p>Попробуйте изменить фильтр или поисковый запрос.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((book) => {
      const owned = hasAccessToBook(book);
      const released = isBookReleased(book);

      let badgeHtml = `<span class="cover-badge badge-early">Ранний доступ</span>`;
      if (released) {
        badgeHtml = `<span class="cover-badge badge-free">Открыто</span>`;
      } else if (owned) {
        badgeHtml = `<span class="cover-badge badge-owned">Доступ открыт</span>`;
      }

      const coverHtml = book.cover
        ? `<img class="book-cover-img" src="${escapeHtml(book.cover)}" alt="${escapeHtml(book.title)}" loading="lazy" />`
        : `<div class="cover-fallback"><strong>${escapeHtml(book.title)}</strong></div>`;

      return `
        <article class="book-card" onclick="openBookModal('${book.id}')">
          <div class="book-cover-wrap">
            ${coverHtml}
            ${badgeHtml}
          </div>
          <h3 class="book-card-title">${escapeHtml(book.title)}</h3>
          <p class="book-card-author">${escapeHtml(book.author)}</p>
          <div class="book-card-footer">
            <span class="countdown-pill" data-release="${book.releaseAt || 0}">
              ${formatCountdown(book.releaseAt)}
            </span>
            <span class="price-tag">${released ? '0 ₽' : owned ? '✓' : `${book.price} ₽`}</span>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderLibrary() {
  const list = document.getElementById('library-list');
  const empty = document.getElementById('library-empty');
  const ownedBooks = state.books.filter((b) => hasAccessToBook(b));

  if (!ownedBooks.length) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  list.innerHTML = ownedBooks
    .map((book) => {
      const thumb = book.cover
        ? `<img class="library-thumb" src="${escapeHtml(book.cover)}" alt="" />`
        : `<div class="library-thumb"></div>`;

      return `
        <div class="glass-card library-row" onclick="openReader('${book.id}', 0)">
          ${thumb}
          <div class="library-meta">
            <h3>${escapeHtml(book.title)}</h3>
            <p class="muted-label">${escapeHtml(book.author)} • ${book.chapters.length} гл.</p>
          </div>
          <button class="btn-dark">Читать</button>
        </div>
      `;
    })
    .join('');
}

function renderProfile() {
  const avatar = document.getElementById('profile-avatar');
  const fullName = `${state.user.firstName} ${state.user.lastName}`.trim() || 'Читатель';

  if (state.user.photoUrl) {
    avatar.innerHTML = `<img src="${escapeHtml(state.user.photoUrl)}" alt="" />`;
  } else {
    avatar.textContent = fullName.slice(0, 2).toUpperCase();
  }

  document.getElementById('profile-name').textContent = fullName;
  document.getElementById('profile-username').textContent = state.user.username
    ? `@${state.user.username}`
    : 'Запущено вне Telegram';
  document.getElementById('profile-id').textContent = `Telegram ID: ${state.user.id || 'локальный просмотр'}`;

  const roleBadge = document.getElementById('profile-role-badge');
  roleBadge.textContent = state.isAdmin ? 'Администратор' : 'Читатель';
  roleBadge.classList.toggle('admin', state.isAdmin);

  const ownedCount = state.books.filter((b) => hasAccessToBook(b)).length;
  document.getElementById('profile-books-count').textContent = ownedCount;
}

/* ==================== 6. КАРТОЧКА КНИГИ ==================== */
function openBookModal(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;

  state.selectedBookId = bookId;
  haptic('light');

  const owned = hasAccessToBook(book);
  const released = isBookReleased(book);

  const coverHtml = book.cover
    ? `<img class="detail-cover" src="${escapeHtml(book.cover)}" alt="${escapeHtml(book.title)}" />`
    : `<div class="detail-cover cover-fallback"><strong>${escapeHtml(book.title)}</strong></div>`;

  const chaptersHtml = book.chapters
    .map((ch, idx) => {
      const canOpen = owned || ch.freePreview;
      return `
        <div class="chapter-row ${canOpen ? '' : 'locked'}"
             onclick="${canOpen ? `openReader('${book.id}', ${idx})` : `openCheckoutModal('${book.id}')`}">
          <span>${escapeHtml(ch.title)}</span>
          <span>${canOpen ? (ch.freePreview && !owned ? 'Ознакомит. →' : 'Читать →') : '🔒'}</span>
        </div>
      `;
    })
    .join('');

  const ctaHtml = owned
    ? `<button class="btn-bordeaux full-width" onclick="openReader('${book.id}', 0)">Читать книгу</button>`
    : `<button class="btn-bordeaux full-width" onclick="openCheckoutModal('${book.id}')">
         Открыть ранний доступ — ${book.price} ₽
       </button>`;

  document.getElementById('book-modal-content').innerHTML = `
    <div class="detail-hero">
      ${coverHtml}
      <div class="detail-meta">
        <h2>${escapeHtml(book.title)}</h2>
        <p class="muted-label">${escapeHtml(book.author)}</p>
        <span class="detail-genre">${escapeHtml(book.genre || 'Перевод')}</span>
      </div>
    </div>

    <div class="detail-countdown-box">
      <span class="muted-label">${released ? 'Статус публикации' : 'До выхода в общий канал'}</span>
      <strong data-release="${book.releaseAt || 0}">${formatCountdown(book.releaseAt)}</strong>
    </div>

    <p class="detail-blurb">${escapeHtml(book.blurb)}</p>

    <h3 style="font-size:15px; margin-bottom:10px;">Оглавление (${book.chapters.length})</h3>
    <div class="chapter-preview-list">${chaptersHtml}</div>

    ${ctaHtml}
  `;

  document.getElementById('book-modal').classList.remove('hidden');
  syncBackButton();
}
window.openBookModal = openBookModal;

function closeBookModal() {
  document.getElementById('book-modal').classList.add('hidden');
  syncBackButton();
}
window.closeBookModal = closeBookModal;

/* ==================== 7. ОПЛАТА ЧЕРЕЗ PRODAMUS ==================== */
function openCheckoutModal(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;

  state.selectedBookId = bookId;
  state.checkoutDiscount = 0;

  document.getElementById('checkout-book-title').textContent = book.title;
  document.getElementById('checkout-price').textContent = `${book.price} ₽`;
  document.getElementById('checkout-final-price').textContent = `${book.price} ₽`;
  document.getElementById('promo-input').value = '';
  document.getElementById('promo-msg').textContent = '';
  document.getElementById('checkout-demo-badge').classList.toggle('hidden', !state.settings.demoMode);

  document.getElementById('checkout-modal').classList.remove('hidden');
  haptic('light');
  syncBackButton();
}
window.openCheckoutModal = openCheckoutModal;

function closeCheckoutModal() {
  document.getElementById('checkout-modal').classList.add('hidden');
  syncBackButton();
}
window.closeCheckoutModal = closeCheckoutModal;

function applyPromo() {
  const book = state.books.find((b) => b.id === state.selectedBookId);
  if (!book) return;

  const code = document.getElementById('promo-input').value.trim().toUpperCase();
  const msg = document.getElementById('promo-msg');

  if (code === 'EARLY10') {
    state.checkoutDiscount = 0.1;
    const finalPrice = Math.round(book.price * 0.9);
    document.getElementById('checkout-final-price').textContent = `${finalPrice} ₽`;
    msg.textContent = 'Промокод применён: скидка 10%!';
    haptic('success');
  } else {
    state.checkoutDiscount = 0;
    document.getElementById('checkout-final-price').textContent = `${book.price} ₽`;
    msg.textContent = 'Промокод не найден. Попробуйте EARLY10';
    haptic('error');
  }
}

function buildProdamusLink(book, finalPrice) {
  const baseUrl = (state.settings.prodamusUrl || 'https://your-shop.payform.ru/').trim();
  const orderId = `VP-${Date.now()}-${state.user.id || 'guest'}`;

  const params = new URLSearchParams({
    do: 'pay',
    order_id: orderId,
    customer_extra: `tg_id:${state.user.id || 'unknown'}|username:@${state.user.username || 'none'}|book:${book.id}`,
    'products[0][name]': `Ранний доступ: ${book.title}`,
    'products[0][price]': String(finalPrice),
    'products[0][quantity]': '1',
    'products[0][sku]': book.id,
  });

  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}${params.toString()}`;
}

function handleProdamusPay() {
  const book = state.books.find((b) => b.id === state.selectedBookId);
  if (!book) return;

  const finalPrice = Math.round(book.price * (1 - state.checkoutDiscount));

  if (state.settings.demoMode) {
    // Мгновенная демо-оплата для тестирования без реального списания
    state.orders.unshift({
      id: `ORD-${Date.now().toString().slice(-5)}`,
      bookId: book.id,
      bookTitle: book.title,
      username: state.user.username || 'guest',
      tgId: state.user.id ? String(state.user.id) : 'guest',
      amount: finalPrice,
      status: 'paid',
      method: 'Prodamus (демо)',
      createdAt: new Date().toLocaleString('ru-RU'),
    });
    saveOrders();

    haptic('success');
    closeCheckoutModal();
    closeBookModal();
    renderCatalog();
    showToast(`Доступ к «${book.title}» открыт!`);
    setTimeout(() => openReader(book.id, 0), 350);
    return;
  }

  // Боевой переход на форму Prodamus через tg.openLink (чтобы работали СБП и банковские приложения)
  const payUrl = buildProdamusLink(book, finalPrice);
  if (state.tg && typeof state.tg.openLink === 'function') {
    state.tg.openLink(payUrl, { try_instant_view: false });
  } else {
    window.open(payUrl, '_blank', 'noopener');
  }
  showToast('Открываем защищённую форму Prodamus...');
}

/* ==================== 8. ВСТРОЕННАЯ ЧИТАЛКА ==================== */
function openReader(bookId, chapterIndex = 0) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;

  const chapter = book.chapters[chapterIndex] || book.chapters[0];
  if (!chapter) return;

  if (!hasAccessToBook(book) && !chapter.freePreview) {
    openCheckoutModal(bookId);
    return;
  }

  state.reader.bookId = bookId;
  state.reader.chapterIndex = chapterIndex;

  const overlay = document.getElementById('reader-view');
  overlay.classList.remove('hidden');
  applyReaderTheme(state.reader.theme);

  document.getElementById('reader-book-title').textContent = book.title;
  document.getElementById('reader-chapter-title').textContent = chapter.title;

  // Селектор глав
  const select = document.getElementById('reader-chapters-select');
  select.innerHTML = book.chapters
    .map((ch, idx) => {
      const unlocked = hasAccessToBook(book) || ch.freePreview;
      return `<option value="${idx}" ${idx === chapterIndex ? 'selected' : ''}>
        ${unlocked ? '' : '🔒 '}${escapeHtml(ch.title)}
      </option>`;
    })
    .join('');

  // Текст главы
  const article = document.getElementById('reader-content');
  article.style.fontSize = `${state.reader.fontSize}px`;
  article.innerHTML = chapter.text
    .split(/\n+/)
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');

  // Персональный водяной знак (защита от скриншотов)
  const wm = state.user.username
    ? `@${state.user.username} • ID ${state.user.id || ''}`
    : 'Velvet Pages • Ранний доступ';
  document.getElementById('reader-watermark').textContent = wm;

  // Кнопки переключения глав
  document.getElementById('reader-prev-btn').disabled = chapterIndex <= 0;
  document.getElementById('reader-next-btn').disabled = chapterIndex >= book.chapters.length - 1;

  document.querySelector('.reader-body-wrap').scrollTop = 0;
  haptic('light');
  syncBackButton();
}
window.openReader = openReader;

function closeReader() {
  document.getElementById('reader-view').classList.add('hidden');
  syncBackButton();
}
window.closeReader = closeReader;

function applyReaderTheme(themeName) {
  state.reader.theme = themeName;
  const overlay = document.getElementById('reader-view');
  overlay.classList.remove('theme-soft', 'theme-cream', 'theme-dark');
  overlay.classList.add(themeName);

  document.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.theme === themeName);
  });

  localStorage.setItem(
    STORAGE_KEYS.readerPrefs,
    JSON.stringify({ fontSize: state.reader.fontSize, theme: state.reader.theme })
  );
}

/* ==================== 9. ПАНЕЛЬ АДМИНИСТРАТОРА (@aennaea) ==================== */
function renderAdmin() {
  if (!state.isAdmin) return;

  const totalRevenue = state.orders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
  document.getElementById('kpi-revenue').textContent = `${totalRevenue} ₽`;
  document.getElementById('kpi-orders').textContent = state.orders.length;
  document.getElementById('kpi-books').textContent = state.books.length;

  document.getElementById('prodamus-url-input').value = state.settings.prodamusUrl;
  document.getElementById('prodamus-demo-toggle').checked = Boolean(state.settings.demoMode);

  // Селектор книг для ручной выдачи доступа
  const select = document.getElementById('grant-book-select');
  select.innerHTML = state.books
    .map((b) => `<option value="${b.id}">${escapeHtml(b.title)} (${b.price} ₽)</option>`)
    .join('');

  // Список книг
  const booksList = document.getElementById('admin-books-list');
  booksList.innerHTML = state.books
    .map(
      (b) => `
      <div class="admin-item">
        <div class="admin-item-meta">
          <strong>${escapeHtml(b.title)}</strong>
          <span>${escapeHtml(b.author)} • ${b.price} ₽ • ${formatCountdown(b.releaseAt)}</span>
        </div>
        <button class="btn-danger-sm" onclick="deleteBook('${b.id}')">Удалить</button>
      </div>`
    )
    .join('');

  // Список заказов
  const ordersList = document.getElementById('admin-orders-list');
  if (!state.orders.length) {
    ordersList.innerHTML = `<p class="muted-label">Покупок пока нет.</p>`;
  } else {
    ordersList.innerHTML = state.orders
      .map(
        (o) => `
        <div class="admin-item">
          <div class="admin-item-meta">
            <strong>@${escapeHtml(o.username)} — ${escapeHtml(o.bookTitle)}</strong>
            <span>${o.amount} ₽ • ${escapeHtml(o.method)} • ${escapeHtml(o.createdAt)}</span>
          </div>
        </div>`
      )
      .join('');
  }
}

function handleAddBook(e) {
  e.preventDefault();
  if (!state.isAdmin) return;

  const title = document.getElementById('new-title').value.trim();
  const author = document.getElementById('new-author').value.trim();
  const price = Number(document.getElementById('new-price').value) || 0;
  const days = Number(document.getElementById('new-days').value) || 0;
  const genre = document.getElementById('new-genre').value.trim() || 'Перевод';
  const cover = document.getElementById('new-cover').value.trim();
  const blurb = document.getElementById('new-blurb').value.trim() || 'Ранний доступ за 10 дней до выхода в канале.';
  const chapterText =
    document.getElementById('new-chapter').value.trim() ||
    'Текст первой главы будет добавлен администратором.';

  const newBook = {
    id: `book-${Date.now()}`,
    title,
    author,
    genre,
    price,
    cover,
    releaseAt: days > 0 ? Date.now() + days * 24 * 60 * 60 * 1000 : Date.now() - 1000,
    blurb,
    chapters: [{ title: 'Глава 1', freePreview: false, text: chapterText }],
  };

  state.books.unshift(newBook);
  saveBooks();
  e.target.reset();

  haptic('success');
  renderCatalog();
  renderAdmin();
  showToast('Книга добавлена! Экспортируйте books.json для GitHub.');
}

function deleteBook(bookId) {
  if (!state.isAdmin) return;
  state.books = state.books.filter((b) => b.id !== bookId);
  saveBooks();
  haptic('warning');
  renderCatalog();
  renderAdmin();
  showToast('Книга удалена из каталога');
}
window.deleteBook = deleteBook;

function handleGrantAccess() {
  if (!state.isAdmin) return;
  const rawUser = document.getElementById('grant-username').value.replace(/^@/, '').trim();
  const bookId = document.getElementById('grant-book-select').value;
  const book = state.books.find((b) => b.id === bookId);

  if (!rawUser || !book) {
    showToast('Укажите Telegram-ник читателя');
    return;
  }

  state.orders.unshift({
    id: `MAN-${Date.now().toString().slice(-5)}`,
    bookId: book.id,
    bookTitle: book.title,
    username: rawUser,
    tgId: '',
    amount: 0,
    status: 'paid',
    method: 'Ручная выдача',
    createdAt: new Date().toLocaleString('ru-RU'),
  });
  saveOrders();

  document.getElementById('grant-username').value = '';
  haptic('success');
  renderAdmin();
  showToast(`Доступ к «${book.title}» выдан @${rawUser}`);
}

function copyBooksJson() {
  if (!state.isAdmin) return;
  const jsonStr = JSON.stringify(state.books, null, 2);
  navigator.clipboard
    .writeText(jsonStr)
    .then(() => {
      haptic('success');
      showToast('books.json скопирован в буфер обмена');
    })
    .catch(() => showToast('Не удалось скопировать — используйте скачивание'));
}

function downloadBooksJson() {
  if (!state.isAdmin) return;
  const blob = new Blob([JSON.stringify(state.books, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'books.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Файл books.json скачан');
}

/* ==================== 10. УТИЛИТЫ И ОБРАБОТЧИКИ ==================== */
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pluralizeBooks(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'книга';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'книги';
  return 'книг';
}

function bindEvents() {
  // Нижнее меню
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Поиск и фильтры
  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderCatalog();
  });

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      haptic('light');
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.filter = chip.dataset.filter;
      renderCatalog();
    });
  });

  // Закрытие карточки по клику на фон
  document.getElementById('book-modal-backdrop').addEventListener('click', closeBookModal);

  // Оплата Prodamus
  document.getElementById('apply-promo-btn').addEventListener('click', applyPromo);
  document.getElementById('pay-prodamus-btn').addEventListener('click', handleProdamusPay);

  // Читалка
  document.getElementById('reader-chapters-select').addEventListener('change', (e) => {
    openReader(state.reader.bookId, Number(e.target.value));
  });

  document.getElementById('reader-prev-btn').addEventListener('click', () => {
    if (state.reader.chapterIndex > 0) {
      openReader(state.reader.bookId, state.reader.chapterIndex - 1);
    }
  });

  document.getElementById('reader-next-btn').addEventListener('click', () => {
    const book = state.books.find((b) => b.id === state.reader.bookId);
    if (book && state.reader.chapterIndex < book.chapters.length - 1) {
      openReader(state.reader.bookId, state.reader.chapterIndex + 1);
    }
  });

  document.getElementById('font-dec-btn').addEventListener('click', () => {
    state.reader.fontSize = Math.max(13, state.reader.fontSize - 1);
    document.getElementById('reader-content').style.fontSize = `${state.reader.fontSize}px`;
    localStorage.setItem(
      STORAGE_KEYS.readerPrefs,
      JSON.stringify({ fontSize: state.reader.fontSize, theme: state.reader.theme })
    );
  });

  document.getElementById('font-inc-btn').addEventListener('click', () => {
    state.reader.fontSize = Math.min(24, state.reader.fontSize + 1);
    document.getElementById('reader-content').style.fontSize = `${state.reader.fontSize}px`;
    localStorage.setItem(
      STORAGE_KEYS.readerPrefs,
      JSON.stringify({ fontSize: state.reader.fontSize, theme: state.reader.theme })
    );
  });

  document.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      haptic('light');
      applyReaderTheme(dot.dataset.theme);
    });
  });

  // Админка
  document.getElementById('admin-add-form').addEventListener('submit', handleAddBook);
  document.getElementById('grant-btn').addEventListener('click', handleGrantAccess);
  document.getElementById('copy-json-btn').addEventListener('click', copyBooksJson);
  document.getElementById('export-json-btn').addEventListener('click', downloadBooksJson);
  document.getElementById('save-settings-btn').addEventListener('click', () => {
    if (!state.isAdmin) return;
    state.settings.prodamusUrl = document.getElementById('prodamus-url-input').value.trim();
    state.settings.demoMode = document.getElementById('prodamus-demo-toggle').checked;
    saveSettings();
    haptic('success');
    showToast('Настройки Prodamus сохранены');
  });

  // Живое обновление таймеров раз в минуту
  setInterval(() => {
    document.querySelectorAll('[data-release]').forEach((el) => {
      const ts = Number(el.dataset.release);
      if (ts) el.textContent = formatCountdown(ts);
    });
  }, 60000);
}

/* ==================== СТАРТ ПРИЛОЖЕНИЯ ==================== */
(async function bootstrap() {
  initTelegram();
  await loadData();
  bindEvents();
  renderProfileAndAdminVisibility();
  renderCatalog();
  syncBackButton();
})();
