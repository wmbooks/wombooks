document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    if (tg) {
        tg.expand();
        if (tg.setHeaderColor) tg.setHeaderColor('#FFFFFF');
        if (tg.setBackgroundColor) tg.setBackgroundColor('#FFFFFF');
    }

    const STORAGE_KEY = 'wombooks_early_access';
    const NICKNAME_REGISTRY_KEY = 'wombooks_nickname_registry';
    const ADMIN_BOOKS_KEY = 'wombooks_admin_early_books';
    const PURCHASE_NOTIFS_KEY = 'wombooks_purchase_notifications';

    const VALID_ACCESS_CODE = 'wmbooks_early';
    const ADMIN_PASSWORD = 'wmadmin';

    const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQofE7L59iFriQgwIJ-P0MclqfZ2QhBHR-zbk6FgaaZ7VSJ_dmtv823zjZkXBRWDodnCJ11B_Pa1oPc/pub?output=csv';
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxF_KGJfmq8npELJDMecB1QxRl0zew1W6K8S18vRQ9CP4lf_DWc_RIdstdCqk_v1auX/exec';

    const TERMS_TEXT = 'Текст документа «Условия предоставления раннего доступа» будет добавлен после загрузки файла.';
    const PRIVACY_TEXT = 'Текст документа «Политика обработки персональных данных» будет добавлен после загрузки файла.';

    const arrowRightSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    const accessGate = document.getElementById('access-gate');
    const earlyAccessHome = document.getElementById('early-access-home');
    const adminPanel = document.getElementById('admin-panel');
    const accessForm = document.getElementById('access-form');
    const codeInput = document.getElementById('access-code-input');
    const nicknameInput = document.getElementById('user-nickname-input');
    const nameInput = document.getElementById('user-name-input');
    const errorEl = document.getElementById('access-error');
    const appContainer = document.getElementById('app');

    const adminToggleBtn = document.getElementById('admin-toggle-btn');
    const adminAuthModal = document.getElementById('admin-auth-modal');
    const adminPasswordInput = document.getElementById('admin-password-input');
    const adminAuthError = document.getElementById('admin-auth-error');
    const cancelAdminAuthBtn = document.getElementById('cancel-admin-auth-btn');
    const submitAdminAuthBtn = document.getElementById('submit-admin-auth-btn');
    const closeAdminPanelBtn = document.getElementById('close-admin-panel-btn');

    const adminTabAddBook = document.getElementById('admin-tab-add-book');
    const adminTabDrafts = document.getElementById('admin-tab-drafts');
    const adminTabNotifications = document.getElementById('admin-tab-notifications');
    const adminAddBookView = document.getElementById('admin-add-book-view');
    const adminDraftsView = document.getElementById('admin-drafts-view');
    const adminNotificationsView = document.getElementById('admin-notifications-view');
    const adminDraftsBadge = document.getElementById('admin-drafts-badge');
    const adminDraftsList = document.getElementById('admin-drafts-list');
    const adminNotifBadge = document.getElementById('admin-notif-badge');
    const adminNotificationsList = document.getElementById('admin-notifications-list');

    const adminEditBanner = document.getElementById('admin-edit-banner');
    const adminEditBannerText = document.getElementById('admin-edit-banner-text');
    const cancelEditBookBtn = document.getElementById('cancel-edit-book-btn');
    const adminSubmitBookBtn = document.getElementById('admin-submit-book-btn');

    const addBookForm = document.getElementById('add-book-form');
    const adminBookStatus = document.getElementById('admin-book-status');
    const adminStartDateGroup = document.getElementById('admin-start-date-group');
    const adminStartDateInput = document.getElementById('admin-start-date-input');
    const adminCoverInput = document.getElementById('admin-cover-input');
    const adminCoverPreview = document.getElementById('admin-cover-preview');
    const adminGalleryInput = document.getElementById('admin-gallery-input');
    const adminGalleryPreview = document.getElementById('admin-gallery-preview');
    const adminTitleInput = document.getElementById('admin-title-input');
    const adminAuthorInput = document.getElementById('admin-author-input');
    const adminSeriesMode = document.getElementById('admin-series-mode');
    const adminSeriesFields = document.getElementById('admin-series-fields');
    const adminSeriesNameInput = document.getElementById('admin-series-name-input');
    const adminSeriesNumInput = document.getElementById('admin-series-num-input');
    const adminTropesInput = document.getElementById('admin-tropes-input');
    const adminWarningsInput = document.getElementById('admin-warnings-input');
    const adminAnnotationInput = document.getElementById('admin-annotation-input');
    const adminBookFileInput = document.getElementById('admin-book-file-input');
    const adminBookFileName = document.getElementById('admin-book-file-name');
    const adminEndDateInput = document.getElementById('admin-end-date-input');
    const adminFormStatus = document.getElementById('admin-form-status');

    const logoutToggleBtn = document.getElementById('logout-toggle-btn');
    const logoutModal = document.getElementById('logout-modal');
    const cancelLogoutBtn = document.getElementById('cancel-logout-btn');
    const confirmLogoutBtn = document.getElementById('confirm-logout-btn');

    const earlyBooksList = document.getElementById('early-books-list');
    const buyAccessPanel = document.getElementById('buy-access-panel');
    const buyCountdownValueEl = document.getElementById('buy-countdown-value');
    const agreeTermsCheckbox = document.getElementById('agree-terms-checkbox');
    const agreePrivacyCheckbox = document.getElementById('agree-privacy-checkbox');
    const proceedPaymentBtn = document.getElementById('proceed-payment-btn');
    const openTermsBtn = document.getElementById('open-terms-btn');
    const openPrivacyBtn = document.getElementById('open-privacy-btn');

    const docModal = document.getElementById('doc-modal');
    const docModalTitle = document.getElementById('doc-modal-title');
    const docModalBody = document.getElementById('doc-modal-body');
    const closeDocModalBtn = document.getElementById('close-doc-modal-btn');

    const errorToggleBtn = document.getElementById('error-report-toggle-btn');
    const errorPopover = document.getElementById('error-report-popover');
    const errorInput = document.getElementById('error-report-input');
    const errorStatus = document.getElementById('error-report-status');
    const sendErrorBtn = document.getElementById('send-error-report-btn');

    let sheetBooks = [];
    let adminAddedBooks = [];
    let purchaseNotifications = [];
    let editingBookId = null;
    let uploadedCoverDataUrl = '';
    let uploadedGalleryImages = [];
    let uploadedBookFileName = '';

    let expandedBookIds = new Set();
    let openGalleryBookIds = new Set();
    let openTropesBookIds = new Set();
    let openWarningsBookIds = new Set();
    let selectedBuyBookId = null;
    let timerInterval = null;
    let isAdminUnlocked = false;

    function loadJsonArray(key) {
        try {
            const raw = localStorage.getItem(key);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveJsonArray(key, arr) {
        localStorage.setItem(key, JSON.stringify(arr));
    }

    adminAddedBooks = loadJsonArray(ADMIN_BOOKS_KEY);
    purchaseNotifications = loadJsonArray(PURCHASE_NOTIFS_KEY);

    function getCurrentSession() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function getSilentTelegramId() {
        const tgUser = tg && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
        if (tgUser && tgUser.id) return String(tgUser.id);
        const session = getCurrentSession();
        if (session && session.tgId && session.tgId !== 'не определен') return String(session.tgId);
        return 'не определен';
    }

    function getNicknameRegistry() {
        try {
            const raw = localStorage.getItem(NICKNAME_REGISTRY_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    function saveNicknameToRegistry(normalizedNickname, tgId) {
        const registry = getNicknameRegistry();
        registry[normalizedNickname] = tgId;
        localStorage.setItem(NICKNAME_REGISTRY_KEY, JSON.stringify(registry));
    }

    async function postToReviewsSheet(payload) {
        if (!SCRIPT_URL) return;
        try {
            await fetch(SCRIPT_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    targetSheet: 'reviews',
                    ...payload
                })
            });
        } catch (e) {
            // Ошибка сети не блокирует локальную работу интерфейса
        }
    }

    function showError(msg) {
        if (!errorEl) return;
        errorEl.textContent = msg;
        errorEl.style.display = 'block';
    }

    function hideError() {
        if (!errorEl) return;
        errorEl.textContent = '';
        errorEl.style.display = 'none';
    }

    function setReportStatus(msg) {
        if (!errorStatus) return;
        errorStatus.textContent = msg;
        errorStatus.style.display = 'block';
    }

    function clearReportStatus() {
        if (!errorStatus) return;
        errorStatus.textContent = '';
        errorStatus.style.display = 'none';
    }

    function setAdminFormStatus(msg) {
        if (!adminFormStatus) return;
        adminFormStatus.textContent = msg;
        adminFormStatus.style.display = 'block';
    }

    function clearAdminFormStatus() {
        if (!adminFormStatus) return;
        adminFormStatus.textContent = '';
        adminFormStatus.style.display = 'none';
    }

    function formatRemainingShort(ms) {
        const totalMinutes = Math.max(0, Math.floor(ms / 60000));
        const days = Math.floor(totalMinutes / (60 * 24));
        const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
        const minutes = totalMinutes % 60;
        return `${days}дн ${hours}ч ${minutes}мин`;
    }

    function parseDateValue(rawVal) {
        if (!rawVal) return null;
        const cleaned = String(rawVal).replace(/\s+/g, ' ').trim();
        if (!cleaned) return null;

        const dmyMatch = cleaned.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})(?:[\s,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
        if (dmyMatch) {
            const day = Number(dmyMatch[1]);
            const month = Number(dmyMatch[2]) - 1;
            const year = Number(dmyMatch[3]);
            const hours = dmyMatch[4] ? Number(dmyMatch[4]) : 0;
            const minutes = dmyMatch[5] ? Number(dmyMatch[5]) : 0;
            const seconds = dmyMatch[6] ? Number(dmyMatch[6]) : 0;
            const dt = new Date(year, month, day, hours, minutes, seconds);
            return Number.isNaN(dt.getTime()) ? null : dt.getTime();
        }

        const ymdMatch = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
        if (ymdMatch) {
            const year = Number(ymdMatch[1]);
            const month = Number(ymdMatch[2]) - 1;
            const day = Number(ymdMatch[3]);
            const hours = ymdMatch[4] ? Number(ymdMatch[4]) : 0;
            const minutes = ymdMatch[5] ? Number(ymdMatch[5]) : 0;
            const seconds = ymdMatch[6] ? Number(ymdMatch[6]) : 0;
            const dt = new Date(year, month, day, hours, minutes, seconds);
            return Number.isNaN(dt.getTime()) ? null : dt.getTime();
        }

        const parsed = Date.parse(cleaned);
        return Number.isNaN(parsed) ? null : parsed;
    }

    function parseCSV(str) {
        const arr = [];
        let quote = false;
        for (let row = 0, col = 0, c = 0; c < str.length; c++) {
            const cc = str[c];
            const nc = str[c + 1];
            arr[row] = arr[row] || [];
            arr[row][col] = arr[row][col] || '';
            if (cc === '"' && quote && nc === '"') {
                arr[row][col] += cc;
                ++c;
                continue;
            }
            if (cc === '"') {
                quote = !quote;
                continue;
            }
            if (cc === ',' && !quote) {
                ++col;
                continue;
            }
            if (cc === '\r' && nc === '\n' && !quote) {
                ++row;
                col = 0;
                ++c;
                continue;
            }
            if ((cc === '\n' || cc === '\r') && !quote) {
                ++row;
                col = 0;
                continue;
            }
            arr[row][col] += cc;
        }

        if (!arr.length) return [];

        const headers = arr[0].map(h => String(h || '').replace(/\s+/g, ' ').trim().toLowerCase());
        const findCol = (names, fallbackIdx) => {
            for (const name of names) {
                const idx = headers.indexOf(name);
                if (idx !== -1) return idx;
            }
            return fallbackIdx;
        };

        const earlyIdx = findCol(['early_access', 'ранний доступ'], 9);
        const startIdx = findCol(['start_at', 'start', 'дата начала', 'начало'], 10);
        const endIdx = findCol(['end_at', 'end', 'дата окончания', 'окончание'], 11);

        const books = [];
        for (let i = 1; i < arr.length; i++) {
            const rowData = arr[i];
            if (rowData && rowData.length >= 2 && rowData[0] && rowData[0].trim()) {
                books.push({
                    id: rowData[0].trim(),
                    title: rowData[1] ? rowData[1].trim() : 'Без названия',
                    author: rowData[2] ? rowData[2].trim() : '',
                    series: rowData[3] ? rowData[3].trim() : '',
                    tropes: rowData[4] ? rowData[4].trim() : '',
                    annotation: rowData[5] ? rowData[5].trim() : '',
                    seriesNumber: rowData[6] ? rowData[6].trim() : '',
                    pages: rowData[7] ? rowData[7].trim() : '',
                    warnings: rowData[8] ? rowData[8].trim() : '',
                    earlyAccessFlag: rowData[earlyIdx] ? rowData[earlyIdx].replace(/\s+/g, ' ').trim().toLowerCase() : '',
                    startAtRaw: rowData[startIdx] ? rowData[startIdx].trim() : '',
                    endAtRaw: rowData[endIdx] ? rowData[endIdx].trim() : '',
                    publishState: 'published',
                    customCoverDataUrl: '',
                    galleryImages: [],
                    bookFileName: ''
                });
            }
        }
        return books;
    }

    function getAllCombinedBooks() {
        return [...sheetBooks, ...adminAddedBooks];
    }

    function getBookPublishState(book) {
        if (book.publishState) return book.publishState;
        if (book.earlyAccessFlag === 'черновик') return 'draft';
        if (book.earlyAccessFlag === 'скоро') return 'upcoming';
        return 'published';
    }

    function getActiveEarlyAccessBooks() {
        const now = Date.now();
        return getAllCombinedBooks().filter((book) => {
            const state = getBookPublishState(book);
            if (state === 'draft') return false;

            if (state === 'upcoming') {
                const startMs = parseDateValue(book.startAtRaw);
                if (startMs !== null && now >= startMs) {
                    const endMs = parseDateValue(book.endAtRaw);
                    return endMs === null || now <= endMs;
                }
                return true;
            }

            if (book.earlyAccessFlag !== 'открыт') return false;

            const startMs = parseDateValue(book.startAtRaw);
            const endMs = parseDateValue(book.endAtRaw);

            if (startMs !== null && now < startMs) return false;
            if (endMs !== null && now > endMs) return false;

            return true;
        });
    }

    function isBookPurchasableNow(book) {
        const state = getBookPublishState(book);
        if (state === 'upcoming') {
            const startMs = parseDateValue(book.startAtRaw);
            if (startMs === null) return false;
            return Date.now() >= startMs;
        }
        return state === 'published';
    }

    function formatSeriesLabel(book) {
        const rawSeries = (book.series || '').trim();
        const lower = rawSeries.toLowerCase();
        if (!rawSeries || lower === 'одиночная' || lower === 'одиночные') {
            return 'Одиночная книга';
        }
        const num = (book.seriesNumber || '').trim();
        if (num) {
            const cleanNum = num.replace(/^#/, '');
            return `${rawSeries}, #${cleanNum}`;
        }
        return rawSeries;
    }

    function splitCommaList(rawStr) {
        if (!rawStr) return [];
        return rawStr.split(',').map(item => item.trim()).filter(Boolean);
    }

    function renderGalleryPreviewThumbs() {
        if (!adminGalleryPreview) return;
        adminGalleryPreview.innerHTML = '';
        uploadedGalleryImages.forEach((src) => {
            const thumb = document.createElement('img');
            thumb.className = 'admin-gallery-thumb';
            thumb.src = src;
            thumb.alt = 'Арт книги';
            adminGalleryPreview.appendChild(thumb);
        });
    }

    function syncStartDateFieldVisibility() {
        if (!adminStartDateGroup || !adminBookStatus) return;
        adminStartDateGroup.style.display = adminBookStatus.value === 'upcoming' ? 'flex' : 'none';
    }

    function resetBookFormState() {
        editingBookId = null;
        uploadedCoverDataUrl = '';
        uploadedGalleryImages = [];
        uploadedBookFileName = '';

        if (addBookForm) addBookForm.reset();
        if (adminBookStatus) adminBookStatus.value = 'published';
        syncStartDateFieldVisibility();
        if (adminSeriesMode) adminSeriesMode.value = 'standalone';
        if (adminSeriesFields) adminSeriesFields.style.display = 'none';
        if (adminCoverPreview) {
            adminCoverPreview.src = '';
            adminCoverPreview.style.display = 'none';
        }
        renderGalleryPreviewThumbs();
        if (adminBookFileName) adminBookFileName.textContent = '';
        if (adminEditBanner) adminEditBanner.style.display = 'none';
        if (adminSubmitBookBtn) adminSubmitBookBtn.textContent = 'Сохранить книгу';
    }

    function switchAdminSubTab(targetTab) {
        [adminTabAddBook, adminTabDrafts, adminTabNotifications].forEach((btn) => {
            if (btn) btn.classList.remove('active');
        });
        if (adminAddBookView) adminAddBookView.style.display = 'none';
        if (adminDraftsView) adminDraftsView.style.display = 'none';
        if (adminNotificationsView) adminNotificationsView.style.display = 'none';

        if (targetTab === 'drafts') {
            if (adminTabDrafts) adminTabDrafts.classList.add('active');
            if (adminDraftsView) adminDraftsView.style.display = 'block';
            renderAdminDraftsAndBooksList();
        } else if (targetTab === 'notifications') {
            if (adminTabNotifications) adminTabNotifications.classList.add('active');
            if (adminNotificationsView) adminNotificationsView.style.display = 'block';
            renderNotificationsList();
        } else {
            if (adminTabAddBook) adminTabAddBook.classList.add('active');
            if (adminAddBookView) adminAddBookView.style.display = 'block';
        }
    }

    function startEditingBook(bookId) {
        const target = adminAddedBooks.find(b => b.id === bookId);
        if (!target) return;

        editingBookId = target.id;
        clearAdminFormStatus();

        if (adminBookStatus) {
            adminBookStatus.value = getBookPublishState(target);
        }
        syncStartDateFieldVisibility();

        if (adminStartDateInput) adminStartDateInput.value = target.startAtRaw || '';
        if (adminTitleInput) adminTitleInput.value = target.title || '';
        if (adminAuthorInput) adminAuthorInput.value = target.author || '';

        const hasSeries = Boolean(target.series && target.series.trim() && target.series.trim().toLowerCase() !== 'одиночная');
        if (adminSeriesMode) adminSeriesMode.value = hasSeries ? 'series' : 'standalone';
        if (adminSeriesFields) adminSeriesFields.style.display = hasSeries ? 'flex' : 'none';
        if (adminSeriesNameInput) adminSeriesNameInput.value = hasSeries ? target.series : '';
        if (adminSeriesNumInput) adminSeriesNumInput.value = hasSeries ? (target.seriesNumber || '') : '';

        if (adminTropesInput) adminTropesInput.value = target.tropes || '';
        if (adminWarningsInput) adminWarningsInput.value = target.warnings || '';
        if (adminAnnotationInput) adminAnnotationInput.value = target.annotation || '';
        if (adminEndDateInput) adminEndDateInput.value = target.endAtRaw || '';

        uploadedCoverDataUrl = target.customCoverDataUrl || '';
        if (adminCoverPreview) {
            if (uploadedCoverDataUrl) {
                adminCoverPreview.src = uploadedCoverDataUrl;
                adminCoverPreview.style.display = 'block';
            } else {
                adminCoverPreview.src = '';
                adminCoverPreview.style.display = 'none';
            }
        }

        uploadedGalleryImages = Array.isArray(target.galleryImages) ? [...target.galleryImages] : [];
        renderGalleryPreviewThumbs();

        uploadedBookFileName = target.bookFileName || '';
        if (adminBookFileName) {
            adminBookFileName.textContent = uploadedBookFileName ? `Текущий файл: ${uploadedBookFileName}` : 'Файл книги пока не прикреплен';
        }

        if (adminEditBanner && adminEditBannerText) {
            adminEditBannerText.textContent = `Редактирование: ${target.title}`;
            adminEditBanner.style.display = 'flex';
        }
        if (adminSubmitBookBtn) adminSubmitBookBtn.textContent = 'Сохранить изменения';

        switchAdminSubTab('form');
    }

    function deleteAdminBook(bookId) {
        adminAddedBooks = adminAddedBooks.filter(b => b.id !== bookId);
        saveJsonArray(ADMIN_BOOKS_KEY, adminAddedBooks);

        if (editingBookId === bookId) {
            resetBookFormState();
        }
        if (selectedBuyBookId === bookId && buyAccessPanel) {
            selectedBuyBookId = null;
            buyAccessPanel.style.display = 'none';
        }

        renderAdminDraftsAndBooksList();
        updateTimers();
    }

    function getStatusLabelRu(state) {
        if (state === 'draft') return 'Черновик';
        if (state === 'upcoming') return 'Скоро появится в раннем доступе';
        return 'В раннем доступе';
    }

    function renderAdminDraftsAndBooksList() {
        if (adminDraftsBadge) {
            adminDraftsBadge.textContent = String(adminAddedBooks.length);
        }
        if (!adminDraftsList) return;
        adminDraftsList.innerHTML = '';

        if (!adminAddedBooks.length) {
            adminDraftsList.innerHTML = '<p class="empty-catalog-msg">Черновиков и добавленных книг пока нет.</p>';
            return;
        }

        [...adminAddedBooks].reverse().forEach((book) => {
            const box = document.createElement('div');
            box.className = 'notification-item';

            const stateLabel = getStatusLabelRu(getBookPublishState(book));
            const titleEl = document.createElement('p');
            titleEl.className = 'notification-title';
            titleEl.textContent = `${book.title} · ${stateLabel}`;

            const metaEl = document.createElement('p');
            metaEl.className = 'notification-meta';
            const fileInfo = book.bookFileName ? `Файл: ${book.bookFileName}` : 'Файл не загружен';
            const galleryCount = Array.isArray(book.galleryImages) ? book.galleryImages.length : 0;
            metaEl.textContent = `Автор: ${book.author || '—'} · ${fileInfo} · Артов в галерее: ${galleryCount}`;

            const timeEl = document.createElement('p');
            timeEl.className = 'notification-time';
            const dateParts = [];
            if (book.startAtRaw) dateParts.push(`Старт: ${book.startAtRaw}`);
            if (book.endAtRaw) dateParts.push(`Окончание: ${book.endAtRaw}`);
            timeEl.textContent = dateParts.length ? dateParts.join(' · ') : 'Даты не заданы';

            const actionsRow = document.createElement('div');
            actionsRow.className = 'notification-actions';

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'notif-mini-btn notif-tg-link';
            editBtn.textContent = 'Редактировать';
            editBtn.addEventListener('click', () => startEditingBook(book.id));

            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'notif-mini-btn notif-delete-btn';
            deleteBtn.textContent = 'Удалить';
            deleteBtn.addEventListener('click', () => deleteAdminBook(book.id));

            actionsRow.appendChild(editBtn);
            actionsRow.appendChild(deleteBtn);

            box.appendChild(titleEl);
            box.appendChild(metaEl);
            box.appendChild(timeEl);
            box.appendChild(actionsRow);
            adminDraftsList.appendChild(box);
        });
    }

    function renderEarlyBooks(activeBooks) {
        if (!earlyBooksList) return;
        earlyBooksList.innerHTML = '';

        if (!activeBooks.length) {
            earlyBooksList.innerHTML = '<p class="empty-catalog-msg">Сейчас нет открытых книг в раннем доступе.</p>';
            return;
        }

        const now = Date.now();

        activeBooks.forEach((book) => {
            const state = getBookPublishState(book);
            const canBuy = isBookPurchasableNow(book);
            const isExpanded = expandedBookIds.has(book.id);
            const isGalleryOpen = openGalleryBookIds.has(book.id);
            const isTropesOpen = openTropesBookIds.has(book.id);
            const isWarningsOpen = openWarningsBookIds.has(book.id);

            let countdownText = '';
            if (state === 'upcoming' && !canBuy) {
                const startMs = parseDateValue(book.startAtRaw);
                countdownText = startMs !== null && startMs > now
                    ? `Скоро появится в раннем доступе · Старт через: ${formatRemainingShort(startMs - now)}`
                    : 'Скоро появится в раннем доступе';
            } else {
                const endMs = parseDateValue(book.endAtRaw);
                countdownText = endMs !== null && endMs > now
                    ? `До закрытия: ${formatRemainingShort(endMs - now)}`
                    : '0дн 0ч 0мин';
            }

            const card = document.createElement('article');
            card.className = 'book-row-card';

            const mainRow = document.createElement('div');
            mainRow.className = 'book-row-main';

            const img = document.createElement('img');
            img.className = 'book-cover';
            img.src = book.customCoverDataUrl || `covers/${book.id}.PNG`;
            img.alt = book.title;
            img.onerror = function onCoverError() {
                this.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'><rect width='100%' height='100%' fill='%23F8EBF0'/></svg>";
            };

            const rightInfo = document.createElement('div');
            rightInfo.className = 'book-right-info';

            const seriesEl = document.createElement('p');
            seriesEl.className = 'book-series-line';
            seriesEl.textContent = formatSeriesLabel(book);

            const timerEl = document.createElement('p');
            timerEl.className = 'book-countdown-line';
            timerEl.textContent = countdownText;

            const titleEl = document.createElement('h3');
            titleEl.className = 'book-title';
            titleEl.textContent = book.title;

            const authorEl = document.createElement('p');
            authorEl.className = 'book-author';
            authorEl.textContent = book.author || 'Автор не указан';

            const fileStatusEl = document.createElement('p');
            fileStatusEl.className = 'book-file-status';
            fileStatusEl.textContent = book.bookFileName
                ? `Файл: ${book.bookFileName}`
                : 'Файл книги будет добавлен позже';

            const expandBtn = document.createElement('button');
            expandBtn.type = 'button';
            expandBtn.className = isExpanded ? 'card-expand-btn expanded' : 'card-expand-btn';
            expandBtn.setAttribute('aria-label', 'Подробнее о книге');
            expandBtn.innerHTML = arrowRightSvg;

            const detailsBox = document.createElement('div');
            detailsBox.className = isExpanded ? 'card-details-expand open' : 'card-details-expand';

            const galleryList = Array.isArray(book.galleryImages) ? book.galleryImages : [];
            if (galleryList.length) {
                const galleryBlock = document.createElement('div');
                galleryBlock.className = 'detail-block';

                const galleryTrigger = document.createElement('button');
                galleryTrigger.type = 'button';
                galleryTrigger.className = isGalleryOpen ? 'accordion-trigger-row open' : 'accordion-trigger-row';

                const galleryHeading = document.createElement('h4');
                galleryHeading.className = 'detail-heading';
                galleryHeading.textContent = 'Галерея';

                const galleryArrow = document.createElement('span');
                galleryArrow.className = 'mini-arrow-circle';
                galleryArrow.innerHTML = arrowRightSvg;

                const galleryGrid = document.createElement('div');
                galleryGrid.className = isGalleryOpen ? 'gallery-images-grid open' : 'gallery-images-grid';
                galleryList.forEach((src) => {
                    const artImg = document.createElement('img');
                    artImg.className = 'gallery-art-img';
                    artImg.src = src;
                    artImg.alt = `Арт к книге ${book.title}`;
                    galleryGrid.appendChild(artImg);
                });

                galleryTrigger.addEventListener('click', () => {
                    if (openGalleryBookIds.has(book.id)) {
                        openGalleryBookIds.delete(book.id);
                        galleryTrigger.classList.remove('open');
                        galleryGrid.classList.remove('open');
                    } else {
                        openGalleryBookIds.add(book.id);
                        galleryTrigger.classList.add('open');
                        galleryGrid.classList.add('open');
                    }
                });

                galleryTrigger.appendChild(galleryHeading);
                galleryTrigger.appendChild(galleryArrow);
                galleryBlock.appendChild(galleryTrigger);
                galleryBlock.appendChild(galleryGrid);
                detailsBox.appendChild(galleryBlock);
            }

            const tropesList = splitCommaList(book.tropes);
            if (tropesList.length) {
                const tropesBlock = document.createElement('div');
                tropesBlock.className = 'detail-block';

                const tropesTrigger = document.createElement('button');
                tropesTrigger.type = 'button';
                tropesTrigger.className = isTropesOpen ? 'accordion-trigger-row open' : 'accordion-trigger-row';

                const tropesHeading = document.createElement('h4');
                tropesHeading.className = 'detail-heading';
                tropesHeading.textContent = 'Тропы';

                const tropesArrow = document.createElement('span');
                tropesArrow.className = 'mini-arrow-circle';
                tropesArrow.innerHTML = arrowRightSvg;

                const tagsWrap = document.createElement('div');
                tagsWrap.className = isTropesOpen ? 'detail-tags-list open' : 'detail-tags-list';
                tropesList.forEach((t) => {
                    const tag = document.createElement('span');
                    tag.className = 'detail-tag';
                    tag.textContent = t;
                    tagsWrap.appendChild(tag);
                });

                tropesTrigger.addEventListener('click', () => {
                    if (openTropesBookIds.has(book.id)) {
                        openTropesBookIds.delete(book.id);
                        tropesTrigger.classList.remove('open');
                        tagsWrap.classList.remove('open');
                    } else {
                        openTropesBookIds.add(book.id);
                        tropesTrigger.classList.add('open');
                        tagsWrap.classList.add('open');
                    }
                });

                tropesTrigger.appendChild(tropesHeading);
                tropesTrigger.appendChild(tropesArrow);
                tropesBlock.appendChild(tropesTrigger);
                tropesBlock.appendChild(tagsWrap);
                detailsBox.appendChild(tropesBlock);
            }

            const warningsList = splitCommaList(book.warnings);
            if (warningsList.length) {
                const warningsBlock = document.createElement('div');
                warningsBlock.className = 'detail-block';

                const warningsTrigger = document.createElement('button');
                warningsTrigger.type = 'button';
                warningsTrigger.className = isWarningsOpen ? 'accordion-trigger-row open' : 'accordion-trigger-row';

                const warningsHeading = document.createElement('h4');
                warningsHeading.className = 'detail-heading';
                warningsHeading.textContent = 'Предупреждения';

                const warningsArrow = document.createElement('span');
                warningsArrow.className = 'mini-arrow-circle';
                warningsArrow.innerHTML = arrowRightSvg;

                const wTagsWrap = document.createElement('div');
                wTagsWrap.className = isWarningsOpen ? 'detail-tags-list open' : 'detail-tags-list';
                warningsList.forEach((w) => {
                    const tag = document.createElement('span');
                    tag.className = 'detail-tag';
                    tag.textContent = w;
                    wTagsWrap.appendChild(tag);
                });

                warningsTrigger.addEventListener('click', () => {
                    if (openWarningsBookIds.has(book.id)) {
                        openWarningsBookIds.delete(book.id);
                        warningsTrigger.classList.remove('open');
                        wTagsWrap.classList.remove('open');
                    } else {
                        openWarningsBookIds.add(book.id);
                        warningsTrigger.classList.add('open');
                        wTagsWrap.classList.add('open');
                    }
                });

                warningsTrigger.appendChild(warningsHeading);
                warningsTrigger.appendChild(warningsArrow);
                warningsBlock.appendChild(warningsTrigger);
                warningsBlock.appendChild(wTagsWrap);
                detailsBox.appendChild(warningsBlock);
            }

            if (book.annotation) {
                const annBlock = document.createElement('div');
                annBlock.className = 'detail-block annotation-block';

                const annHeading = document.createElement('h4');
                annHeading.className = 'detail-heading';
                annHeading.textContent = 'Аннотация';

                const annText = document.createElement('p');
                annText.className = 'detail-annotation-text';
                annText.textContent = book.annotation;

                annBlock.appendChild(annHeading);
                annBlock.appendChild(annText);
                detailsBox.appendChild(annBlock);
            }

            if (canBuy) {
                const buyBookBtn = document.createElement('button');
                buyBookBtn.type = 'button';
                buyBookBtn.className = 'secondary-btn book-buy-btn';
                buyBookBtn.textContent = 'Купить ранний доступ';
                buyBookBtn.addEventListener('click', () => {
                    selectedBuyBookId = book.id;
                    if (buyAccessPanel) {
                        buyAccessPanel.style.display = 'flex';
                        buyAccessPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }
                    updateTimers();
                });
                detailsBox.appendChild(buyBookBtn);
            } else {
                const upcomingNoticeBtn = document.createElement('button');
                upcomingNoticeBtn.type = 'button';
                upcomingNoticeBtn.className = 'upcoming-status-btn';
                upcomingNoticeBtn.disabled = true;
                upcomingNoticeBtn.textContent = 'Скоро появится в раннем доступе';
                detailsBox.appendChild(upcomingNoticeBtn);
            }

            expandBtn.addEventListener('click', () => {
                if (expandedBookIds.has(book.id)) {
                    expandedBookIds.delete(book.id);
                    expandBtn.classList.remove('expanded');
                    detailsBox.classList.remove('open');
                    if (selectedBuyBookId === book.id && buyAccessPanel) {
                        selectedBuyBookId = null;
                        buyAccessPanel.style.display = 'none';
                    }
                } else {
                    expandedBookIds.add(book.id);
                    expandBtn.classList.add('expanded');
                    detailsBox.classList.add('open');
                }
            });

            rightInfo.appendChild(seriesEl);
            rightInfo.appendChild(timerEl);
            rightInfo.appendChild(titleEl);
            rightInfo.appendChild(authorEl);
            rightInfo.appendChild(fileStatusEl);
            rightInfo.appendChild(expandBtn);

            mainRow.appendChild(img);
            mainRow.appendChild(rightInfo);

            card.appendChild(mainRow);
            card.appendChild(detailsBox);
            earlyBooksList.appendChild(card);
        });
    }

    function updateBuyPanelTimer(activeBooks) {
        if (!buyAccessPanel || !buyCountdownValueEl) return;
        const chosenBook = activeBooks.find(b => b.id === selectedBuyBookId && isBookPurchasableNow(b));
        if (!chosenBook) {
            selectedBuyBookId = null;
            buyAccessPanel.style.display = 'none';
            return;
        }

        const endMs = parseDateValue(chosenBook.endAtRaw);
        const now = Date.now();
        if (endMs !== null && endMs > now) {
            buyCountdownValueEl.textContent = formatRemainingShort(endMs - now);
        } else {
            buyCountdownValueEl.textContent = '0дн 0ч 0мин';
        }
    }

    function updateTimers() {
        const activeBooks = getActiveEarlyAccessBooks();
        renderEarlyBooks(activeBooks);
        updateBuyPanelTimer(activeBooks);
    }

    async function loadEarlyAccessBooks() {
        if (earlyBooksList) {
            earlyBooksList.innerHTML = '<p class="empty-catalog-msg">Загрузка книг...</p>';
        }
        try {
            const res = await fetch(CSV_URL);
            const csvText = await res.text();
            sheetBooks = parseCSV(csvText);
            updateTimers();

            if (timerInterval) clearInterval(timerInterval);
            timerInterval = setInterval(updateTimers, 1000);
        } catch (err) {
            sheetBooks = [];
            updateTimers();
            if (timerInterval) clearInterval(timerInterval);
            timerInterval = setInterval(updateTimers, 1000);
        }
    }

    function renderNotificationsList() {
        if (adminNotifBadge) {
            adminNotifBadge.textContent = String(purchaseNotifications.length);
        }
        if (!adminNotificationsList) return;
        adminNotificationsList.innerHTML = '';

        if (!purchaseNotifications.length) {
            adminNotificationsList.innerHTML = '<p class="empty-catalog-msg">Уведомлений о покупках пока нет.</p>';
            return;
        }

        [...purchaseNotifications].reverse().forEach((item) => {
            const box = document.createElement('div');
            box.className = 'notification-item';

            const titleEl = document.createElement('p');
            titleEl.className = 'notification-title';
            titleEl.textContent = `Покупка: ${item.bookTitle}`;

            const buyerEl = document.createElement('p');
            buyerEl.className = 'notification-meta';
            buyerEl.textContent = `Покупатель: ${item.userName || 'Без имени'} (@${item.userNickname || 'без никнейма'}) · ID: ${item.userId}`;

            const fileEl = document.createElement('p');
            fileEl.className = 'notification-meta';
            fileEl.textContent = item.bookFileName ? `Файл: ${item.bookFileName}` : 'Файл книги: будет добавлен позже';

            const timeEl = document.createElement('p');
            timeEl.className = 'notification-time';
            timeEl.textContent = item.createdAtText || '';

            const actionsRow = document.createElement('div');
            actionsRow.className = 'notification-actions';

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'notif-mini-btn notif-copy-btn';
            copyBtn.textContent = 'Копировать ID';
            copyBtn.addEventListener('click', () => {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(String(item.userId));
                }
                copyBtn.textContent = 'Скопировано';
                setTimeout(() => {
                    copyBtn.textContent = 'Копировать ID';
                }, 1200);
            });

            if (item.userId && /^\d+$/.test(String(item.userId))) {
                const tgLink = document.createElement('a');
                tgLink.className = 'notif-mini-btn notif-tg-link';
                tgLink.href = `tg://user?id=${item.userId}`;
                tgLink.textContent = 'Открыть чат в Telegram';
                actionsRow.appendChild(tgLink);
            }

            actionsRow.appendChild(copyBtn);

            box.appendChild(titleEl);
            box.appendChild(buyerEl);
            box.appendChild(fileEl);
            box.appendChild(timeEl);
            box.appendChild(actionsRow);
            adminNotificationsList.appendChild(box);
        });
    }

    function hideAllMainScreens() {
        if (accessGate) accessGate.style.display = 'none';
        if (earlyAccessHome) earlyAccessHome.style.display = 'none';
        if (adminPanel) adminPanel.style.display = 'none';
    }

    function renderUnlockedState() {
        hideAllMainScreens();
        isAdminUnlocked = false;
        if (earlyAccessHome) earlyAccessHome.style.display = 'block';
        if (logoutToggleBtn) logoutToggleBtn.style.display = 'inline-flex';
        if (appContainer) appContainer.style.justifyContent = 'flex-start';
        loadEarlyAccessBooks();
    }

    function renderLockedState() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        isAdminUnlocked = false;
        selectedBuyBookId = null;
        hideAllMainScreens();
        if (buyAccessPanel) buyAccessPanel.style.display = 'none';
        if (logoutModal) logoutModal.style.display = 'none';
        if (logoutToggleBtn) logoutToggleBtn.style.display = 'none';
        if (accessGate) accessGate.style.display = 'block';
        if (appContainer) appContainer.style.justifyContent = 'center';
        hideError();
    }

    function renderAdminPanelState() {
        hideAllMainScreens();
        if (adminPanel) adminPanel.style.display = 'flex';
        if (appContainer) appContainer.style.justifyContent = 'flex-start';
        renderAdminDraftsAndBooksList();
        renderNotificationsList();
    }

    function syncPaymentButtonVisibility() {
        if (!proceedPaymentBtn) return;
        const bothChecked = Boolean(
            agreeTermsCheckbox &&
            agreeTermsCheckbox.checked &&
            agreePrivacyCheckbox &&
            agreePrivacyCheckbox.checked
        );
        proceedPaymentBtn.style.display = bothChecked ? 'block' : 'none';
    }

    function openDocModal(title, content) {
        if (!docModal || !docModalTitle || !docModalBody) return;
        docModalTitle.textContent = title;
        docModalBody.textContent = content;
        docModal.style.display = 'flex';
    }

    renderAdminDraftsAndBooksList();
    renderNotificationsList();

    const savedSessionRaw = localStorage.getItem(STORAGE_KEY);
    if (savedSessionRaw) {
        try {
            const savedSession = JSON.parse(savedSessionRaw);
            if (savedSession && savedSession.nickname && savedSession.name && savedSession.code === VALID_ACCESS_CODE) {
                renderUnlockedState();
            } else {
                renderLockedState();
            }
        } catch (e) {
            renderLockedState();
        }
    } else {
        renderLockedState();
    }

    if (accessForm) {
        accessForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideError();

            const enteredCode = codeInput ? codeInput.value.trim() : '';
            const enteredNickname = nicknameInput ? nicknameInput.value.trim() : '';
            const enteredName = nameInput ? nameInput.value.trim() : '';

            if (!enteredCode) {
                showError('Введите личный код.');
                return;
            }
            if (!enteredNickname) {
                showError('Введите никнейм.');
                return;
            }
            if (!enteredName) {
                showError('Введите ваше имя.');
                return;
            }
            if (enteredCode !== VALID_ACCESS_CODE) {
                showError('Неверный код доступа.');
                return;
            }

            const silentTgId = getSilentTelegramId();
            const normalizedNick = enteredNickname.toLowerCase();
            const registry = getNicknameRegistry();
            const ownerTgId = registry[normalizedNick];

            if (ownerTgId && ownerTgId !== silentTgId) {
                showError('Этот никнейм уже занят. Выберите другой.');
                return;
            }

            saveNicknameToRegistry(normalizedNick, silentTgId);

            const sessionPayload = {
                code: enteredCode,
                nickname: enteredNickname,
                name: enteredName,
                tgId: silentTgId,
                unlockedAt: new Date().toISOString()
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionPayload));
            if (codeInput) codeInput.value = '';
            if (nicknameInput) nicknameInput.value = '';
            if (nameInput) nameInput.value = '';

            await postToReviewsSheet({
                action: 'register',
                userId: silentTgId,
                userName: enteredName,
                userNickname: enteredNickname,
                reviewText: `Регистрация в раннем доступе (@${enteredNickname}, ${enteredName})`
            });

            renderUnlockedState();
        });
    }

    if (adminToggleBtn && adminAuthModal) {
        adminToggleBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            if (errorPopover) errorPopover.style.display = 'none';
            if (isAdminUnlocked) {
                renderAdminPanelState();
                return;
            }
            if (adminAuthError) {
                adminAuthError.textContent = '';
                adminAuthError.style.display = 'none';
            }
            if (adminPasswordInput) adminPasswordInput.value = '';
            adminAuthModal.style.display = 'flex';
        });
    }

    if (cancelAdminAuthBtn && adminAuthModal) {
        cancelAdminAuthBtn.addEventListener('click', () => {
            adminAuthModal.style.display = 'none';
        });

        adminAuthModal.addEventListener('click', (event) => {
            if (event.target === adminAuthModal) {
                adminAuthModal.style.display = 'none';
            }
        });
    }

    if (submitAdminAuthBtn) {
        submitAdminAuthBtn.addEventListener('click', () => {
            const enteredPass = adminPasswordInput ? adminPasswordInput.value.trim() : '';
            if (enteredPass !== ADMIN_PASSWORD) {
                if (adminAuthError) {
                    adminAuthError.textContent = 'Неверный пароль администратора.';
                    adminAuthError.style.display = 'block';
                }
                return;
            }
            isAdminUnlocked = true;
            if (adminAuthModal) adminAuthModal.style.display = 'none';
            renderAdminPanelState();
        });
    }

    if (closeAdminPanelBtn) {
        closeAdminPanelBtn.addEventListener('click', () => {
            const hasSession = Boolean(getCurrentSession());
            if (hasSession) {
                renderUnlockedState();
            } else {
                renderLockedState();
            }
        });
    }

    if (adminBookStatus) {
        adminBookStatus.addEventListener('change', syncStartDateFieldVisibility);
    }

    if (adminTabAddBook) {
        adminTabAddBook.addEventListener('click', () => switchAdminSubTab('form'));
    }
    if (adminTabDrafts) {
        adminTabDrafts.addEventListener('click', () => switchAdminSubTab('drafts'));
    }
    if (adminTabNotifications) {
        adminTabNotifications.addEventListener('click', () => switchAdminSubTab('notifications'));
    }

    if (cancelEditBookBtn) {
        cancelEditBookBtn.addEventListener('click', () => {
            clearAdminFormStatus();
            resetBookFormState();
        });
    }

    if (adminSeriesMode && adminSeriesFields) {
        adminSeriesMode.addEventListener('change', () => {
            adminSeriesFields.style.display = adminSeriesMode.value === 'series' ? 'flex' : 'none';
        });
    }

    if (adminCoverInput) {
        adminCoverInput.addEventListener('change', () => {
            const file = adminCoverInput.files && adminCoverInput.files[0];
            if (!file) {
                if (adminCoverPreview && !uploadedCoverDataUrl) adminCoverPreview.style.display = 'none';
                return;
            }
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

            let loadedCount = 0;
            const nextImages = [...uploadedGalleryImages];
            files.forEach((file) => {
                const reader = new FileReader();
                reader.onload = () => {
                    if (typeof reader.result === 'string') {
                        nextImages.push(reader.result);
                    }
                    loadedCount += 1;
                    if (loadedCount === files.length) {
                        uploadedGalleryImages = nextImages;
                        renderGalleryPreviewThumbs();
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
            }
            if (adminBookFileName) {
                adminBookFileName.textContent = uploadedBookFileName ? `Выбран файл: ${uploadedBookFileName}` : '';
            }
        });
    }

    if (addBookForm) {
        addBookForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            clearAdminFormStatus();

            const publishState = adminBookStatus ? adminBookStatus.value : 'published';
            const startDateValue = adminStartDateInput ? adminStartDateInput.value.trim() : '';
            const title = adminTitleInput ? adminTitleInput.value.trim() : '';
            const author = adminAuthorInput ? adminAuthorInput.value.trim() : '';
            const seriesMode = adminSeriesMode ? adminSeriesMode.value : 'standalone';
            const seriesName = seriesMode === 'series' && adminSeriesNameInput ? adminSeriesNameInput.value.trim() : '';
            const seriesNumber = seriesMode === 'series' && adminSeriesNumInput ? adminSeriesNumInput.value.trim() : '';
            const tropes = adminTropesInput ? adminTropesInput.value.trim() : '';
            const warnings = adminWarningsInput ? adminWarningsInput.value.trim() : '';
            const annotation = adminAnnotationInput ? adminAnnotationInput.value.trim() : '';
            const endDateValue = adminEndDateInput ? adminEndDateInput.value.trim() : '';

            if (!title) {
                setAdminFormStatus('Укажите название книги.');
                return;
            }
            if (!author) {
                setAdminFormStatus('Укажите автора книги.');
                return;
            }

            let earlyFlag = 'открыт';
            if (publishState === 'draft') earlyFlag = 'черновик';
            if (publishState === 'upcoming') earlyFlag = 'скоро';

            const bookRecord = {
                id: editingBookId || `early_${Date.now()}`,
                title: title,
                author: author,
                series: seriesMode === 'series' ? (seriesName || 'Без серии') : '',
                tropes: tropes,
                annotation: annotation,
                seriesNumber: seriesNumber,
                pages: '',
                warnings: warnings,
                earlyAccessFlag: earlyFlag,
                startAtRaw: publishState === 'upcoming' ? startDateValue : '',
                endAtRaw: endDateValue,
                publishState: publishState,
                customCoverDataUrl: uploadedCoverDataUrl,
                galleryImages: [...uploadedGalleryImages],
                bookFileName: uploadedBookFileName
            };

            const existingIdx = adminAddedBooks.findIndex(b => b.id === bookRecord.id);
            if (existingIdx !== -1) {
                adminAddedBooks[existingIdx] = bookRecord;
            } else {
                adminAddedBooks.push(bookRecord);
            }
            saveJsonArray(ADMIN_BOOKS_KEY, adminAddedBooks);

            if (SCRIPT_URL && publishState !== 'draft') {
                try {
                    await fetch(SCRIPT_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                        body: JSON.stringify({
                            action: 'add_early_book',
                            book: {
                                id: bookRecord.id,
                                title: bookRecord.title,
                                author: bookRecord.author,
                                series: bookRecord.series,
                                seriesNumber: bookRecord.seriesNumber,
                                tropes: bookRecord.tropes,
                                warnings: bookRecord.warnings,
                                annotation: bookRecord.annotation,
                                galleryCount: bookRecord.galleryImages.length,
                                bookFileName: bookRecord.bookFileName,
                                earlyAccess: earlyFlag,
                                startAt: bookRecord.startAtRaw,
                                endAt: bookRecord.endAtRaw
                            }
                        })
                    });
                } catch (e) {
                    // Игнорируем ошибку сети при офлайн-сохранении
                }
            }

            let savedStatusMsg = 'Книга сохранена в раннем доступе.';
            if (publishState === 'draft') {
                savedStatusMsg = 'Черновик сохранен. Вы можете отредактировать его и выложить позже.';
            } else if (publishState === 'upcoming') {
                savedStatusMsg = 'Книга добавлена со статусом «Скоро появится в раннем доступе».';
            }

            resetBookFormState();
            setAdminFormStatus(savedStatusMsg);
            renderAdminDraftsAndBooksList();
            updateTimers();
        });
    }

    if (logoutToggleBtn && logoutModal) {
        logoutToggleBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            if (errorPopover) errorPopover.style.display = 'none';
            logoutModal.style.display = 'flex';
        });
    }

    if (cancelLogoutBtn && logoutModal) {
        cancelLogoutBtn.addEventListener('click', () => {
            logoutModal.style.display = 'none';
        });

        logoutModal.addEventListener('click', (event) => {
            if (event.target === logoutModal) {
                logoutModal.style.display = 'none';
            }
        });
    }

    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEY);
            renderLockedState();
        });
    }

    if (agreeTermsCheckbox) {
        agreeTermsCheckbox.addEventListener('change', syncPaymentButtonVisibility);
    }

    if (agreePrivacyCheckbox) {
        agreePrivacyCheckbox.addEventListener('change', syncPaymentButtonVisibility);
    }

    if (openTermsBtn) {
        openTermsBtn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            openDocModal('Условия предоставления раннего доступа', TERMS_TEXT);
        });
    }

    if (openPrivacyBtn) {
        openPrivacyBtn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            openDocModal('Политика обработки персональных данных', PRIVACY_TEXT);
        });
    }

    if (closeDocModalBtn && docModal) {
        closeDocModalBtn.addEventListener('click', () => {
            docModal.style.display = 'none';
        });

        docModal.addEventListener('click', (event) => {
            if (event.target === docModal) {
                docModal.style.display = 'none';
            }
        });
    }

    if (proceedPaymentBtn) {
        proceedPaymentBtn.addEventListener('click', async () => {
            const chosenBook = getAllCombinedBooks().find(b => b.id === selectedBuyBookId);
            const session = getCurrentSession() || {};
            const buyerId = getSilentTelegramId();
            const buyerName = session.name || 'Без имени';
            const buyerNickname = session.nickname || 'без никнейма';
            const bookTitle = chosenBook ? chosenBook.title : 'Неизвестная книга';
            const bookFile = chosenBook ? chosenBook.bookFileName : '';

            const notifEntry = {
                id: `notif_${Date.now()}`,
                userId: buyerId,
                userName: buyerName,
                userNickname: buyerNickname,
                bookId: chosenBook ? chosenBook.id : '',
                bookTitle: bookTitle,
                bookFileName: bookFile,
                createdAtText: new Date().toLocaleString('ru-RU')
            };

            purchaseNotifications.push(notifEntry);
            saveJsonArray(PURCHASE_NOTIFS_KEY, purchaseNotifications);
            renderNotificationsList();

            await postToReviewsSheet({
                action: 'purchase',
                bookId: notifEntry.bookId,
                bookTitle: bookTitle,
                userId: buyerId,
                userName: buyerName,
                userNickname: buyerNickname,
                reviewText: `Покупка раннего доступа: «${bookTitle}» (${buyerName}, @${buyerNickname})`
            });

            if (tg && tg.showAlert) {
                tg.showAlert(`Заявка на покупку книги «${bookTitle}» зафиксирована. Уведомление отправлено в панель администратора.`);
            }
        });
    }

    if (errorToggleBtn && errorPopover) {
        errorToggleBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = errorPopover.style.display === 'flex';
            errorPopover.style.display = isOpen ? 'none' : 'flex';
            clearReportStatus();
        });

        document.addEventListener('click', (event) => {
            if (
                errorPopover.style.display === 'flex' &&
                !errorPopover.contains(event.target) &&
                !errorToggleBtn.contains(event.target)
            ) {
                errorPopover.style.display = 'none';
            }
        });
    }

    if (sendErrorBtn && errorInput) {
        sendErrorBtn.addEventListener('click', async () => {
            const reportText = errorInput.value.trim();
            if (!reportText) {
                setReportStatus('Опишите ошибку перед отправкой.');
                return;
            }

            const sessionData = getCurrentSession() || {};
            const userId = getSilentTelegramId();
            const nickname = sessionData.nickname || 'без никнейма';
            const userName = sessionData.name || 'без имени';
            const formattedMessage = `Пользователь ID: ${userId} (@${nickname}, имя: ${userName}) сообщил об ошибке. ${reportText}`;

            if (!SCRIPT_URL) {
                setReportStatus('Укажите адрес обработчика в SCRIPT_URL.');
                return;
            }

            sendErrorBtn.disabled = true;
            setReportStatus('Отправляем...');

            try {
                await fetch(SCRIPT_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({
                        type: 'error_report',
                        userId: userId,
                        nickname: nickname,
                        name: userName,
                        messageText: reportText,
                        formattedText: formattedMessage
                    })
                });
                errorInput.value = '';
                setReportStatus('Сообщение отправлено.');
                setTimeout(() => {
                    if (errorPopover) errorPopover.style.display = 'none';
                    clearReportStatus();
                }, 1200);
            } catch (e) {
                setReportStatus('Не удалось отправить. Проверьте сеть.');
            } finally {
                sendErrorBtn.disabled = false;
            }
        });
    }
});
