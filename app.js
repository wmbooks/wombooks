document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    if (tg) {
        tg.expand();
        if (tg.requestFullscreen) {
            tg.requestFullscreen();
        }
    }

    const ACCESS_SESSION_KEY = 'wombooks_access_session_v1';
    const BOOKS_STORE_KEY = 'wombooks_catalog_books_v1';
    const SAVED_STORE_KEY = 'wombooks_saved_books_v1';
    const READ_STORE_KEY = 'wombooks_read_books_v1';
    const APPEARANCE_STORE_KEY = 'wombooks_appearance_settings_v1';

    const READER_PASSWORD = 'wmbooks';
    const ADMIN_PASSWORD = 'wmadmin';
    const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQofE7L59iFriQgwIJ-P0MclqfZ2QhBHR-zbk6FgaaZ7VSJ_dmtv823zjZkXBRWDodnCJ11B_Pa1oPc/pub?output=csv';

    const DEFAULT_APPEARANCE = {
        gateImage: '',
        gateTitle: 'WOMBOOKS',
        gateSubtitle: 'Закрытая библиотека переводов и новинок',
        gateFooter: 'Ключ доступа выдается администратором канала.',
        recentTitle: 'Недавно добавленное',
        upcomingTitle: 'Скоро появится',
        translationNote: 'Книга находится в переводе и пока недоступна для скачивания.',
        disclaimerText: 'Данное сообщество, как и все материалы в нем, не преследует за собой коммерческой выгоды.\nЛюбая публикация материалов без ссылки на телеграм-канал переводчика строго запрещена.',
        accentColor: '#D673AB',
        cardRadius: 16
    };

    const heartEmpty = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const heartFilled = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const arrowRightSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    const moonSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    const sunSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

    let toastTimeout;
    window.showToast = function(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.innerText = message;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    };

    function loadAppearanceSettings() {
        try {
            const raw = localStorage.getItem(APPEARANCE_STORE_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return { ...DEFAULT_APPEARANCE, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
        } catch (e) {
            return { ...DEFAULT_APPEARANCE };
        }
    }

    let appearance = loadAppearanceSettings();

    const gateHeroImage = document.getElementById('gate-hero-image');
    const gateTitleEl = document.getElementById('gate-title');
    const gateSubtitleEl = document.getElementById('gate-subtitle');
    const gateFooterNoteEl = document.getElementById('gate-footer-note');
    const disclaimerTextContentEl = document.getElementById('disclaimer-text-content');
    const recentSectionTitleEl = document.getElementById('recent-section-title');
    const upcomingSectionTitleEl = document.getElementById('upcoming-section-title');
    const detailsTranslationNoteEl = document.getElementById('details-translation-note');

    const cfgGateImageFile = document.getElementById('cfg-gate-image-file');
    const cfgGateImageUrl = document.getElementById('cfg-gate-image-url');
    const cfgGateImagePreview = document.getElementById('cfg-gate-image-preview');
    const cfgClearGateImageBtn = document.getElementById('cfg-clear-gate-image-btn');
    const cfgGateTitle = document.getElementById('cfg-gate-title');
    const cfgGateSubtitle = document.getElementById('cfg-gate-subtitle');
    const cfgGateFooter = document.getElementById('cfg-gate-footer');
    const cfgRecentTitle = document.getElementById('cfg-recent-title');
    const cfgUpcomingTitle = document.getElementById('cfg-upcoming-title');
    const cfgTranslationNote = document.getElementById('cfg-translation-note');
    const cfgDisclaimerText = document.getElementById('cfg-disclaimer-text');
    const cfgAccentColor = document.getElementById('cfg-accent-color');
    const cfgAccentHex = document.getElementById('cfg-accent-hex');
    const cfgCardRadius = document.getElementById('cfg-card-radius');
    const adminAppearanceForm = document.getElementById('admin-appearance-form');
    const adminAppearanceStatus = document.getElementById('admin-appearance-status');
    const resetAppearanceBtn = document.getElementById('reset-appearance-btn');

    function isValidHex(val) {
        return /^#[0-9A-Fa-f]{6}$/.test(String(val || '').trim());
    }

    function applyAppearanceToUI() {
        const accent = isValidHex(appearance.accentColor) ? appearance.accentColor.trim() : DEFAULT_APPEARANCE.accentColor;
        const radiusNum = Math.min(28, Math.max(4, Number(appearance.cardRadius) || 16));

        document.documentElement.style.setProperty('--main-pink', accent);
        document.documentElement.style.setProperty('--shadow-pink', accent);
        document.documentElement.style.setProperty('--card-radius', `${radiusNum}px`);

        if (gateTitleEl) {
            gateTitleEl.textContent = appearance.gateTitle || '';
            gateTitleEl.style.display = appearance.gateTitle ? 'block' : 'none';
        }
        if (gateSubtitleEl) {
            gateSubtitleEl.textContent = appearance.gateSubtitle || '';
            gateSubtitleEl.style.display = appearance.gateSubtitle ? 'block' : 'none';
        }
        if (gateFooterNoteEl) {
            gateFooterNoteEl.textContent = appearance.gateFooter || '';
            gateFooterNoteEl.style.display = appearance.gateFooter ? 'block' : 'none';
        }
        if (gateHeroImage) {
            if (appearance.gateImage) {
                gateHeroImage.src = appearance.gateImage;
                gateHeroImage.style.display = 'block';
            } else {
                gateHeroImage.removeAttribute('src');
                gateHeroImage.style.display = 'none';
            }
        }
        if (recentSectionTitleEl) {
            recentSectionTitleEl.textContent = appearance.recentTitle || 'Недавно добавленное';
        }
        if (upcomingSectionTitleEl) {
            upcomingSectionTitleEl.textContent = appearance.upcomingTitle || 'Скоро появится';
        }
        if (detailsTranslationNoteEl) {
            detailsTranslationNoteEl.textContent = appearance.translationNote || DEFAULT_APPEARANCE.translationNote;
        }
        if (disclaimerTextContentEl) {
            const lines = String(appearance.disclaimerText || '').split('\n').filter(l => l.trim() !== '');
            if (lines.length) {
                disclaimerTextContentEl.innerHTML = lines.map((line, idx) =>
                    `<p style="${idx === 0 ? 'margin-bottom: 6px;' : ''}">${line}</p>`
                ).join('');
            } else {
                disclaimerTextContentEl.innerHTML = '';
            }
        }
    }

    function syncAppearanceFormInputs() {
        if (cfgGateTitle) cfgGateTitle.value = appearance.gateTitle || '';
        if (cfgGateSubtitle) cfgGateSubtitle.value = appearance.gateSubtitle || '';
        if (cfgGateFooter) cfgGateFooter.value = appearance.gateFooter || '';
        if (cfgRecentTitle) cfgRecentTitle.value = appearance.recentTitle || '';
        if (cfgUpcomingTitle) cfgUpcomingTitle.value = appearance.upcomingTitle || '';
        if (cfgTranslationNote) cfgTranslationNote.value = appearance.translationNote || '';
        if (cfgDisclaimerText) cfgDisclaimerText.value = appearance.disclaimerText || '';

        const accent = isValidHex(appearance.accentColor) ? appearance.accentColor : DEFAULT_APPEARANCE.accentColor;
        if (cfgAccentColor) cfgAccentColor.value = accent;
        if (cfgAccentHex) cfgAccentHex.value = accent;
        if (cfgCardRadius) cfgCardRadius.value = String(appearance.cardRadius || 16);

        const isUrl = appearance.gateImage && /^https?:\/\//i.test(appearance.gateImage);
        if (cfgGateImageUrl) cfgGateImageUrl.value = isUrl ? appearance.gateImage : '';
        if (cfgGateImagePreview) {
            if (appearance.gateImage) {
                cfgGateImagePreview.src = appearance.gateImage;
                cfgGateImagePreview.style.display = 'block';
            } else {
                cfgGateImagePreview.removeAttribute('src');
                cfgGateImagePreview.style.display = 'none';
            }
        }
    }

    applyAppearanceToUI();
    syncAppearanceFormInputs();

    const savedTheme = localStorage.getItem('wombooks_theme');
    const themeBtn = document.getElementById('theme-btn');
    const isDarkInitial = savedTheme === 'dark';

    if (isDarkInitial) {
        document.body.classList.add('dark-theme');
        if (themeBtn) themeBtn.innerHTML = sunSvg;
    } else {
        if (themeBtn) themeBtn.innerHTML = moonSvg;
    }

    if (tg && tg.setHeaderColor) tg.setHeaderColor(isDarkInitial ? '#121212' : '#FFFFFF');
    if (tg && tg.setBackgroundColor) tg.setBackgroundColor(isDarkInitial ? '#121212' : '#FFFFFF');

    const authGate = document.getElementById('auth-gate');
    const mainLibrary = document.getElementById('main-library');
    const adminPanel = document.getElementById('admin-panel');
    const authForm = document.getElementById('auth-form');
    const authPasswordInput = document.getElementById('auth-password-input');
    const authError = document.getElementById('auth-error');

    const recentBooksList = document.getElementById('recent-books-list');
    const upcomingBooksList = document.getElementById('upcoming-books-list');
    const homeCatalogSections = document.getElementById('home-catalog-sections');
    const searchGrid = document.getElementById('search-grid');
    const authorsContainer = document.getElementById('authors-container');
    const standalonesContainer = document.getElementById('standalones-container');
    const searchInput = document.getElementById('main-search-input');
    const searchClearBtn = document.getElementById('search-clear-btn');

    const pageHome = document.getElementById('page-home');
    const pageAll = document.getElementById('page-all');
    const pageProfile = document.getElementById('page-profile');
    const pageDetails = document.getElementById('page-book-details');
    const bottomNav = document.getElementById('bottom-nav');

    const filterAuthors = document.getElementById('filter-authors');
    const filterStandalones = document.getElementById('filter-standalones');
    const navHome = document.getElementById('nav-home');
    const navAll = document.getElementById('nav-all');
    const navProfile = document.getElementById('nav-profile');
    const tabSaved = document.getElementById('tab-saved');
    const tabRead = document.getElementById('tab-read');

    // Элементы панели администратора
    const exitAdminBtn = document.getElementById('exit-admin-btn');
    const adminTabBooks = document.getElementById('admin-tab-books');
    const adminTabAppearance = document.getElementById('admin-tab-appearance');
    const adminBooksTabContent = document.getElementById('admin-books-tab-content');
    const adminAppearanceTabContent = document.getElementById('admin-appearance-tab-content');

    const adminBookForm = document.getElementById('admin-book-form');
    const adminBookStatus = document.getElementById('admin-book-status');
    const adminCoverInput = document.getElementById('admin-cover-input');
    const adminCoverPreview = document.getElementById('admin-cover-preview');
    const adminTitleInput = document.getElementById('admin-title-input');
    const adminAuthorInput = document.getElementById('admin-author-input');
    const adminSeriesMode = document.getElementById('admin-series-mode');
    const adminSeriesFields = document.getElementById('admin-series-fields');
    const adminSeriesNameInput = document.getElementById('admin-series-name-input');
    const adminSeriesNumInput = document.getElementById('admin-series-num-input');
    const adminGalleryInput = document.getElementById('admin-gallery-input');
    const adminGalleryPreview = document.getElementById('admin-gallery-preview');
    const adminTropesInput = document.getElementById('admin-tropes-input');
    const adminWarningsInput = document.getElementById('admin-warnings-input');
    const adminAnnotationInput = document.getElementById('admin-annotation-input');
    const adminBookFileInput = document.getElementById('admin-book-file-input');
    const adminBookFileName = document.getElementById('admin-book-file-name');
    const adminFormStatus = document.getElementById('admin-form-status');
    const adminSaveBookBtn = document.getElementById('admin-save-book-btn');
    const adminEditBanner = document.getElementById('admin-edit-banner');
    const adminEditBannerText = document.getElementById('admin-edit-banner-text');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const adminBooksCount = document.getElementById('admin-books-count');
    const adminBooksList = document.getElementById('admin-books-list');

    let allBooks = [];
    let savedBookIds = JSON.parse(localStorage.getItem(SAVED_STORE_KEY)) || [];
    let readBookIds = JSON.parse(localStorage.getItem(READ_STORE_KEY)) || [];
    let currentProfileTab = 'saved';
    let currentOpenBookId = null;
    let editingBookId = null;
    let uploadedCoverDataUrl = '';
    let uploadedGalleryImages = [];
    let uploadedBookFileName = '';
    let catalogLoaded = false;

    function loadStoredBooks() {
        try {
            const raw = localStorage.getItem(BOOKS_STORE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveStoredBooks(books) {
        localStorage.setItem(BOOKS_STORE_KEY, JSON.stringify(books));
    }

    function showAuthError(msg) {
        if (!authError) return;
        authError.textContent = msg;
        authError.style.display = 'block';
    }

    function hideAuthError() {
        if (!authError) return;
        authError.textContent = '';
        authError.style.display = 'none';
    }

    function showScreen(mode) {
        if (authGate) authGate.style.display = 'none';
        if (mainLibrary) mainLibrary.style.display = 'none';
        if (adminPanel) adminPanel.style.display = 'none';

        if (mode === 'reader') {
            if (mainLibrary) mainLibrary.style.display = 'block';
            ensureCatalogReady();
        } else if (mode === 'admin') {
            if (adminPanel) adminPanel.style.display = 'flex';
            syncAppearanceFormInputs();
            ensureCatalogReady().then(() => {
                renderAdminBooksList();
            });
        } else {
            if (authGate) authGate.style.display = 'flex';
        }
    }

    function parseCSV(str) {
        const arr = [];
        let quote = false;
        for (let row = 0, col = 0, c = 0; c < str.length; c++) {
            const cc = str[c];
            const nc = str[c + 1];
            arr[row] = arr[row] || [];
            arr[row][col] = arr[row][col] || '';
            if (cc === '"' && quote && nc === '"') { arr[row][col] += cc; ++c; continue; }
            if (cc === '"') { quote = !quote; continue; }
            if (cc === ',' && !quote) { ++col; continue; }
            if (cc === '\r' && nc === '\n' && !quote) { ++row; col = 0; ++c; continue; }
            if ((cc === '\n' || cc === '\r') && !quote) { ++row; col = 0; continue; }
            arr[row][col] += cc;
        }

        const headers = arr.length ? arr[0].map(h => String(h || '').trim().toLowerCase()) : [];
        const galleryIdx = headers.indexOf('gallery');
        const statusIdx = headers.indexOf('status');

        const parsedBooks = [];
        for (let i = 1; i < arr.length; i++) {
            if (arr[i].length >= 2 && arr[i][0]) {
                const galleryRaw = galleryIdx !== -1 && arr[i][galleryIdx] ? arr[i][galleryIdx].trim() : '';
                const statusRaw = statusIdx !== -1 && arr[i][statusIdx] ? arr[i][statusIdx].trim().toLowerCase() : '';
                const isUpcoming = statusRaw === 'upcoming' || statusRaw === 'скоро';
                parsedBooks.push({
                    id: arr[i][0].trim(),
                    title: arr[i][1] ? arr[i][1].trim() : 'Без названия',
                    author: arr[i][2] ? arr[i][2].trim() : '',
                    series: arr[i][3] ? arr[i][3].trim() : '',
                    tropes: arr[i][4] ? arr[i][4].trim() : '',
                    annotation: arr[i][5] ? arr[i][5].trim() : '',
                    seriesNumber: arr[i][6] ? arr[i][6].trim() : '',
                    pages: arr[i][7] ? arr[i][7].trim() : '',
                    warnings: arr[i][8] ? arr[i][8].trim() : '',
                    gallery: galleryRaw ? galleryRaw.split(',').map(s => s.trim()).filter(Boolean) : [],
                    status: isUpcoming ? 'upcoming' : 'published',
                    customCoverDataUrl: '',
                    bookFileName: ''
                });
            }
        }
        return parsedBooks;
    }

    async function ensureCatalogReady() {
        const stored = loadStoredBooks();
        if (stored.length) {
            allBooks = stored;
            catalogLoaded = true;
            renderHomeSections();
            renderAuthorsList();
            renderProfileBooks();
            return;
        }

        if (catalogLoaded) return;

        try {
            const response = await fetch(csvUrl);
            const data = await response.text();
            const imported = parseCSV(data);
            allBooks = imported;
            saveStoredBooks(allBooks);
        } catch (err) {
            allBooks = [];
        }

        catalogLoaded = true;
        renderHomeSections();
        renderAuthorsList();
        renderProfileBooks();
    }

    function getCoverSrc(book) {
        if (book.customCoverDataUrl) return book.customCoverDataUrl;
        return `covers/${book.id}.PNG`;
    }

    function formatSeriesLabel(book) {
        const rawSeries = (book.series || '').trim();
        const lower = rawSeries.toLowerCase();
        if (!rawSeries || lower === 'одиночная' || lower === 'одиночные') {
            return 'Одиночная';
        }
        const num = (book.seriesNumber || '').trim();
        if (num) {
            return `${rawSeries}, #${num.replace(/^#/, '')}`;
        }
        return rawSeries;
    }

    function splitCommaList(rawStr) {
        if (!rawStr) return [];
        return rawStr.split(',').map(item => item.trim()).filter(Boolean);
    }

    function createTileCardHTML(book) {
        const isSaved = savedBookIds.includes(book.id);
        const isRead = readBookIds.includes(book.id);
        const isUpcoming = book.status === 'upcoming';

        const iconHtml = isSaved ? heartFilled : heartEmpty;
        const coverClass = isRead ? 'tile-cover-img read-opacity' : 'tile-cover-img';
        const seriesText = formatSeriesLabel(book);
        const statusSubtext = isUpcoming
            ? '<span class="tile-status-tag">Скоро появится</span>'
            : (isRead ? '<span class="tile-status-tag">Прочитано</span>' : '');

        return `
            <div class="book-tile-card" onclick="openBook('${book.id}')">
                <div class="tile-cover-box">
                    <img
                        src="${getCoverSrc(book)}"
                        alt="${book.title}"
                        class="${coverClass}"
                        onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'%23F8EBF0\\'/></svg>'"
                    >
                </div>
                <div class="tile-info-col">
                    <p class="tile-series">${seriesText}</p>
                    <h3 class="tile-title">${book.title}</h3>
                    <p class="tile-author">${book.author || 'Автор'}</p>
                    ${statusSubtext}
                    <button
                        type="button"
                        class="tile-fav-btn"
                        onclick="toggleSaveFromCard(event, this, '${book.id}')"
                        aria-label="Сохранить"
                    >${iconHtml}</button>
                </div>
            </div>
        `;
    }

    function renderBooksGrid3(books, gridElement, emptyText) {
        if (!gridElement) return;
        gridElement.innerHTML = '';
        if (!books.length) {
            gridElement.innerHTML = `<p style="grid-column: 1 / -1; text-align:center; font-size: 12px; color: var(--gray-text); padding: 12px 0;">${emptyText}</p>`;
            return;
        }
        books.forEach((book) => {
            const temp = document.createElement('div');
            temp.innerHTML = createTileCardHTML(book);
            gridElement.appendChild(temp.firstElementChild);
        });
    }

    function renderHomeSections() {
        const publishedBooks = allBooks.filter(b => b.status !== 'upcoming');
        const upcomingBooks = allBooks.filter(b => b.status === 'upcoming');

        const recentBooks = publishedBooks.slice(-3).reverse();
        renderBooksGrid3(recentBooks, recentBooksList, 'Пока нет доступных книг.');
        renderBooksGrid3(upcomingBooks, upcomingBooksList, 'Книг в переводе пока нет.');
    }

    function renderAuthorsList() {
        if (!authorsContainer) return;
        authorsContainer.innerHTML = '';

        const authorsMap = {};
        const authorMaxIndex = {};

        allBooks.forEach((book, index) => {
            if (book.series) {
                const s = book.series.trim().toLowerCase();
                if (s === 'одиночная' || s === 'одиночные') return;
            }
            const author = book.author || 'Неизвестный автор';
            if (!authorsMap[author]) authorsMap[author] = {};
            const series = book.series ? book.series : 'Без серии';
            if (!authorsMap[author][series]) authorsMap[author][series] = [];
            authorsMap[author][series].push(book);

            if (authorMaxIndex[author] === undefined || index > authorMaxIndex[author]) {
                authorMaxIndex[author] = index;
            }
        });

        const allAuthors = Object.keys(authorsMap);
        if (!allAuthors.length) {
            authorsContainer.innerHTML = '<p style="text-align:center; font-size: 12px; color: var(--gray-text);">Авторов пока нет.</p>';
            return;
        }

        const topAuthorsOrder = ['Эмили Рат', 'Лили Голд', 'К.Р. Джейн', 'Оливия Хейл', 'Э. Сальвадор'];
        const fixedAuthors = topAuthorsOrder.filter(a => authorsMap[a]);
        const otherAuthors = allAuthors.filter(a => !topAuthorsOrder.includes(a)).sort((a, b) => authorMaxIndex[b] - authorMaxIndex[a]);

        const renderAuthorItem = (author) => {
            const authorItem = document.createElement('div');
            authorItem.className = 'author-item';
            const authorHeader = document.createElement('div');
            authorHeader.className = 'author-header';
            authorHeader.onclick = function() { toggleAuthor(this); };
            authorHeader.innerHTML = `<span>${author}</span><span class="round-arrow">${arrowRightSvg}</span>`;

            const seriesList = document.createElement('div');
            seriesList.className = 'author-series-list';

            Object.keys(authorsMap[author]).sort().forEach((series) => {
                const seriesItem = document.createElement('div');
                seriesItem.className = 'series-item';
                const seriesHeader = document.createElement('div');
                seriesHeader.className = 'series-header';
                seriesHeader.onclick = function() { toggleSeries(this); };
                seriesHeader.innerHTML = `<span>${series}</span><span class="round-arrow">${arrowRightSvg}</span>`;

                const seriesGrid = document.createElement('div');
                seriesGrid.className = 'series-books-grid';
                authorsMap[author][series].forEach((book) => {
                    const temp = document.createElement('div');
                    temp.innerHTML = createTileCardHTML(book);
                    seriesGrid.appendChild(temp.firstElementChild);
                });

                seriesItem.appendChild(seriesHeader);
                seriesItem.appendChild(seriesGrid);
                seriesList.appendChild(seriesItem);
            });

            authorItem.appendChild(authorHeader);
            authorItem.appendChild(seriesList);
            authorsContainer.appendChild(authorItem);
        };

        fixedAuthors.forEach(renderAuthorItem);
        if (fixedAuthors.length && otherAuthors.length) {
            const divider = document.createElement('div');
            divider.className = 'authors-divider';
            authorsContainer.appendChild(divider);
        }
        otherAuthors.forEach(renderAuthorItem);
    }

    function renderStandalonesList() {
        if (!standalonesContainer) return;
        const standalones = allBooks.filter(b => {
            if (!b.series) return true;
            const s = b.series.trim().toLowerCase();
            return s === 'одиночная' || s === 'одиночные';
        });
        renderBooksGrid3(standalones.slice().reverse(), standalonesContainer, 'Одиночных книг пока нет.');
    }

    window.selectProfileTab = function(tab) {
        currentProfileTab = tab;
        if (tab === 'saved') {
            tabSaved.classList.add('active-filter');
            tabRead.classList.remove('active-filter');
        } else {
            tabRead.classList.add('active-filter');
            tabSaved.classList.remove('active-filter');
        }
        renderProfileBooks();
    };

    function renderProfileBooks() {
        const grid = document.getElementById('profile-books-grid');
        if (!grid) return;
        if (currentProfileTab === 'saved') {
            renderBooksGrid3(allBooks.filter(b => savedBookIds.includes(b.id)), grid, 'Сохраненных книг пока нет.');
        } else {
            renderBooksGrid3(allBooks.filter(b => readBookIds.includes(b.id)), grid, 'Прочитанных книг пока нет.');
        }
    }

    if (searchClearBtn && searchInput) {
        searchClearBtn.addEventListener('click', () => {
            searchInput.value = '';
            searchClearBtn.style.display = 'none';
            searchGrid.style.display = 'none';
            homeCatalogSections.style.display = 'block';
            searchInput.focus();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (!query) {
                searchClearBtn.style.display = 'none';
                searchGrid.style.display = 'none';
                homeCatalogSections.style.display = 'block';
                return;
            }
            searchClearBtn.style.display = 'flex';
            homeCatalogSections.style.display = 'none';
            searchGrid.style.display = 'grid';

            const filtered = allBooks.filter(b => {
                const t = (b.title || '').toLowerCase();
                const a = (b.author || '').toLowerCase();
                const s = (b.series || '').toLowerCase();
                return t.includes(query) || a.includes(query) || s.includes(query);
            });
            renderBooksGrid3(filtered, searchGrid, 'Ничего не найдено.');
        });
    }

    window.toggleSaveFromCard = function(e, btnElement, id) {
        e.stopPropagation();
        btnElement.classList.remove('pulse');
        void btnElement.offsetWidth;
        btnElement.classList.add('pulse');

        const savedIndex = savedBookIds.indexOf(id);
        if (savedIndex > -1) {
            savedBookIds.splice(savedIndex, 1);
            btnElement.innerHTML = heartEmpty;
            showToast('Убрано из сохраненных');
        } else {
            savedBookIds.push(id);
            btnElement.innerHTML = heartFilled;
            showToast('Добавлено в сохраненные');

            const readIndex = readBookIds.indexOf(id);
            if (readIndex > -1) {
                readBookIds.splice(readIndex, 1);
                localStorage.setItem(READ_STORE_KEY, JSON.stringify(readBookIds));
            }
        }
        localStorage.setItem(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
        renderHomeSections();
        renderProfileBooks();
    };

    window.toggleAuthor = function(headerElement) {
        headerElement.parentElement.classList.toggle('open');
    };
    window.toggleSeries = function(headerElement) {
        headerElement.parentElement.classList.toggle('open');
    };

    window.toggleDetailsGallery = function() {
        document.getElementById('details-gallery-trigger').classList.toggle('open');
        document.getElementById('details-gallery-grid').classList.toggle('open');
    };
    window.toggleDetailsTropes = function() {
        document.getElementById('details-tropes-trigger').classList.toggle('open');
        document.getElementById('tropes-wrapper').classList.toggle('open');
    };
    window.toggleWarnings = function() {
        document.getElementById('details-warnings-trigger').classList.toggle('open');
        document.getElementById('warnings-content').classList.toggle('open');
    };

    function switchTab(activeNavBtn, activePage) {
        [navHome, navAll, navProfile].forEach(btn => { if (btn) btn.classList.remove('active-pill'); });
        activeNavBtn.classList.add('active-pill');
        [pageHome, pageAll, pageProfile, pageDetails].forEach(page => { if (page) page.style.display = 'none'; });
        activePage.style.display = 'block';
    }

    if (navHome) {
        navHome.addEventListener('click', () => {
            switchTab(navHome, pageHome);
            renderHomeSections();
        });
    }

    if (navAll) {
        navAll.addEventListener('click', () => {
            switchTab(navAll, pageAll);
            filterStandalones.classList.remove('active-filter');
            filterAuthors.classList.add('active-filter');
            authorsContainer.style.display = 'block';
            standalonesContainer.style.display = 'none';
            renderAuthorsList();
        });
    }

    if (navProfile) {
        navProfile.addEventListener('click', () => {
            switchTab(navProfile, pageProfile);
            renderProfileBooks();
        });
    }

    if (filterAuthors) {
        filterAuthors.addEventListener('click', () => {
            filterStandalones.classList.remove('active-filter');
            filterAuthors.classList.add('active-filter');
            standalonesContainer.style.display = 'none';
            authorsContainer.style.display = 'block';
            renderAuthorsList();
        });
    }

    if (filterStandalones) {
        filterStandalones.addEventListener('click', () => {
            filterAuthors.classList.remove('active-filter');
            filterStandalones.classList.add('active-filter');
            authorsContainer.style.display = 'none';
            standalonesContainer.style.display = 'grid';
            renderStandalonesList();
        });
    }

    window.toggleSaveFromDetails = function() {
        if (!currentOpenBookId) return;
        const btnElement = document.getElementById('details-fav-btn');
        btnElement.classList.remove('pulse');
        void btnElement.offsetWidth;
        btnElement.classList.add('pulse');

        const savedIndex = savedBookIds.indexOf(currentOpenBookId);
        if (savedIndex > -1) {
            savedBookIds.splice(savedIndex, 1);
            showToast('Убрано из сохраненных');
        } else {
            savedBookIds.push(currentOpenBookId);
            showToast('Добавлено в сохраненные');

            const readIndex = readBookIds.indexOf(currentOpenBookId);
            if (readIndex > -1) {
                readBookIds.splice(readIndex, 1);
                localStorage.setItem(READ_STORE_KEY, JSON.stringify(readBookIds));
            }
        }
        localStorage.setItem(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
        updateDetailsReadState();
    };

    window.shareBook = function() {
        if (!currentOpenBookId) return;
        const book = allBooks.find(b => b.id === currentOpenBookId);
        if (!book) return;

        const shareText = `Название: ${book.title}\nСерия: ${formatSeriesLabel(book)}\nАвтор: ${book.author || 'Неизвестный автор'}`;
        const shareUrl = `https://t.me/share/url?url=&text=${encodeURIComponent(shareText)}`;
        if (tg && tg.openTelegramLink) tg.openTelegramLink(shareUrl);
    };

    function updateDetailsReadState() {
        if (!currentOpenBookId) return;
        const book = allBooks.find(b => b.id === currentOpenBookId);
        const isUpcoming = book && book.status === 'upcoming';
        const isRead = readBookIds.includes(currentOpenBookId);
        const isSaved = savedBookIds.includes(currentOpenBookId);

        const mainBtn = document.getElementById('details-mark-read-btn');
        const favBtn = document.getElementById('details-fav-btn');
        const downloadBtn = document.getElementById('details-download');
        const translationNote = document.getElementById('details-translation-note');

        if (mainBtn) mainBtn.innerText = isRead ? 'Убрать из прочитанного' : 'Прочитано';
        if (favBtn) favBtn.innerHTML = isSaved ? heartFilled : heartEmpty;

        if (downloadBtn) {
            downloadBtn.disabled = Boolean(isUpcoming);
            downloadBtn.innerText = isUpcoming ? 'В переводе' : 'Скачать';
        }
        if (translationNote) {
            translationNote.style.display = isUpcoming ? 'block' : 'none';
        }
    }

    window.toggleReadFromDetails = function() {
        if (!currentOpenBookId) return;
        const index = readBookIds.indexOf(currentOpenBookId);
        if (index > -1) {
            readBookIds.splice(index, 1);
            showToast('Убрано из прочитанного');
        } else {
            readBookIds.push(currentOpenBookId);
            showToast('Отмечено прочитанным');

            const savedIndex = savedBookIds.indexOf(currentOpenBookId);
            if (savedIndex > -1) {
                savedBookIds.splice(savedIndex, 1);
                localStorage.setItem(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
            }
        }
        localStorage.setItem(READ_STORE_KEY, JSON.stringify(readBookIds));
        updateDetailsReadState();
    };

    window.openBook = function(id) {
        const book = allBooks.find(b => b.id === id);
        if (!book) return;
        currentOpenBookId = id;

        const coverEl = document.getElementById('details-cover');
        if (coverEl) {
            coverEl.src = getCoverSrc(book);
            coverEl.onerror = function() {
                this.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'><rect width='100%' height='100%' fill='%23F8EBF0'/></svg>";
            };
        }

        const titleEl = document.getElementById('details-title');
        if (titleEl) titleEl.innerText = book.title;

        const authorEl = document.getElementById('details-author');
        if (authorEl) authorEl.innerText = book.author;

        const seriesContainer = document.getElementById('details-series-container');
        if (seriesContainer) {
            seriesContainer.innerHTML = `<div class="details-series">${formatSeriesLabel(book)}</div>`;
        }

        const galleryBlock = document.getElementById('details-gallery-block');
        const galleryGrid = document.getElementById('details-gallery-grid');
        const galleryTrigger = document.getElementById('details-gallery-trigger');
        if (galleryBlock && galleryGrid && galleryTrigger) {
            galleryTrigger.classList.remove('open');
            galleryGrid.classList.remove('open');
            galleryGrid.innerHTML = '';
            const galleryItems = Array.isArray(book.gallery) ? book.gallery : [];
            if (galleryItems.length) {
                galleryBlock.style.display = 'block';
                galleryItems.forEach((src) => {
                    const img = document.createElement('img');
                    img.className = 'gallery-art-img';
                    img.src = src;
                    img.alt = book.title;
                    galleryGrid.appendChild(img);
                });
            } else {
                galleryBlock.style.display = 'none';
            }
        }

        const tropesBlock = document.getElementById('details-tropes-block');
        const tropesContainerEl = document.getElementById('tropes-wrapper');
        const tropesTrigger = document.getElementById('details-tropes-trigger');
        if (tropesBlock && tropesContainerEl && tropesTrigger) {
            tropesTrigger.classList.remove('open');
            tropesContainerEl.classList.remove('open');
            tropesContainerEl.innerHTML = '';
            const tropesList = splitCommaList(book.tropes);
            if (tropesList.length) {
                tropesBlock.style.display = 'block';
                tropesList.forEach(trope => {
                    const span = document.createElement('span');
                    span.className = 'detail-tag';
                    span.innerText = trope;
                    tropesContainerEl.appendChild(span);
                });
            } else {
                tropesBlock.style.display = 'none';
            }
        }

        const warningsWrapper = document.getElementById('warnings-wrapper');
        const warningsContent = document.getElementById('warnings-content');
        const warningsTrigger = document.getElementById('details-warnings-trigger');
        if (warningsWrapper && warningsContent && warningsTrigger) {
            warningsTrigger.classList.remove('open');
            warningsContent.classList.remove('open');
            warningsContent.innerHTML = '';
            const warningsList = splitCommaList(book.warnings);
            if (warningsList.length) {
                warningsWrapper.style.display = 'block';
                warningsList.forEach(w => {
                    const span = document.createElement('span');
                    span.className = 'detail-tag';
                    span.innerText = w;
                    warningsContent.appendChild(span);
                });
            } else {
                warningsWrapper.style.display = 'none';
            }
        }

        const annEl = document.getElementById('details-annotation');
        if (annEl) annEl.innerText = book.annotation;

        updateDetailsReadState();

        [pageHome, pageAll, pageProfile, bottomNav].forEach(el => { if (el) el.style.display = 'none'; });
        if (pageDetails) pageDetails.style.display = 'block';
        window.scrollTo(0, 0);
    };

    window.closeBook = function() {
        if (pageDetails) pageDetails.style.display = 'none';
        if (bottomNav) bottomNav.style.display = 'flex';

        if (navHome.classList.contains('active-pill')) {
            pageHome.style.display = 'block';
            renderHomeSections();
        } else if (navAll.classList.contains('active-pill')) {
            pageAll.style.display = 'block';
            renderAuthorsList();
            renderStandalonesList();
        } else {
            pageProfile.style.display = 'block';
            renderProfileBooks();
        }
    };

    window.downloadBook = function() {
        if (!currentOpenBookId) return;
        const book = allBooks.find(b => b.id === currentOpenBookId);
        if (!book || book.status === 'upcoming') return;
        const fileUrl = new URL(`books/${book.id}.epub`, window.location.href).href;
        if (tg && tg.openLink) tg.openLink(fileUrl);
    };

    // ВКЛАДКИ В ПАНЕЛИ АДМИНИСТРАТОРА
    if (adminTabBooks && adminTabAppearance) {
        adminTabBooks.addEventListener('click', () => {
            adminTabBooks.classList.add('active-filter');
            adminTabAppearance.classList.remove('active-filter');
            if (adminBooksTabContent) adminBooksTabContent.style.display = 'flex';
            if (adminAppearanceTabContent) adminAppearanceTabContent.style.display = 'none';
        });

        adminTabAppearance.addEventListener('click', () => {
            adminTabAppearance.classList.add('active-filter');
            adminTabBooks.classList.remove('active-filter');
            if (adminAppearanceTabContent) adminAppearanceTabContent.style.display = 'flex';
            if (adminBooksTabContent) adminBooksTabContent.style.display = 'none';
            if (adminAppearanceStatus) adminAppearanceStatus.style.display = 'none';
            syncAppearanceFormInputs();
        });
    }

    // НАСТРОЙКИ ОФОРМЛЕНИЯ И ТЕКСТОВ
    if (cfgAccentColor && cfgAccentHex) {
        cfgAccentColor.addEventListener('input', () => {
            cfgAccentHex.value = cfgAccentColor.value.toUpperCase();
        });
        cfgAccentHex.addEventListener('input', () => {
            if (isValidHex(cfgAccentHex.value)) {
                cfgAccentColor.value = cfgAccentHex.value;
            }
        });
    }

    if (cfgGateImageFile) {
        cfgGateImageFile.addEventListener('change', () => {
            const file = cfgGateImageFile.files && cfgGateImageFile.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === 'string') {
                    appearance.gateImage = reader.result;
                    if (cfgGateImageUrl) cfgGateImageUrl.value = '';
                    if (cfgGateImagePreview) {
                        cfgGateImagePreview.src = appearance.gateImage;
                        cfgGateImagePreview.style.display = 'block';
                    }
                }
            };
            reader.readAsDataURL(file);
        });
    }

    if (cfgClearGateImageBtn) {
        cfgClearGateImageBtn.addEventListener('click', () => {
            appearance.gateImage = '';
            if (cfgGateImageFile) cfgGateImageFile.value = '';
            if (cfgGateImageUrl) cfgGateImageUrl.value = '';
            if (cfgGateImagePreview) {
                cfgGateImagePreview.removeAttribute('src');
                cfgGateImagePreview.style.display = 'none';
            }
        });
    }

    if (adminAppearanceForm) {
        adminAppearanceForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const urlVal = cfgGateImageUrl ? cfgGateImageUrl.value.trim() : '';
            if (urlVal) {
                appearance.gateImage = urlVal;
            }

            const hexCandidate = cfgAccentHex ? cfgAccentHex.value.trim() : (cfgAccentColor ? cfgAccentColor.value : DEFAULT_APPEARANCE.accentColor);
            if (!isValidHex(hexCandidate)) {
                if (adminAppearanceStatus) {
                    adminAppearanceStatus.textContent = 'Укажите корректный HEX-цвет, например #D673AB.';
                    adminAppearanceStatus.style.display = 'block';
                }
                return;
            }

            appearance = {
                ...appearance,
                gateTitle: cfgGateTitle ? cfgGateTitle.value.trim() : DEFAULT_APPEARANCE.gateTitle,
                gateSubtitle: cfgGateSubtitle ? cfgGateSubtitle.value.trim() : '',
                gateFooter: cfgGateFooter ? cfgGateFooter.value.trim() : '',
                recentTitle: cfgRecentTitle ? cfgRecentTitle.value.trim() : DEFAULT_APPEARANCE.recentTitle,
                upcomingTitle: cfgUpcomingTitle ? cfgUpcomingTitle.value.trim() : DEFAULT_APPEARANCE.upcomingTitle,
                translationNote: cfgTranslationNote ? cfgTranslationNote.value.trim() : DEFAULT_APPEARANCE.translationNote,
                disclaimerText: cfgDisclaimerText ? cfgDisclaimerText.value : DEFAULT_APPEARANCE.disclaimerText,
                accentColor: hexCandidate.toUpperCase(),
                cardRadius: cfgCardRadius ? (Number(cfgCardRadius.value) || 16) : 16
            };

            localStorage.setItem(APPEARANCE_STORE_KEY, JSON.stringify(appearance));
            applyAppearanceToUI();
            if (adminAppearanceStatus) {
                adminAppearanceStatus.textContent = 'Настройки оформления сохранены.';
                adminAppearanceStatus.style.display = 'block';
            }
            showToast('Оформление обновлено');
        });
    }

    if (resetAppearanceBtn) {
        resetAppearanceBtn.addEventListener('click', () => {
            appearance = { ...DEFAULT_APPEARANCE };
            localStorage.removeItem(APPEARANCE_STORE_KEY);
            applyAppearanceToUI();
            syncAppearanceFormInputs();
            if (adminAppearanceStatus) {
                adminAppearanceStatus.textContent = 'Возвращены настройки по умолчанию.';
                adminAppearanceStatus.style.display = 'block';
            }
            showToast('Оформление сброшено');
        });
    }

    // АДМИН-ПАНЕЛЬ: СОХРАНЕНИЕ, РЕДАКТИРОВАНИЕ И УДАЛЕНИЕ КНИГ
    function renderAdminGalleryThumbs() {
        if (!adminGalleryPreview) return;
        adminGalleryPreview.innerHTML = '';
        uploadedGalleryImages.forEach((src) => {
            const img = document.createElement('img');
            img.className = 'admin-gallery-thumb';
            img.src = src;
            img.alt = 'Арт';
            adminGalleryPreview.appendChild(img);
        });
    }

    function resetAdminForm() {
        editingBookId = null;
        uploadedCoverDataUrl = '';
        uploadedGalleryImages = [];
        uploadedBookFileName = '';

        if (adminBookForm) adminBookForm.reset();
        if (adminBookStatus) adminBookStatus.value = 'published';
        if (adminSeriesMode) adminSeriesMode.value = 'standalone';
        if (adminSeriesFields) adminSeriesFields.style.display = 'none';
        if (adminCoverPreview) {
            adminCoverPreview.src = '';
            adminCoverPreview.style.display = 'none';
        }
        renderAdminGalleryThumbs();
        if (adminBookFileName) adminBookFileName.textContent = '';
        if (adminEditBanner) adminEditBanner.style.display = 'none';
        if (adminSaveBookBtn) adminSaveBookBtn.textContent = 'Добавить книгу';
    }

    function setAdminStatusText(msg) {
        if (!adminFormStatus) return;
        adminFormStatus.textContent = msg;
        adminFormStatus.style.display = 'block';
    }

    function renderAdminBooksList() {
        if (adminBooksCount) adminBooksCount.textContent = String(allBooks.length);
        if (!adminBooksList) return;
        adminBooksList.innerHTML = '';

        if (!allBooks.length) {
            adminBooksList.innerHTML = '<p style="font-size: 12px; color: var(--gray-text);">Книг пока нет.</p>';
            return;
        }

        [...allBooks].reverse().forEach((book) => {
            const item = document.createElement('div');
            item.className = 'admin-book-item';

            const statusLabel = book.status === 'upcoming' ? 'Скоро появится' : 'В доступе';
            const titleEl = document.createElement('p');
            titleEl.className = 'admin-book-item-title';
            titleEl.textContent = `${book.title} — ${book.author || 'Без автора'}`;

            const metaEl = document.createElement('p');
            metaEl.className = 'admin-book-item-meta';
            const fileLabel = book.bookFileName ? `Файл: ${book.bookFileName}` : 'Файл не прикреплен';
            metaEl.textContent = `${statusLabel} · ${formatSeriesLabel(book)} · ${fileLabel}`;

            const actions = document.createElement('div');
            actions.className = 'admin-book-item-actions';

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'admin-edit-btn';
            editBtn.textContent = 'Изменить';
            editBtn.addEventListener('click', () => startEditBook(book.id));

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'admin-delete-btn';
            delBtn.textContent = 'Удалить';
            delBtn.addEventListener('click', () => deleteBookById(book.id));

            actions.appendChild(editBtn);
            actions.appendChild(delBtn);

            item.appendChild(titleEl);
            item.appendChild(metaEl);
            item.appendChild(actions);
            adminBooksList.appendChild(item);
        });
    }

    function startEditBook(bookId) {
        const book = allBooks.find(b => b.id === bookId);
        if (!book) return;

        editingBookId = book.id;
        if (adminFormStatus) adminFormStatus.style.display = 'none';

        if (adminBookStatus) adminBookStatus.value = book.status === 'upcoming' ? 'upcoming' : 'published';
        if (adminTitleInput) adminTitleInput.value = book.title || '';
        if (adminAuthorInput) adminAuthorInput.value = book.author || '';

        const hasSeries = Boolean(book.series && book.series.trim() && book.series.trim().toLowerCase() !== 'одиночная');
        if (adminSeriesMode) adminSeriesMode.value = hasSeries ? 'series' : 'standalone';
        if (adminSeriesFields) adminSeriesFields.style.display = hasSeries ? 'flex' : 'none';
        if (adminSeriesNameInput) adminSeriesNameInput.value = hasSeries ? book.series : '';
        if (adminSeriesNumInput) adminSeriesNumInput.value = hasSeries ? (book.seriesNumber || '') : '';

        uploadedCoverDataUrl = book.customCoverDataUrl || '';
        if (adminCoverPreview) {
            if (uploadedCoverDataUrl) {
                adminCoverPreview.src = uploadedCoverDataUrl;
                adminCoverPreview.style.display = 'block';
            } else {
                adminCoverPreview.src = '';
                adminCoverPreview.style.display = 'none';
            }
        }

        uploadedGalleryImages = Array.isArray(book.gallery) ? [...book.gallery] : [];
        renderAdminGalleryThumbs();

        if (adminTropesInput) adminTropesInput.value = book.tropes || '';
        if (adminWarningsInput) adminWarningsInput.value = book.warnings || '';
        if (adminAnnotationInput) adminAnnotationInput.value = book.annotation || '';

        uploadedBookFileName = book.bookFileName || '';
        if (adminBookFileName) {
            adminBookFileName.textContent = uploadedBookFileName ? `Файл: ${uploadedBookFileName}` : '';
        }

        if (adminEditBanner && adminEditBannerText) {
            adminEditBannerText.textContent = `Редактирование: ${book.title}`;
            adminEditBanner.style.display = 'flex';
        }
        if (adminSaveBookBtn) adminSaveBookBtn.textContent = 'Сохранить изменения';
        adminPanel.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function deleteBookById(bookId) {
        allBooks = allBooks.filter(b => b.id !== bookId);
        saveStoredBooks(allBooks);

        savedBookIds = savedBookIds.filter(id => id !== bookId);
        readBookIds = readBookIds.filter(id => id !== bookId);
        localStorage.setItem(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
        localStorage.setItem(READ_STORE_KEY, JSON.stringify(readBookIds));

        if (editingBookId === bookId) resetAdminForm();
        if (currentOpenBookId === bookId) currentOpenBookId = null;

        renderAdminBooksList();
        renderHomeSections();
        renderAuthorsList();
        renderProfileBooks();
        showToast('Книга удалена');
    }

    if (adminSeriesMode && adminSeriesFields) {
        adminSeriesMode.addEventListener('change', () => {
            adminSeriesFields.style.display = adminSeriesMode.value === 'series' ? 'flex' : 'none';
        });
    }

    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', () => {
            if (adminFormStatus) adminFormStatus.style.display = 'none';
            resetAdminForm();
        });
    }

    if (adminCoverInput) {
        adminCoverInput.addEventListener('change', () => {
            const file = adminCoverInput.files && adminCoverInput.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                uploadedCoverDataUrl = typeof reader.result === 'string' ? reader.result : '';
                if (adminCoverPreview && uploadedCoverDataUrl) {
                    adminCoverPreview.src = uploadedCoverDataUrl;
                    adminCoverPreview.style.display = 'block';
                }
            };
            reader.readAsDataURL(file);
        });
    }

    if (adminGalleryInput) {
        adminGalleryInput.addEventListener('change', () => {
            const files = adminGalleryInput.files ? Array.from(adminGalleryInput.files) : [];
            if (!files.length) return;
            let loaded = 0;
            const nextList = [...uploadedGalleryImages];
            files.forEach((file) => {
                const reader = new FileReader();
                reader.onload = () => {
                    if (typeof reader.result === 'string') nextList.push(reader.result);
                    loaded += 1;
                    if (loaded === files.length) {
                        uploadedGalleryImages = nextList;
                        renderAdminGalleryThumbs();
                    }
                };
                reader.readAsDataURL(file);
            });
        });
    }

    if (adminBookFileInput) {
        adminBookFileInput.addEventListener('change', () => {
            const file = adminBookFileInput.files && adminBookFileInput.files[0];
            if (file) {
                uploadedBookFileName = file.name;
                if (adminBookFileName) adminBookFileName.textContent = `Файл: ${uploadedBookFileName}`;
            }
        });
    }

    if (adminBookForm) {
        adminBookForm.addEventListener('submit', (event) => {
            event.preventDefault();
            if (adminFormStatus) adminFormStatus.style.display = 'none';

            const title = adminTitleInput ? adminTitleInput.value.trim() : '';
            const author = adminAuthorInput ? adminAuthorInput.value.trim() : '';
            const statusVal = adminBookStatus ? adminBookStatus.value : 'published';
            const seriesMode = adminSeriesMode ? adminSeriesMode.value : 'standalone';
            const seriesName = seriesMode === 'series' && adminSeriesNameInput ? adminSeriesNameInput.value.trim() : '';
            const seriesNumber = seriesMode === 'series' && adminSeriesNumInput ? adminSeriesNumInput.value.trim() : '';
            const tropes = adminTropesInput ? adminTropesInput.value.trim() : '';
            const warnings = adminWarningsInput ? adminWarningsInput.value.trim() : '';
            const annotation = adminAnnotationInput ? adminAnnotationInput.value.trim() : '';

            if (!title) {
                setAdminStatusText('Введите название книги.');
                return;
            }
            if (!author) {
                setAdminStatusText('Введите автора книги.');
                return;
            }

            const record = {
                id: editingBookId || `book_${Date.now()}`,
                title: title,
                author: author,
                series: seriesMode === 'series' ? (seriesName || 'Без серии') : '',
                seriesNumber: seriesNumber,
                tropes: tropes,
                warnings: warnings,
                annotation: annotation,
                pages: '',
                gallery: [...uploadedGalleryImages],
                status: statusVal === 'upcoming' ? 'upcoming' : 'published',
                customCoverDataUrl: uploadedCoverDataUrl,
                bookFileName: uploadedBookFileName
            };

            const existingIdx = allBooks.findIndex(b => b.id === record.id);
            if (existingIdx !== -1) {
                allBooks[existingIdx] = record;
            } else {
                allBooks.push(record);
            }

            saveStoredBooks(allBooks);
            const wasEditing = Boolean(editingBookId);
            resetAdminForm();
            renderAdminBooksList();
            renderHomeSections();
            renderAuthorsList();
            renderProfileBooks();
            setAdminStatusText(wasEditing ? 'Изменения сохранены.' : 'Книга добавлена.');
            showToast(wasEditing ? 'Книга обновлена' : 'Книга добавлена');
        });
    }

    window.logoutAccount = function() {
        localStorage.removeItem(ACCESS_SESSION_KEY);
        if (authPasswordInput) authPasswordInput.value = '';
        hideAuthError();
        showScreen('gate');
    };

    if (exitAdminBtn) {
        exitAdminBtn.addEventListener('click', () => {
            localStorage.removeItem(ACCESS_SESSION_KEY);
            if (authPasswordInput) authPasswordInput.value = '';
            hideAuthError();
            showScreen('gate');
        });
    }

    if (authForm) {
        authForm.addEventListener('submit', (event) => {
            event.preventDefault();
            hideAuthError();

            const enteredPassword = authPasswordInput ? authPasswordInput.value.trim() : '';
            if (!enteredPassword) {
                showAuthError('Введите индивидуальный пароль.');
                return;
            }

            if (enteredPassword === ADMIN_PASSWORD) {
                localStorage.setItem(ACCESS_SESSION_KEY, JSON.stringify({ role: 'admin' }));
                if (authPasswordInput) authPasswordInput.value = '';
                showScreen('admin');
                return;
            }

            if (enteredPassword === READER_PASSWORD) {
                localStorage.setItem(ACCESS_SESSION_KEY, JSON.stringify({ role: 'reader' }));
                if (authPasswordInput) authPasswordInput.value = '';
                showScreen('reader');
                return;
            }

            showAuthError('Неверный пароль доступа.');
        });
    }

    const activeSessionRaw = localStorage.getItem(ACCESS_SESSION_KEY);
    if (activeSessionRaw) {
        try {
            const sessionObj = JSON.parse(activeSessionRaw);
            if (sessionObj && sessionObj.role === 'admin') {
                showScreen('admin');
            } else if (sessionObj && sessionObj.role === 'reader') {
                showScreen('reader');
            } else {
                showScreen('gate');
            }
        } catch (e) {
            showScreen('gate');
        }
    } else {
        showScreen('gate');
    }
});
