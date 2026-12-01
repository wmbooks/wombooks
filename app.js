document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    if (tg) {
        try {
            tg.expand();
            if (tg.requestFullscreen) {
                tg.requestFullscreen();
            }
        } catch (e) {}
    }

    const ACCESS_SESSION_KEY = 'wombooks_access_session_v1';
    const BOOKS_STORE_KEY = 'wombooks_catalog_books_v1';
    const SAVED_STORE_KEY = 'wombooks_saved_books_v1';
    const READ_STORE_KEY = 'wombooks_read_books_v1';
    const APPEARANCE_STORE_KEY = 'wombooks_appearance_settings_v1';

    const READER_PASSWORD = 'wmbooks';
    const ADMIN_PASSWORD = 'wmadmin';
    const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQofE7L59iFriQgwIJ-P0MclqfZ2QhBHR-zbk6FgaaZ7VSJ_dmtv823zjZkXBRWDodnCJ11B_Pa1oPc/pub?output=csv';

    const TYPO_TARGETS = [
        { id: 'gateTitle', label: 'Заголовок входа', fsVar: '--fs-gate-title', fwVar: '--fw-gate-title', taVar: '--ta-gate-title', defaultFs: 24, defaultFw: '400', defaultTa: 'center' },
        { id: 'gateSubtitle', label: 'Подтекст входа', fsVar: '--fs-gate-subtitle', fwVar: '--fw-gate-subtitle', taVar: '--ta-gate-subtitle', defaultFs: 13, defaultFw: '400', defaultTa: 'center' },
        { id: 'sectionTitle', label: 'Заголовки блоков главной', fsVar: '--fs-section-title', fwVar: '--fw-section-title', taVar: '--ta-section-title', defaultFs: 16, defaultFw: '400', defaultTa: 'left' },
        { id: 'disclaimer', label: 'Текст дисклеймера', fsVar: '--fs-disclaimer', fwVar: '--fw-disclaimer', taVar: '--ta-disclaimer', defaultFs: 11, defaultFw: '400', defaultTa: 'justify' },
        { id: 'bookTitle', label: 'Название в карточке книги', fsVar: '--fs-book-title', fwVar: '--fw-book-title', taVar: '--ta-book-title', defaultFs: 11, defaultFw: '400', defaultTa: 'center' },
        { id: 'bookAuthor', label: 'Автор в карточке книги', fsVar: '--fs-book-author', fwVar: '--fw-book-author', taVar: '--ta-book-author', defaultFs: 9, defaultFw: '400', defaultTa: 'center' },
        { id: 'detailsTitle', label: 'Название на странице книги', fsVar: '--fs-details-title', fwVar: '--fw-details-title', taVar: '--ta-details-title', defaultFs: 22, defaultFw: '400', defaultTa: 'center' },
        { id: 'detailsAuthor', label: 'Автор на странице книги', fsVar: '--fs-details-author', fwVar: '--fw-details-author', taVar: '--ta-details-author', defaultFs: 12, defaultFw: '400', defaultTa: 'center' },
        { id: 'detailHeading', label: 'Заголовки внутри книги', fsVar: '--fs-detail-heading', fwVar: '--fw-detail-heading', taVar: '--ta-detail-heading', defaultFs: 18, defaultFw: '400', defaultTa: 'center' },
        { id: 'annotation', label: 'Текст аннотации', fsVar: '--fs-annotation', fwVar: '--fw-annotation', taVar: '--ta-annotation', defaultFs: 12, defaultFw: '400', defaultTa: 'justify' }
    ];

    const DETAILS_SECTION_LABELS = {
        gallery: 'Галерея',
        tropes: 'Тропы',
        warnings: 'Предупреждения',
        annotation: 'Аннотация'
    };

    const heartEmpty = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const heartFilled = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const arrowRightSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    const moonSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    const sunSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

    function buildDefaultTypo() {
        const obj = {};
        TYPO_TARGETS.forEach((t) => {
            obj[t.id] = {
                fontSize: t.defaultFs,
                fontWeight: t.defaultFw,
                textAlign: t.defaultTa
            };
        });
        return obj;
    }

    const DEFAULT_APPEARANCE = {
        gateImage: '',
        gateTitle: 'WOMBOOKS',
        gateSubtitle: 'Закрытая библиотека переводов и новинок',
        gatePlaceholder: 'Индивидуальный пароль',
        gateLoginBtn: 'Войти',
        gateFooter: 'Ключ доступа выдается администратором канала.',
        searchPlaceholder: 'Найти книгу или автора',
        recentTitle: 'Недавно добавленное',
        upcomingTitle: 'Скоро появится',
        disclaimerText: 'Данное сообщество, как и все материалы в нем, не преследует за собой коммерческой выгоды.\nЛюбая публикация материалов без ссылки на телеграм-канал переводчика строго запрещена.',
        filterAuthorsLabel: 'Авторы',
        filterStandalonesLabel: 'Одиночные',
        backBtnLabel: 'Назад',
        downloadBtnLabel: 'Скачать',
        markReadBtnLabel: 'Прочитано',
        translationNote: 'Книга находится в переводе и пока недоступна для скачивания.',
        navHomeLabel: 'Главная',
        navAllLabel: 'Все',
        homeOrder: ['recent', 'upcoming'],
        detailsOrder: ['gallery', 'tropes', 'warnings', 'annotation'],
        typo: buildDefaultTypo(),
        accentColor: '#D673AB',
        cardBg: '#FFFFFF',
        borderColor: '#F0F0F0',
        cardRadius: 16,
        btnRadius: 24
    };

    function isValidHexColor(val) {
        return /^#[0-9A-Fa-f]{6}$/.test(String(val || '').trim());
    }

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

    function safeStorageSet(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (err) {
            showToast('Не хватило памяти устройства для сохранения');
            return false;
        }
    }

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
        return safeStorageSet(BOOKS_STORE_KEY, JSON.stringify(books));
    }

    function compressImageFile(file, maxWidth, quality) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
                    const targetW = Math.max(1, Math.round(img.width * scale));
                    const targetH = Math.max(1, Math.round(img.height * scale));
                    const canvas = document.createElement('canvas');
                    canvas.width = targetW;
                    canvas.height = targetH;
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.drawImage(img, 0, 0, targetW, targetH);
                        resolve(canvas.toDataURL('image/jpeg', quality));
                    } else {
                        resolve(typeof reader.result === 'string' ? reader.result : '');
                    }
                };
                img.onerror = () => resolve(typeof reader.result === 'string' ? reader.result : '');
                img.src = typeof reader.result === 'string' ? reader.result : '';
            };
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
        });
    }

    function loadAppearanceSettings() {
        try {
            const raw = localStorage.getItem(APPEARANCE_STORE_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            const homeOrder = Array.isArray(parsed.homeOrder) && parsed.homeOrder.length === 2
                ? parsed.homeOrder
                : [...DEFAULT_APPEARANCE.homeOrder];
            const detailsOrder = Array.isArray(parsed.detailsOrder) && parsed.detailsOrder.length === 4
                ? parsed.detailsOrder
                : [...DEFAULT_APPEARANCE.detailsOrder];
            const mergedTypo = buildDefaultTypo();
            if (parsed.typo && typeof parsed.typo === 'object') {
                TYPO_TARGETS.forEach((t) => {
                    if (parsed.typo[t.id] && typeof parsed.typo[t.id] === 'object') {
                        mergedTypo[t.id] = {
                            fontSize: Number(parsed.typo[t.id].fontSize) || t.defaultFs,
                            fontWeight: String(parsed.typo[t.id].fontWeight || t.defaultFw),
                            textAlign: String(parsed.typo[t.id].textAlign || t.defaultTa)
                        };
                    }
                });
            }
            return {
                ...DEFAULT_APPEARANCE,
                ...(parsed && typeof parsed === 'object' ? parsed : {}),
                homeOrder,
                detailsOrder,
                typo: mergedTypo
            };
        } catch (e) {
            return {
                ...DEFAULT_APPEARANCE,
                homeOrder: [...DEFAULT_APPEARANCE.homeOrder],
                detailsOrder: [...DEFAULT_APPEARANCE.detailsOrder],
                typo: buildDefaultTypo()
            };
        }
    }

    let appearance = loadAppearanceSettings();
    let allBooks = [];
    let savedBookIds = JSON.parse(localStorage.getItem(SAVED_STORE_KEY)) || [];
    let readBookIds = JSON.parse(localStorage.getItem(READ_STORE_KEY)) || [];
    let currentOpenBookId = null;
    let editingBookId = null;
    let uploadedCoverDataUrl = '';
    let uploadedGalleryImages = [];
    let uploadedBookFileName = '';
    let catalogLoaded = false;
    let fsPreviewScreen = 'home';

    const headerCenterControls = document.getElementById('header-center-controls');
    const headerThemeBtn = document.getElementById('header-theme-btn');

    const gateHeroImage = document.getElementById('gate-hero-image');
    const gateTitleEl = document.getElementById('gate-title');
    const gateSubtitleEl = document.getElementById('gate-subtitle');
    const gateFooterNoteEl = document.getElementById('gate-footer-note');
    const disclaimerTextContentEl = document.getElementById('disclaimer-text-content');
    const detailsTranslationNoteEl = document.getElementById('details-translation-note');
    const detailsBackLabelEl = document.getElementById('details-back-label');
    const navHomeLabelEl = document.getElementById('nav-home-label');
    const navAllLabelEl = document.getElementById('nav-all-label');

    const cfgGateImageFile = document.getElementById('cfg-gate-image-file');
    const cfgGateImageUrl = document.getElementById('cfg-gate-image-url');
    const cfgGateImagePreview = document.getElementById('cfg-gate-image-preview');
    const cfgClearGateImageBtn = document.getElementById('cfg-clear-gate-image-btn');
    const cfgGateTitle = document.getElementById('cfg-gate-title');
    const cfgGateSubtitle = document.getElementById('cfg-gate-subtitle');
    const cfgGatePlaceholder = document.getElementById('cfg-gate-placeholder');
    const cfgGateLoginBtn = document.getElementById('cfg-gate-login-btn');
    const cfgGateFooter = document.getElementById('cfg-gate-footer');
    const cfgSearchPlaceholder = document.getElementById('cfg-search-placeholder');
    const cfgRecentTitle = document.getElementById('cfg-recent-title');
    const cfgUpcomingTitle = document.getElementById('cfg-upcoming-title');
    const cfgDisclaimerText = document.getElementById('cfg-disclaimer-text');
    const cfgFilterAuthorsLabel = document.getElementById('cfg-filter-authors-label');
    const cfgFilterStandalonesLabel = document.getElementById('cfg-filter-standalones-label');
    const cfgBackBtnLabel = document.getElementById('cfg-back-btn-label');
    const cfgDownloadBtnLabel = document.getElementById('cfg-download-btn-label');
    const cfgMarkReadBtnLabel = document.getElementById('cfg-mark-read-btn-label');
    const cfgTranslationNote = document.getElementById('cfg-translation-note');
    const cfgNavHomeLabel = document.getElementById('cfg-nav-home-label');
    const cfgNavAllLabel = document.getElementById('cfg-nav-all-label');
    const adminTypoControls = document.getElementById('admin-typo-controls');
    const adminHomeOrderList = document.getElementById('admin-home-order-list');
    const adminDetailsOrderList = document.getElementById('admin-details-order-list');

    const cfgAccentColor = document.getElementById('cfg-accent-color');
    const cfgAccentHex = document.getElementById('cfg-accent-hex');
    const cfgCardBg = document.getElementById('cfg-card-bg');
    const cfgCardBgHex = document.getElementById('cfg-card-bg-hex');
    const cfgBorderColor = document.getElementById('cfg-border-color');
    const cfgBorderHex = document.getElementById('cfg-border-hex');
    const cfgCardRadius = document.getElementById('cfg-card-radius');
    const cfgBtnRadius = document.getElementById('cfg-btn-radius');
    const adminAppearanceForm = document.getElementById('admin-appearance-form');
    const adminAppearanceStatus = document.getElementById('admin-appearance-status');
    const resetAppearanceBtn = document.getElementById('reset-appearance-btn');

    const openFullscreenPreviewBtn = document.getElementById('open-fullscreen-preview-btn');
    const fullscreenPreviewOverlay = document.getElementById('fullscreen-preview-overlay');
    const fullscreenPreviewStage = document.getElementById('fullscreen-preview-stage');
    const closeFullscreenPreviewBtn = document.getElementById('close-fullscreen-preview-btn');
    const fsToggleThemeBtn = document.getElementById('fs-toggle-theme-btn');
    const fsScreenHomeBtn = document.getElementById('fs-screen-home');
    const fsScreenAllBtn = document.getElementById('fs-screen-all');
    const fsScreenDetailsBtn = document.getElementById('fs-screen-details');
    const fsScreenGateBtn = document.getElementById('fs-screen-gate');

    const authGate = document.getElementById('auth-gate');
    const mainLibrary = document.getElementById('main-library');
    const adminPanel = document.getElementById('admin-panel');
    const authForm = document.getElementById('auth-form');
    const authPasswordInput = document.getElementById('auth-password-input');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authError = document.getElementById('auth-error');

    const homeCatalogSections = document.getElementById('home-catalog-sections');
    const searchGrid = document.getElementById('search-grid');
    const authorsContainer = document.getElementById('authors-container');
    const standalonesContainer = document.getElementById('standalones-container');
    const searchInput = document.getElementById('main-search-input');
    const searchClearBtn = document.getElementById('search-clear-btn');

    const pageHome = document.getElementById('page-home');
    const pageAll = document.getElementById('page-all');
    const pageDetails = document.getElementById('page-book-details');
    const bottomNav = document.getElementById('bottom-nav');

    const filterAuthors = document.getElementById('filter-authors');
    const filterStandalones = document.getElementById('filter-standalones');
    const navHome = document.getElementById('nav-home');
    const navAll = document.getElementById('nav-all');
    const detailsDownloadBtn = document.getElementById('details-download');
    const detailsMarkReadBtn = document.getElementById('details-mark-read-btn');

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

    function applyTypographyVars() {
        TYPO_TARGETS.forEach((target) => {
            const cfg = (appearance.typo && appearance.typo[target.id]) || {
                fontSize: target.defaultFs,
                fontWeight: target.defaultFw,
                textAlign: target.defaultTa
            };
            const fs = Math.min(40, Math.max(8, Number(cfg.fontSize) || target.defaultFs));
            const fw = ['400', '500', '600', '700'].includes(String(cfg.fontWeight)) ? String(cfg.fontWeight) : target.defaultFw;
            const ta = ['left', 'center', 'right', 'justify'].includes(String(cfg.textAlign)) ? String(cfg.textAlign) : target.defaultTa;

            document.documentElement.style.setProperty(target.fsVar, `${fs}px`);
            document.documentElement.style.setProperty(target.fwVar, fw);
            document.documentElement.style.setProperty(target.taVar, ta);
        });
    }

    function applyAppearanceToUI() {
        const accent = isValidHexColor(appearance.accentColor) ? appearance.accentColor.trim() : DEFAULT_APPEARANCE.accentColor;
        const cardBgVal = isValidHexColor(appearance.cardBg) ? appearance.cardBg.trim() : DEFAULT_APPEARANCE.cardBg;
        const borderVal = isValidHexColor(appearance.borderColor) ? appearance.borderColor.trim() : DEFAULT_APPEARANCE.borderColor;
        const cardRad = Math.min(28, Math.max(4, Number(appearance.cardRadius) || 16));
        const btnRad = Math.min(32, Math.max(4, Number(appearance.btnRadius) || 24));

        document.documentElement.style.setProperty('--main-pink', accent);
        document.documentElement.style.setProperty('--shadow-pink', accent);
        document.documentElement.style.setProperty('--card-bg', cardBgVal);
        document.documentElement.style.setProperty('--border-light', borderVal);
        document.documentElement.style.setProperty('--card-radius', `${cardRad}px`);
        document.documentElement.style.setProperty('--btn-radius', `${btnRad}px`);
        applyTypographyVars();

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
        if (authPasswordInput) authPasswordInput.placeholder = appearance.gatePlaceholder || DEFAULT_APPEARANCE.gatePlaceholder;
        if (authSubmitBtn) authSubmitBtn.textContent = appearance.gateLoginBtn || DEFAULT_APPEARANCE.gateLoginBtn;
        if (searchInput) searchInput.placeholder = appearance.searchPlaceholder || DEFAULT_APPEARANCE.searchPlaceholder;
        if (filterAuthors) filterAuthors.textContent = appearance.filterAuthorsLabel || DEFAULT_APPEARANCE.filterAuthorsLabel;
        if (filterStandalones) filterStandalones.textContent = appearance.filterStandalonesLabel || DEFAULT_APPEARANCE.filterStandalonesLabel;
        if (detailsBackLabelEl) detailsBackLabelEl.textContent = appearance.backBtnLabel || DEFAULT_APPEARANCE.backBtnLabel;
        if (detailsTranslationNoteEl) detailsTranslationNoteEl.textContent = appearance.translationNote || DEFAULT_APPEARANCE.translationNote;
        if (navHomeLabelEl) navHomeLabelEl.textContent = appearance.navHomeLabel || DEFAULT_APPEARANCE.navHomeLabel;
        if (navAllLabelEl) navAllLabelEl.textContent = appearance.navAllLabel || DEFAULT_APPEARANCE.navAllLabel;

        if (disclaimerTextContentEl) {
            const lines = String(appearance.disclaimerText || '').split('\n').filter(l => l.trim() !== '');
            disclaimerTextContentEl.innerHTML = lines.map((line, idx) =>
                `<p style="${idx === 0 ? 'margin-bottom: 6px;' : ''}">${line}</p>`
            ).join('');
        }

        renderHomeSections();
        updateDetailsReadState();
        renderOrderControls();
        if (fullscreenPreviewOverlay && fullscreenPreviewOverlay.style.display === 'flex') {
            renderFullscreenPreview();
        }
    }

    function renderTypographyControls() {
        if (!adminTypoControls) return;
        adminTypoControls.innerHTML = '';

        TYPO_TARGETS.forEach((target) => {
            const cfg = (appearance.typo && appearance.typo[target.id]) || {
                fontSize: target.defaultFs,
                fontWeight: target.defaultFw,
                textAlign: target.defaultTa
            };

            const card = document.createElement('div');
            card.className = 'typo-item-card';

            const title = document.createElement('p');
            title.className = 'typo-item-title';
            title.textContent = target.label;

            const row = document.createElement('div');
            row.className = 'typo-fields-row';

            const sizeInput = document.createElement('input');
            sizeInput.type = 'number';
            sizeInput.min = '8';
            sizeInput.max = '40';
            sizeInput.className = 'text-input';
            sizeInput.value = String(cfg.fontSize);
            sizeInput.title = 'Размер шрифта (px)';

            const weightSelect = document.createElement('select');
            weightSelect.className = 'text-input select-input';
            [
                { v: '400', t: 'Обычный' },
                { v: '500', t: 'Средний' },
                { v: '600', t: 'Полужирный' },
                { v: '700', t: 'Жирный' }
            ].forEach((opt) => {
                const o = document.createElement('option');
                o.value = opt.v;
                o.textContent = opt.t;
                if (String(cfg.fontWeight) === opt.v) o.selected = true;
                weightSelect.appendChild(o);
            });

            const alignSelect = document.createElement('select');
            alignSelect.className = 'text-input select-input';
            [
                { v: 'left', t: 'Слева' },
                { v: 'center', t: 'По центру' },
                { v: 'right', t: 'Справа' },
                { v: 'justify', t: 'По ширине' }
            ].forEach((opt) => {
                const o = document.createElement('option');
                o.value = opt.v;
                o.textContent = opt.t;
                if (String(cfg.textAlign) === opt.v) o.selected = true;
                alignSelect.appendChild(o);
            });

            const updateLive = () => {
                appearance.typo[target.id] = {
                    fontSize: Number(sizeInput.value) || target.defaultFs,
                    fontWeight: weightSelect.value,
                    textAlign: alignSelect.value
                };
                applyTypographyVars();
                if (fullscreenPreviewOverlay && fullscreenPreviewOverlay.style.display === 'flex') {
                    renderFullscreenPreview();
                }
            };

            sizeInput.addEventListener('input', updateLive);
            weightSelect.addEventListener('change', updateLive);
            alignSelect.addEventListener('change', updateLive);

            row.appendChild(sizeInput);
            row.appendChild(weightSelect);
            row.appendChild(alignSelect);
            card.appendChild(title);
            card.appendChild(row);
            adminTypoControls.appendChild(card);
        });
    }

    function syncAppearanceFormInputs() {
        if (cfgGateTitle) cfgGateTitle.value = appearance.gateTitle || '';
        if (cfgGateSubtitle) cfgGateSubtitle.value = appearance.gateSubtitle || '';
        if (cfgGatePlaceholder) cfgGatePlaceholder.value = appearance.gatePlaceholder || '';
        if (cfgGateLoginBtn) cfgGateLoginBtn.value = appearance.gateLoginBtn || '';
        if (cfgGateFooter) cfgGateFooter.value = appearance.gateFooter || '';
        if (cfgSearchPlaceholder) cfgSearchPlaceholder.value = appearance.searchPlaceholder || '';
        if (cfgRecentTitle) cfgRecentTitle.value = appearance.recentTitle || '';
        if (cfgUpcomingTitle) cfgUpcomingTitle.value = appearance.upcomingTitle || '';
        if (cfgDisclaimerText) cfgDisclaimerText.value = appearance.disclaimerText || '';
        if (cfgFilterAuthorsLabel) cfgFilterAuthorsLabel.value = appearance.filterAuthorsLabel || '';
        if (cfgFilterStandalonesLabel) cfgFilterStandalonesLabel.value = appearance.filterStandalonesLabel || '';
        if (cfgBackBtnLabel) cfgBackBtnLabel.value = appearance.backBtnLabel || '';
        if (cfgDownloadBtnLabel) cfgDownloadBtnLabel.value = appearance.downloadBtnLabel || '';
        if (cfgMarkReadBtnLabel) cfgMarkReadBtnLabel.value = appearance.markReadBtnLabel || '';
        if (cfgTranslationNote) cfgTranslationNote.value = appearance.translationNote || '';
        if (cfgNavHomeLabel) cfgNavHomeLabel.value = appearance.navHomeLabel || '';
        if (cfgNavAllLabel) cfgNavAllLabel.value = appearance.navAllLabel || '';

        const accent = isValidHexColor(appearance.accentColor) ? appearance.accentColor : DEFAULT_APPEARANCE.accentColor;
        const cardBg = isValidHexColor(appearance.cardBg) ? appearance.cardBg : DEFAULT_APPEARANCE.cardBg;
        const borderC = isValidHexColor(appearance.borderColor) ? appearance.borderColor : DEFAULT_APPEARANCE.borderColor;

        if (cfgAccentColor) cfgAccentColor.value = accent;
        if (cfgAccentHex) cfgAccentHex.value = accent;
        if (cfgCardBg) cfgCardBg.value = cardBg;
        if (cfgCardBgHex) cfgCardBgHex.value = cardBg;
        if (cfgBorderColor) cfgBorderColor.value = borderC;
        if (cfgBorderHex) cfgBorderHex.value = borderC;
        if (cfgCardRadius) cfgCardRadius.value = String(appearance.cardRadius || 16);
        if (cfgBtnRadius) cfgBtnRadius.value = String(appearance.btnRadius || 24);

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
        renderTypographyControls();
        renderOrderControls();
    }

    function moveArrayItem(arr, index, delta) {
        const next = [...arr];
        const targetIndex = index + delta;
        if (targetIndex < 0 || targetIndex >= next.length) return next;
        const temp = next[index];
        next[index] = next[targetIndex];
        next[targetIndex] = temp;
        return next;
    }

    function renderOrderControls() {
        if (adminHomeOrderList) {
            adminHomeOrderList.innerHTML = '';
            appearance.homeOrder.forEach((key, idx) => {
                const row = document.createElement('div');
                row.className = 'order-row-item';
                const label = document.createElement('span');
                label.textContent = key === 'upcoming'
                    ? (appearance.upcomingTitle || DEFAULT_APPEARANCE.upcomingTitle)
                    : (appearance.recentTitle || DEFAULT_APPEARANCE.recentTitle);

                const btns = document.createElement('div');
                btns.className = 'order-move-btns';

                const upBtn = document.createElement('button');
                upBtn.type = 'button';
                upBtn.className = 'secondary-btn mini-btn';
                upBtn.textContent = '↑';
                upBtn.disabled = idx === 0;
                upBtn.addEventListener('click', () => {
                    appearance.homeOrder = moveArrayItem(appearance.homeOrder, idx, -1);
                    safeStorageSet(APPEARANCE_STORE_KEY, JSON.stringify(appearance));
                    applyAppearanceToUI();
                });

                const downBtn = document.createElement('button');
                downBtn.type = 'button';
                downBtn.className = 'secondary-btn mini-btn';
                downBtn.textContent = '↓';
                downBtn.disabled = idx === appearance.homeOrder.length - 1;
                downBtn.addEventListener('click', () => {
                    appearance.homeOrder = moveArrayItem(appearance.homeOrder, idx, 1);
                    safeStorageSet(APPEARANCE_STORE_KEY, JSON.stringify(appearance));
                    applyAppearanceToUI();
                });

                btns.appendChild(upBtn);
                btns.appendChild(downBtn);
                row.appendChild(label);
                row.appendChild(btns);
                adminHomeOrderList.appendChild(row);
            });
        }

        if (adminDetailsOrderList) {
            adminDetailsOrderList.innerHTML = '';
            appearance.detailsOrder.forEach((key, idx) => {
                const row = document.createElement('div');
                row.className = 'order-row-item';
                const label = document.createElement('span');
                label.textContent = DETAILS_SECTION_LABELS[key] || key;

                const btns = document.createElement('div');
                btns.className = 'order-move-btns';

                const upBtn = document.createElement('button');
                upBtn.type = 'button';
                upBtn.className = 'secondary-btn mini-btn';
                upBtn.textContent = '↑';
                upBtn.disabled = idx === 0;
                upBtn.addEventListener('click', () => {
                    appearance.detailsOrder = moveArrayItem(appearance.detailsOrder, idx, -1);
                    safeStorageSet(APPEARANCE_STORE_KEY, JSON.stringify(appearance));
                    applyAppearanceToUI();
                });

                const downBtn = document.createElement('button');
                downBtn.type = 'button';
                downBtn.className = 'secondary-btn mini-btn';
                downBtn.textContent = '↓';
                downBtn.disabled = idx === appearance.detailsOrder.length - 1;
                downBtn.addEventListener('click', () => {
                    appearance.detailsOrder = moveArrayItem(appearance.detailsOrder, idx, 1);
                    safeStorageSet(APPEARANCE_STORE_KEY, JSON.stringify(appearance));
                    applyAppearanceToUI();
                });

                btns.appendChild(upBtn);
                btns.appendChild(downBtn);
                row.appendChild(label);
                row.appendChild(btns);
                adminDetailsOrderList.appendChild(row);
            });
        }
    }

    const savedTheme = localStorage.getItem('wombooks_theme');
    const isDarkInitial = savedTheme === 'dark';

    function syncThemeIcons(isDark) {
        if (headerThemeBtn) headerThemeBtn.innerHTML = isDark ? sunSvg : moonSvg;
    }

    if (isDarkInitial) {
        document.body.classList.add('dark-theme');
    }
    syncThemeIcons(isDarkInitial);

    if (tg) {
        try {
            if (tg.setHeaderColor) tg.setHeaderColor(isDarkInitial ? '#121212' : '#FFFFFF');
            if (tg.setBackgroundColor) tg.setBackgroundColor(isDarkInitial ? '#121212' : '#FFFFFF');
        } catch (e) {}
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

        if (headerCenterControls) {
            headerCenterControls.style.display = mode === 'reader' ? 'inline-flex' : 'none';
        }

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
                    title: arr[i][1] ? arr[i][1].trim() : '—',
                    author: arr[i][2] ? arr[i][2].trim() : '—',
                    series: arr[i][3] ? arr[i][3].trim() : '—',
                    tropes: arr[i][4] ? arr[i][4].trim() : '—',
                    annotation: arr[i][5] ? arr[i][5].trim() : '—',
                    seriesNumber: arr[i][6] ? arr[i][6].trim() : '',
                    pages: arr[i][7] ? arr[i][7].trim() : '',
                    warnings: arr[i][8] ? arr[i][8].trim() : '—',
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
            return;
        }

        if (catalogLoaded) {
            renderHomeSections();
            renderAuthorsList();
            return;
        }

        try {
            const response = await fetch(CSV_URL);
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
    }

    function getCoverSrc(book) {
        if (book && book.customCoverDataUrl) return book.customCoverDataUrl;
        return `covers/${book.id}.PNG`;
    }

    function formatSeriesLabel(book) {
        const rawSeries = (book && book.series ? book.series : '').trim();
        if (!rawSeries || rawSeries === '—') {
            return '—';
        }
        const lower = rawSeries.toLowerCase();
        if (lower === 'одиночная' || lower === 'одиночные') {
            return 'Одиночная';
        }
        const num = (book.seriesNumber || '').trim();
        if (num) {
            return `${rawSeries}, #${num.replace(/^#/, '')}`;
        }
        return rawSeries;
    }

    function splitCommaList(rawStr) {
        if (!rawStr || String(rawStr).trim() === '—') return [];
        return String(rawStr).split(',').map(item => item.trim()).filter(Boolean);
    }

    function createTileCardHTML(book) {
        const isSaved = savedBookIds.includes(book.id);
        const isRead = readBookIds.includes(book.id);
        const isUpcoming = book.status === 'upcoming';

        const iconHtml = isSaved ? heartFilled : heartEmpty;
        const coverClass = isRead ? 'tile-cover-img read-opacity' : 'tile-cover-img';
        const seriesText = formatSeriesLabel(book);
        const statusText = isUpcoming
            ? '<span class="tile-status-tag">Скоро появится</span>'
            : (isRead ? '<span class="tile-status-tag">Прочитано</span>' : '<span></span>');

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
                    <h3 class="tile-title">${book.title || '—'}</h3>
                    <p class="tile-author">${book.author || '—'}</p>
                    <div class="tile-footer-row">
                        ${statusText}
                        <button
                            type="button"
                            class="tile-fav-btn"
                            onclick="toggleSaveFromCard(event, this, '${book.id}')"
                            aria-label="Сохранить"
                        >${iconHtml}</button>
                    </div>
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
        if (!homeCatalogSections) return;
        homeCatalogSections.innerHTML = '';

        const publishedBooks = allBooks.filter(b => b.status !== 'upcoming');
        const upcomingBooks = allBooks.filter(b => b.status === 'upcoming');
        const recentBooks = publishedBooks.slice(-3).reverse();

        appearance.homeOrder.forEach((secKey) => {
            const block = document.createElement('div');
            block.className = 'home-section-block';

            const header = document.createElement('div');
            header.className = 'section-header';

            const heading = document.createElement('h2');
            heading.className = 'section-title';

            const grid = document.createElement('div');
            grid.className = 'books-grid-3';

            if (secKey === 'upcoming') {
                heading.textContent = appearance.upcomingTitle || DEFAULT_APPEARANCE.upcomingTitle;
                renderBooksGrid3(upcomingBooks, grid, 'Книг в переводе пока нет.');
            } else {
                heading.textContent = appearance.recentTitle || DEFAULT_APPEARANCE.recentTitle;
                renderBooksGrid3(recentBooks, grid, 'Пока нет доступных книг.');
            }

            header.appendChild(heading);
            block.appendChild(header);
            block.appendChild(grid);
            homeCatalogSections.appendChild(block);
        });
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
            const author = book.author && book.author.trim() ? book.author.trim() : '—';
            if (!authorsMap[author]) authorsMap[author] = {};
            const series = book.series && book.series.trim() ? book.series.trim() : '—';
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
            return s === 'одиночная' || s === 'одиночные' || s === '—';
        });
        renderBooksGrid3(standalones.slice().reverse(), standalonesContainer, 'Одиночных книг пока нет.');
    }

    if (searchClearBtn && searchInput) {
        searchClearBtn.addEventListener('click', () => {
            searchInput.value = '';
            searchClearBtn.style.display = 'none';
            searchGrid.style.display = 'none';
            homeCatalogSections.style.display = 'flex';
            searchInput.focus();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (!query) {
                searchClearBtn.style.display = 'none';
                searchGrid.style.display = 'none';
                homeCatalogSections.style.display = 'flex';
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
                safeStorageSet(READ_STORE_KEY, JSON.stringify(readBookIds));
            }
        }
        safeStorageSet(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
        renderHomeSections();
    };

    window.toggleTheme = function() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('wombooks_theme', isDark ? 'dark' : 'light');
        syncThemeIcons(isDark);

        if (tg) {
            try {
                if (tg.setHeaderColor) tg.setHeaderColor(isDark ? '#121212' : '#FFFFFF');
                if (tg.setBackgroundColor) tg.setBackgroundColor(isDark ? '#121212' : '#FFFFFF');
            } catch (e) {}
        }
    };

    window.toggleAuthor = function(headerElement) {
        headerElement.parentElement.classList.toggle('open');
    };
    window.toggleSeries = function(headerElement) {
        headerElement.parentElement.classList.toggle('open');
    };

    function switchTab(activeNavBtn, activePage) {
        [navHome, navAll].forEach(btn => { if (btn) btn.classList.remove('active-pill'); });
        activeNavBtn.classList.add('active-pill');
        [pageHome, pageAll, pageDetails].forEach(page => { if (page) page.style.display = 'none'; });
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
                safeStorageSet(READ_STORE_KEY, JSON.stringify(readBookIds));
            }
        }
        safeStorageSet(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
        updateDetailsReadState();
    };

    window.shareBook = function() {
        if (!currentOpenBookId) return;
        const book = allBooks.find(b => b.id === currentOpenBookId);
        if (!book) return;

        const shareText = `Название: ${book.title}\nСерия: ${formatSeriesLabel(book)}\nАвтор: ${book.author || '—'}`;
        const shareUrl = `https://t.me/share/url?url=&text=${encodeURIComponent(shareText)}`;
        if (tg && tg.openTelegramLink) tg.openTelegramLink(shareUrl);
    };

    function updateDetailsReadState() {
        if (!currentOpenBookId) return;
        const book = allBooks.find(b => b.id === currentOpenBookId);
        const isUpcoming = book && book.status === 'upcoming';
        const isRead = readBookIds.includes(currentOpenBookId);
        const isSaved = savedBookIds.includes(currentOpenBookId);

        const favBtn = document.getElementById('details-fav-btn');
        const translationNote = document.getElementById('details-translation-note');

        if (detailsMarkReadBtn) {
            detailsMarkReadBtn.innerText = isRead
                ? 'Убрать'
                : (appearance.markReadBtnLabel || DEFAULT_APPEARANCE.markReadBtnLabel);
        }
        if (favBtn) favBtn.innerHTML = isSaved ? heartFilled : heartEmpty;

        if (detailsDownloadBtn) {
            detailsDownloadBtn.disabled = Boolean(isUpcoming);
            detailsDownloadBtn.innerText = isUpcoming
                ? 'В переводе'
                : (appearance.downloadBtnLabel || DEFAULT_APPEARANCE.downloadBtnLabel);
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
                safeStorageSet(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
            }
        }
        safeStorageSet(READ_STORE_KEY, JSON.stringify(readBookIds));
        updateDetailsReadState();
    };

    function buildDetailsDynamicSections(book) {
        const container = document.getElementById('details-dynamic-sections');
        if (!container) return;
        container.innerHTML = '';

        appearance.detailsOrder.forEach((secKey) => {
            if (secKey === 'gallery') {
                const items = Array.isArray(book.gallery) ? book.gallery : [];
                if (!items.length) return;

                const block = document.createElement('div');
                block.className = 'detail-accordion-block';

                const trigger = document.createElement('button');
                trigger.type = 'button';
                trigger.className = 'accordion-trigger-row';
                trigger.innerHTML = `<h4 class="detail-heading">${DETAILS_SECTION_LABELS.gallery}</h4><span class="mini-arrow-circle">${arrowRightSvg}</span>`;

                const grid = document.createElement('div');
                grid.className = 'gallery-images-grid';
                items.forEach((src) => {
                    const img = document.createElement('img');
                    img.className = 'gallery-art-img';
                    img.src = src;
                    img.alt = book.title || '—';
                    grid.appendChild(img);
                });

                trigger.addEventListener('click', () => {
                    trigger.classList.toggle('open');
                    grid.classList.toggle('open');
                });

                block.appendChild(trigger);
                block.appendChild(grid);
                container.appendChild(block);
            } else if (secKey === 'tropes') {
                const list = splitCommaList(book.tropes);
                if (!list.length) return;

                const block = document.createElement('div');
                block.className = 'detail-accordion-block';

                const trigger = document.createElement('button');
                trigger.type = 'button';
                trigger.className = 'accordion-trigger-row';
                trigger.innerHTML = `<h4 class="detail-heading">${DETAILS_SECTION_LABELS.tropes}</h4><span class="mini-arrow-circle">${arrowRightSvg}</span>`;

                const tagsWrap = document.createElement('div');
                tagsWrap.className = 'detail-tags-list';
                list.forEach((t) => {
                    const tag = document.createElement('span');
                    tag.className = 'detail-tag';
                    tag.textContent = t;
                    tagsWrap.appendChild(tag);
                });

                trigger.addEventListener('click', () => {
                    trigger.classList.toggle('open');
                    tagsWrap.classList.toggle('open');
                });

                block.appendChild(trigger);
                block.appendChild(tagsWrap);
                container.appendChild(block);
            } else if (secKey === 'warnings') {
                const list = splitCommaList(book.warnings);
                if (!list.length) return;

                const block = document.createElement('div');
                block.className = 'detail-accordion-block';

                const trigger = document.createElement('button');
                trigger.type = 'button';
                trigger.className = 'accordion-trigger-row';
                trigger.innerHTML = `<h4 class="detail-heading">${DETAILS_SECTION_LABELS.warnings}</h4><span class="mini-arrow-circle">${arrowRightSvg}</span>`;

                const tagsWrap = document.createElement('div');
                tagsWrap.className = 'detail-tags-list';
                list.forEach((w) => {
                    const tag = document.createElement('span');
                    tag.className = 'detail-tag';
                    tag.textContent = w;
                    tagsWrap.appendChild(tag);
                });

                trigger.addEventListener('click', () => {
                    trigger.classList.toggle('open');
                    tagsWrap.classList.toggle('open');
                });

                block.appendChild(trigger);
                block.appendChild(tagsWrap);
                container.appendChild(block);
            } else if (secKey === 'annotation') {
                const block = document.createElement('div');
                block.className = 'annotation-block';

                const heading = document.createElement('h4');
                heading.className = 'detail-heading';
                heading.textContent = DETAILS_SECTION_LABELS.annotation;

                const textEl = document.createElement('div');
                textEl.className = 'details-annotation';
                textEl.textContent = book.annotation && book.annotation.trim() ? book.annotation.trim() : '—';

                block.appendChild(heading);
                block.appendChild(textEl);
                container.appendChild(block);
            }
        });
    }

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
        if (titleEl) titleEl.innerText = book.title || '—';

        const authorEl = document.getElementById('details-author');
        if (authorEl) authorEl.innerText = book.author || '—';

        const seriesContainer = document.getElementById('details-series-container');
        if (seriesContainer) {
            seriesContainer.innerHTML = `<div class="details-series">${formatSeriesLabel(book)}</div>`;
        }

        buildDetailsDynamicSections(book);
        updateDetailsReadState();

        [pageHome, pageAll, bottomNav].forEach(el => { if (el) el.style.display = 'none'; });
        if (pageDetails) pageDetails.style.display = 'block';
        window.scrollTo(0, 0);
    };

    window.closeBook = function() {
        if (pageDetails) pageDetails.style.display = 'none';
        if (bottomNav) bottomNav.style.display = 'flex';

        if (navHome.classList.contains('active-pill')) {
            pageHome.style.display = 'block';
            renderHomeSections();
        } else {
            pageAll.style.display = 'block';
            renderAuthorsList();
            renderStandalonesList();
        }
    };

    window.downloadBook = function() {
        if (!currentOpenBookId) return;
        const book = allBooks.find(b => b.id === currentOpenBookId);
        if (!book || book.status === 'upcoming') return;
        const fileUrl = new URL(`books/${book.id}.epub`, window.location.href).href;
        if (tg && tg.openLink) tg.openLink(fileUrl);
    };

    // ПОЛНОЭКРАННЫЙ ПРЕДПРОСМОТР ВСЕХ ЭКРАНОВ
    function renderFullscreenPreview() {
        if (!fullscreenPreviewStage) return;

        if (fsPreviewScreen === 'gate') {
            const imgHtml = appearance.gateImage
                ? `<img src="${appearance.gateImage}" alt="" class="gate-hero-image">`
                : '';
            fullscreenPreviewStage.innerHTML = `
                <div class="auth-wrapper" style="min-height: auto; padding-top: 20px;">
                    <div class="access-card">
                        <div class="gate-hero-block">
                            ${imgHtml}
                            <h1 class="gate-title">${appearance.gateTitle || '—'}</h1>
                            <p class="gate-subtitle">${appearance.gateSubtitle || '—'}</p>
                        </div>
                        <div class="gate-form">
                            <input type="password" class="text-input" placeholder="${appearance.gatePlaceholder || ''}" disabled>
                            <button type="button" class="primary-btn">${appearance.gateLoginBtn || 'Войти'}</button>
                        </div>
                    </div>
                    <p class="gate-footer-note">${appearance.gateFooter || ''}</p>
                </div>
            `;
            return;
        }

        if (fsPreviewScreen === 'all') {
            const sampleCards = allBooks.length
                ? allBooks.slice(0, 6).map(b => createTileCardHTML(b)).join('')
                : '<p style="grid-column:1/-1; text-align:center; font-size:12px; color:var(--gray-text);">Книг пока нет.</p>';
            fullscreenPreviewStage.innerHTML = `
                <div>
                    <div class="category-filters-container">
                        <div class="category-filters-row" style="justify-content:center;">
                            <button type="button" class="pill-btn active-filter">${appearance.filterAuthorsLabel || DEFAULT_APPEARANCE.filterAuthorsLabel}</button>
                            <button type="button" class="pill-btn">${appearance.filterStandalonesLabel || DEFAULT_APPEARANCE.filterStandalonesLabel}</button>
                        </div>
                    </div>
                    <div class="books-grid-3">${sampleCards}</div>
                </div>
            `;
            return;
        }

        const sampleBook = allBooks[0] || {
            id: 'sample_1',
            title: (adminTitleInput && adminTitleInput.value.trim()) || 'Пример книги',
            author: (adminAuthorInput && adminAuthorInput.value.trim()) || 'Автор',
            series: 'Одиночная',
            tropes: 'мафия, брак по договоренности',
            warnings: '18+',
            annotation: 'Первый абзац аннотации книги.\n\nВторой абзац аннотации книги.',
            status: 'published',
            customCoverDataUrl: uploadedCoverDataUrl || '',
            gallery: uploadedGalleryImages
        };

        if (fsPreviewScreen === 'details') {
            const tropes = splitCommaList(sampleBook.tropes);
            const warnings = splitCommaList(sampleBook.warnings);
            const gallery = Array.isArray(sampleBook.gallery) ? sampleBook.gallery : [];

            const blocksHtml = appearance.detailsOrder.map((k) => {
                if (k === 'gallery' && gallery.length) {
                    return `
                        <div class="detail-accordion-block">
                            <div class="accordion-trigger-row open"><h4 class="detail-heading">${DETAILS_SECTION_LABELS.gallery}</h4><span class="mini-arrow-circle">${arrowRightSvg}</span></div>
                            <div class="gallery-images-grid open">${gallery.map(src => `<img src="${src}" class="gallery-art-img" alt="">`).join('')}</div>
                        </div>
                    `;
                }
                if (k === 'tropes' && tropes.length) {
                    return `
                        <div class="detail-accordion-block">
                            <div class="accordion-trigger-row open"><h4 class="detail-heading">${DETAILS_SECTION_LABELS.tropes}</h4><span class="mini-arrow-circle">${arrowRightSvg}</span></div>
                            <div class="detail-tags-list open">${tropes.map(t => `<span class="detail-tag">${t}</span>`).join('')}</div>
                        </div>
                    `;
                }
                if (k === 'warnings' && warnings.length) {
                    return `
                        <div class="detail-accordion-block">
                            <div class="accordion-trigger-row open"><h4 class="detail-heading">${DETAILS_SECTION_LABELS.warnings}</h4><span class="mini-arrow-circle">${arrowRightSvg}</span></div>
                            <div class="detail-tags-list open">${warnings.map(w => `<span class="detail-tag">${w}</span>`).join('')}</div>
                        </div>
                    `;
                }
                if (k === 'annotation') {
                    return `
                        <div class="annotation-block">
                            <h4 class="detail-heading">${DETAILS_SECTION_LABELS.annotation}</h4>
                            <div class="details-annotation">${sampleBook.annotation || '—'}</div>
                        </div>
                    `;
                }
                return '';
            }).join('');

            fullscreenPreviewStage.innerHTML = `
                <div>
                    <div class="details-top-bar">
                        <span class="back-btn">${appearance.backBtnLabel || 'Назад'}</span>
                    </div>
                    <div class="details-cover-wrapper">
                        <img src="${getCoverSrc(sampleBook)}" alt="" class="details-cover" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'%23F8EBF0\\'/></svg>'">
                    </div>
                    <div class="details-series-wrapper"><div class="details-series">${formatSeriesLabel(sampleBook)}</div></div>
                    <h2 class="details-title">${sampleBook.title || '—'}</h2>
                    <p class="details-author">${sampleBook.author || '—'}</p>
                    ${blocksHtml}
                    <div class="actions-row">
                        <button type="button" class="round-back-btn">${arrowRightSvg}</button>
                        <button type="button" class="download-btn">${appearance.downloadBtnLabel || 'Скачать'}</button>
                        <button type="button" class="mark-read-inline-btn">${appearance.markReadBtnLabel || 'Прочитано'}</button>
                    </div>
                </div>
            `;
            return;
        }

        const publishedBooks = allBooks.filter(b => b.status !== 'upcoming').slice(-3).reverse();
        const upcomingBooks = allBooks.filter(b => b.status === 'upcoming');
        const disclaimerLines = String(appearance.disclaimerText || '').split('\n').filter(l => l.trim() !== '');

        const sectionsHtml = appearance.homeOrder.map((secKey) => {
            const titleText = secKey === 'upcoming'
                ? (appearance.upcomingTitle || DEFAULT_APPEARANCE.upcomingTitle)
                : (appearance.recentTitle || DEFAULT_APPEARANCE.recentTitle);
            const items = secKey === 'upcoming' ? upcomingBooks : publishedBooks;
            const cardsHtml = items.length
                ? items.map(b => createTileCardHTML(b)).join('')
                : '<p style="grid-column:1/-1; text-align:center; font-size:12px; color:var(--gray-text); padding:10px 0;">—</p>';
            return `
                <div class="home-section-block">
                    <div class="section-header"><h2 class="section-title">${titleText}</h2></div>
                    <div class="books-grid-3">${cardsHtml}</div>
                </div>
            `;
        }).join('');

        fullscreenPreviewStage.innerHTML = `
            <div>
                <div class="disclaimer-container">
                    <div class="disclaimer-text">${disclaimerLines.map((line, idx) => `<p style="${idx === 0 ? 'margin-bottom:6px;' : ''}">${line}</p>`).join('')}</div>
                </div>
                <div class="search-container">
                    <input type="text" class="search-input" placeholder="${appearance.searchPlaceholder || ''}" disabled>
                </div>
                <div class="home-sections-stack">${sectionsHtml}</div>
            </div>
        `;
    }

    function setFsPreviewScreen(screenName) {
        fsPreviewScreen = screenName;
        [fsScreenHomeBtn, fsScreenAllBtn, fsScreenDetailsBtn, fsScreenGateBtn].forEach((btn) => {
            if (btn) btn.classList.remove('active-filter');
        });
        if (screenName === 'all' && fsScreenAllBtn) fsScreenAllBtn.classList.add('active-filter');
        else if (screenName === 'details' && fsScreenDetailsBtn) fsScreenDetailsBtn.classList.add('active-filter');
        else if (screenName === 'gate' && fsScreenGateBtn) fsScreenGateBtn.classList.add('active-filter');
        else if (fsScreenHomeBtn) fsScreenHomeBtn.classList.add('active-filter');
        renderFullscreenPreview();
    }

    if (openFullscreenPreviewBtn && fullscreenPreviewOverlay) {
        openFullscreenPreviewBtn.addEventListener('click', () => {
            fullscreenPreviewOverlay.style.display = 'flex';
            setFsPreviewScreen(fsPreviewScreen);
        });
    }

    if (fsToggleThemeBtn) {
        fsToggleThemeBtn.addEventListener('click', () => {
            window.toggleTheme();
            renderFullscreenPreview();
        });
    }

    if (closeFullscreenPreviewBtn && fullscreenPreviewOverlay) {
        closeFullscreenPreviewBtn.addEventListener('click', () => {
            fullscreenPreviewOverlay.style.display = 'none';
        });
    }

    if (fsScreenHomeBtn) fsScreenHomeBtn.addEventListener('click', () => setFsPreviewScreen('home'));
    if (fsScreenAllBtn) fsScreenAllBtn.addEventListener('click', () => setFsPreviewScreen('all'));
    if (fsScreenDetailsBtn) fsScreenDetailsBtn.addEventListener('click', () => setFsPreviewScreen('details'));
    if (fsScreenGateBtn) fsScreenGateBtn.addEventListener('click', () => setFsPreviewScreen('gate'));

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

    function bindColorPair(pickerEl, hexEl) {
        if (!pickerEl || !hexEl) return;
        pickerEl.addEventListener('input', () => {
            hexEl.value = pickerEl.value.toUpperCase();
        });
        hexEl.addEventListener('input', () => {
            if (isValidHexColor(hexEl.value)) {
                pickerEl.value = hexEl.value;
            }
        });
    }

    bindColorPair(cfgAccentColor, cfgAccentHex);
    bindColorPair(cfgCardBg, cfgCardBgHex);
    bindColorPair(cfgBorderColor, cfgBorderHex);

    if (cfgGateImageFile) {
        cfgGateImageFile.addEventListener('change', async () => {
            const file = cfgGateImageFile.files && cfgGateImageFile.files[0];
            if (!file) return;
            const compressed = await compressImageFile(file, 400, 0.78);
            if (compressed) {
                appearance.gateImage = compressed;
                if (cfgGateImageUrl) cfgGateImageUrl.value = '';
                if (cfgGateImagePreview) {
                    cfgGateImagePreview.src = compressed;
                    cfgGateImagePreview.style.display = 'block';
                }
            }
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

            const accentVal = cfgAccentHex && isValidHexColor(cfgAccentHex.value.trim())
                ? cfgAccentHex.value.trim().toUpperCase()
                : DEFAULT_APPEARANCE.accentColor;
            const cardBgVal = cfgCardBgHex && isValidHexColor(cfgCardBgHex.value.trim())
                ? cfgCardBgHex.value.trim().toUpperCase()
                : DEFAULT_APPEARANCE.cardBg;
            const borderVal = cfgBorderHex && isValidHexColor(cfgBorderHex.value.trim())
                ? cfgBorderHex.value.trim().toUpperCase()
                : DEFAULT_APPEARANCE.borderColor;

            appearance = {
                ...appearance,
                gateTitle: cfgGateTitle ? cfgGateTitle.value : DEFAULT_APPEARANCE.gateTitle,
                gateSubtitle: cfgGateSubtitle ? cfgGateSubtitle.value : '',
                gatePlaceholder: cfgGatePlaceholder && cfgGatePlaceholder.value.trim() ? cfgGatePlaceholder.value.trim() : DEFAULT_APPEARANCE.gatePlaceholder,
                gateLoginBtn: cfgGateLoginBtn && cfgGateLoginBtn.value.trim() ? cfgGateLoginBtn.value.trim() : DEFAULT_APPEARANCE.gateLoginBtn,
                gateFooter: cfgGateFooter ? cfgGateFooter.value : '',
                searchPlaceholder: cfgSearchPlaceholder && cfgSearchPlaceholder.value.trim() ? cfgSearchPlaceholder.value.trim() : DEFAULT_APPEARANCE.searchPlaceholder,
                recentTitle: cfgRecentTitle && cfgRecentTitle.value.trim() ? cfgRecentTitle.value.trim() : DEFAULT_APPEARANCE.recentTitle,
                upcomingTitle: cfgUpcomingTitle && cfgUpcomingTitle.value.trim() ? cfgUpcomingTitle.value.trim() : DEFAULT_APPEARANCE.upcomingTitle,
                disclaimerText: cfgDisclaimerText ? cfgDisclaimerText.value : DEFAULT_APPEARANCE.disclaimerText,
                filterAuthorsLabel: cfgFilterAuthorsLabel && cfgFilterAuthorsLabel.value.trim() ? cfgFilterAuthorsLabel.value.trim() : DEFAULT_APPEARANCE.filterAuthorsLabel,
                filterStandalonesLabel: cfgFilterStandalonesLabel && cfgFilterStandalonesLabel.value.trim() ? cfgFilterStandalonesLabel.value.trim() : DEFAULT_APPEARANCE.filterStandalonesLabel,
                backBtnLabel: cfgBackBtnLabel && cfgBackBtnLabel.value.trim() ? cfgBackBtnLabel.value.trim() : DEFAULT_APPEARANCE.backBtnLabel,
                downloadBtnLabel: cfgDownloadBtnLabel && cfgDownloadBtnLabel.value.trim() ? cfgDownloadBtnLabel.value.trim() : DEFAULT_APPEARANCE.downloadBtnLabel,
                markReadBtnLabel: cfgMarkReadBtnLabel && cfgMarkReadBtnLabel.value.trim() ? cfgMarkReadBtnLabel.value.trim() : DEFAULT_APPEARANCE.markReadBtnLabel,
                translationNote: cfgTranslationNote && cfgTranslationNote.value.trim() ? cfgTranslationNote.value.trim() : DEFAULT_APPEARANCE.translationNote,
                navHomeLabel: cfgNavHomeLabel && cfgNavHomeLabel.value.trim() ? cfgNavHomeLabel.value.trim() : DEFAULT_APPEARANCE.navHomeLabel,
                navAllLabel: cfgNavAllLabel && cfgNavAllLabel.value.trim() ? cfgNavAllLabel.value.trim() : DEFAULT_APPEARANCE.navAllLabel,
                accentColor: accentVal,
                cardBg: cardBgVal,
                borderColor: borderVal,
                cardRadius: cfgCardRadius ? (Number(cfgCardRadius.value) || 16) : 16,
                btnRadius: cfgBtnRadius ? (Number(cfgBtnRadius.value) || 24) : 24
            };

            safeStorageSet(APPEARANCE_STORE_KEY, JSON.stringify(appearance));
            applyAppearanceToUI();
            if (adminAppearanceStatus) {
                adminAppearanceStatus.textContent = 'Настройки сохранены.';
                adminAppearanceStatus.style.display = 'block';
            }
            showToast('Оформление сохранено');
        });
    }

    if (resetAppearanceBtn) {
        resetAppearanceBtn.addEventListener('click', () => {
            appearance = {
                ...DEFAULT_APPEARANCE,
                homeOrder: [...DEFAULT_APPEARANCE.homeOrder],
                detailsOrder: [...DEFAULT_APPEARANCE.detailsOrder],
                typo: buildDefaultTypo()
            };
            localStorage.removeItem(APPEARANCE_STORE_KEY);
            applyAppearanceToUI();
            syncAppearanceFormInputs();
            if (adminAppearanceStatus) {
                adminAppearanceStatus.textContent = 'Возвращены стандартные настройки.';
                adminAppearanceStatus.style.display = 'block';
            }
            showToast('Настройки сброшены');
        });
    }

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
            titleEl.textContent = `${book.title || '—'} — ${book.author || '—'}`;

            const metaEl = document.createElement('p');
            metaEl.className = 'admin-book-item-meta';
            const fileLabel = book.bookFileName ? `Файл: ${book.bookFileName}` : 'Файл: —';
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
        if (adminTitleInput) adminTitleInput.value = book.title && book.title !== '—' ? book.title : '';
        if (adminAuthorInput) adminAuthorInput.value = book.author && book.author !== '—' ? book.author : '';

        const rawSeries = (book.series || '').trim();
        const hasSeries = Boolean(rawSeries && rawSeries !== '—' && rawSeries.toLowerCase() !== 'одиночная');
        if (adminSeriesMode) adminSeriesMode.value = hasSeries ? 'series' : 'standalone';
        if (adminSeriesFields) adminSeriesFields.style.display = hasSeries ? 'flex' : 'none';
        if (adminSeriesNameInput) adminSeriesNameInput.value = hasSeries ? rawSeries : '';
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

        if (adminTropesInput) adminTropesInput.value = book.tropes && book.tropes !== '—' ? book.tropes : '';
        if (adminWarningsInput) adminWarningsInput.value = book.warnings && book.warnings !== '—' ? book.warnings : '';
        if (adminAnnotationInput) adminAnnotationInput.value = book.annotation && book.annotation !== '—' ? book.annotation : '';

        uploadedBookFileName = book.bookFileName || '';
        if (adminBookFileName) {
            adminBookFileName.textContent = uploadedBookFileName ? `Файл: ${uploadedBookFileName}` : '';
        }

        if (adminEditBanner && adminEditBannerText) {
            adminEditBannerText.textContent = `Редактирование: ${book.title || '—'}`;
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
        safeStorageSet(SAVED_STORE_KEY, JSON.stringify(savedBookIds));
        safeStorageSet(READ_STORE_KEY, JSON.stringify(readBookIds));

        if (editingBookId === bookId) resetAdminForm();
        if (currentOpenBookId === bookId) currentOpenBookId = null;

        renderAdminBooksList();
        renderHomeSections();
        renderAuthorsList();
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
        adminCoverInput.addEventListener('change', async () => {
            const file = adminCoverInput.files && adminCoverInput.files[0];
            if (!file) return;
            const compressed = await compressImageFile(file, 450, 0.78);
            if (compressed) {
                uploadedCoverDataUrl = compressed;
                if (adminCoverPreview) {
                    adminCoverPreview.src = uploadedCoverDataUrl;
                    adminCoverPreview.style.display = 'block';
                }
            }
        });
    }

    if (adminGalleryInput) {
        adminGalleryInput.addEventListener('change', async () => {
            const files = adminGalleryInput.files ? Array.from(adminGalleryInput.files) : [];
            if (!files.length) return;
            const nextList = [...uploadedGalleryImages];
            for (const file of files) {
                const compressed = await compressImageFile(file, 500, 0.75);
                if (compressed) nextList.push(compressed);
            }
            uploadedGalleryImages = nextList;
            renderAdminGalleryThumbs();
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

            const rawTitle = adminTitleInput ? adminTitleInput.value.trim() : '';
            const rawAuthor = adminAuthorInput ? adminAuthorInput.value.trim() : '';
            const statusVal = adminBookStatus ? adminBookStatus.value : 'published';
            const seriesMode = adminSeriesMode ? adminSeriesMode.value : 'standalone';
            const rawSeriesName = seriesMode === 'series' && adminSeriesNameInput ? adminSeriesNameInput.value.trim() : '';
            const seriesNumber = seriesMode === 'series' && adminSeriesNumInput ? adminSeriesNumInput.value.trim() : '';
            const rawTropes = adminTropesInput ? adminTropesInput.value.trim() : '';
            const rawWarnings = adminWarningsInput ? adminWarningsInput.value.trim() : '';
            const rawAnnotation = adminAnnotationInput ? adminAnnotationInput.value.trim() : '';

            const record = {
                id: editingBookId || `book_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                title: rawTitle || '—',
                author: rawAuthor || '—',
                series: seriesMode === 'series' ? (rawSeriesName || '—') : 'Одиночная',
                seriesNumber: seriesNumber,
                tropes: rawTropes || '—',
                warnings: rawWarnings || '—',
                annotation: rawAnnotation || '—',
                pages: '',
                gallery: [...uploadedGalleryImages],
                status: statusVal === 'upcoming' ? 'upcoming' : 'published',
                customCoverDataUrl: uploadedCoverDataUrl,
                bookFileName: uploadedBookFileName || '—'
            };

            const existingIdx = allBooks.findIndex(b => b.id === record.id);
            if (existingIdx !== -1) {
                allBooks[existingIdx] = record;
            } else {
                allBooks.push(record);
            }

            const savedOk = saveStoredBooks(allBooks);
            if (!savedOk) return;

            catalogLoaded = true;
            const wasEditing = Boolean(editingBookId);
            resetAdminForm();
            renderAdminBooksList();
            renderHomeSections();
            renderAuthorsList();
            setAdminStatusText(wasEditing ? 'Изменения сохранены.' : 'Книга добавлена в библиотеку.');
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
                safeStorageSet(ACCESS_SESSION_KEY, JSON.stringify({ role: 'admin' }));
                if (authPasswordInput) authPasswordInput.value = '';
                showScreen('admin');
                return;
            }

            if (enteredPassword === READER_PASSWORD) {
                safeStorageSet(ACCESS_SESSION_KEY, JSON.stringify({ role: 'reader' }));
                if (authPasswordInput) authPasswordInput.value = '';
                showScreen('reader');
                return;
            }

            showAuthError('Неверный пароль доступа.');
        });
    }

    applyAppearanceToUI();
    syncAppearanceFormInputs();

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
