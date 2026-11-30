document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    if (tg) {
        tg.expand();
        if (tg.requestFullscreen) {
            tg.requestFullscreen();
        }
    }

    const SESSION_KEY = 'wombooks_user_session';
    const NICKNAME_REGISTRY_KEY = 'wombooks_nickname_registry';
    const ACCESS_CODE = 'wmbooks';

    const csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQofE7L59iFriQgwIJ-P0MclqfZ2QhBHR-zbk6FgaaZ7VSJ_dmtv823zjZkXBRWDodnCJ11B_Pa1oPc/pub?output=csv';
    const scriptUrl = 'https://script.google.com/macros/s/AKfycbxF_KGJfmq8npELJDMecB1QxRl0zew1W6K8S18vRQ9CP4lf_DWc_RIdstdCqk_v1auX/exec';

    const heartEmpty = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const heartFilled = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const arrowRightSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    const moonSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    const sunSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

    let toastTimeout;
    window.showToast = function(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.innerText = message;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    };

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

    // Элементы авторизации / регистрации
    const authGate = document.getElementById('auth-gate');
    const mainLibrary = document.getElementById('main-library');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const authForm = document.getElementById('auth-form');
    const authNicknameInput = document.getElementById('auth-nickname-input');
    const nicknamePolicyHint = document.getElementById('nickname-policy-hint');
    const authPasswordInput = document.getElementById('auth-password-input');
    const authError = document.getElementById('auth-error');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authModeSwitchBtn = document.getElementById('auth-mode-switch-btn');

    let isLoginMode = false;

    function getSilentTelegramId() {
        const tgUser = tg && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
        return tgUser && tgUser.id ? String(tgUser.id) : 'local_user';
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

    function saveNicknameRegistry(reg) {
        localStorage.setItem(NICKNAME_REGISTRY_KEY, JSON.stringify(reg));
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

    function updateAuthModeUI() {
        hideAuthError();
        if (isLoginMode) {
            if (authTitle) authTitle.textContent = 'Вход в аккаунт';
            if (authSubtitle) authSubtitle.textContent = 'Введите ваш закрепленный никнейм и код доступа';
            if (nicknamePolicyHint) nicknamePolicyHint.style.display = 'none';
            if (authSubmitBtn) authSubmitBtn.textContent = 'Войти';
            if (authModeSwitchBtn) authModeSwitchBtn.textContent = 'Зарегистрироваться';
        } else {
            if (authTitle) authTitle.textContent = 'Регистрация';
            if (authSubtitle) authSubtitle.textContent = 'Введите уникальный никнейм и код доступа';
            if (nicknamePolicyHint) nicknamePolicyHint.style.display = 'block';
            if (authSubmitBtn) authSubmitBtn.textContent = 'Зарегистрироваться';
            if (authModeSwitchBtn) authModeSwitchBtn.textContent = 'Войти в аккаунт';
        }
    }

    if (authModeSwitchBtn) {
        authModeSwitchBtn.addEventListener('click', () => {
            isLoginMode = !isLoginMode;
            updateAuthModeUI();
        });
    }

    // Состояние библиотеки
    let allBooks = [];
    let allRatings = [];
    let savedBookIds = JSON.parse(localStorage.getItem('wombooks_saved')) || [];
    let readBookIds = JSON.parse(localStorage.getItem('wombooks_read')) || [];
    let currentUserName = 'Читатель';
    let currentProfileTab = 'saved';
    let currentOpenBookId = null;
    let currentRating = 0;
    let activeTropeName = null;
    let libraryInitialized = false;

    const tropesMapping = {
        "От ненависти до любви": ["от ненависти до любви", "от неприязни до любви", "враги любовники"],
        "Спортивные романы": ["хоккей", "спорт", "спортивный роман", "спортсмены", "баскетбол", "бейсбол"],
        "Миллиардеры": ["он – миллиардер", "миллиардеры", "богатый парень"],
        "Мафия": ["мафия", "криминал", "бандиты", "босс мафии"],
        "Фиктивные отношения": ["вынужденный брак", "фиктивный брак", "фейковые отношения"]
    };

    const searchGrid = document.getElementById('search-grid');
    const recentBooksList = document.getElementById('recent-books-list');
    const recentSection = document.getElementById('recent-section');
    const authorsContainer = document.getElementById('authors-container');
    const standalonesContainer = document.getElementById('standalones-container');
    const tropesContainer = document.getElementById('tropes-container');
    const tropesMenu = document.getElementById('tropes-menu');
    const tropesBooksGrid = document.getElementById('tropes-books-grid');
    const searchInput = document.getElementById('main-search-input');
    const searchClearBtn = document.getElementById('search-clear-btn');

    const pageHome = document.getElementById('page-home');
    const pageAll = document.getElementById('page-all');
    const pageProfile = document.getElementById('page-profile');
    const pageDetails = document.getElementById('page-book-details');
    const bottomNav = document.getElementById('bottom-nav');

    const filterAuthors = document.getElementById('filter-authors');
    const filterTropes = document.getElementById('filter-tropes');
    const filterStandalones = document.getElementById('filter-standalones');
    const navHome = document.getElementById('nav-home');
    const navAll = document.getElementById('nav-all');
    const navProfile = document.getElementById('nav-profile');
    const tabSaved = document.getElementById('tab-saved');
    const tabRead = document.getElementById('tab-read');

    function enterLibrary(sessionData) {
        currentUserName = sessionData.nickname || 'Читатель';
        localStorage.setItem('wombooks_nickname', currentUserName);

        if (authGate) authGate.style.display = 'none';
        if (mainLibrary) mainLibrary.style.display = 'block';

        if (!libraryInitialized) {
            libraryInitialized = true;
            fetchBooksAndRatings();
        } else {
            updateProfileStats();
        }
    }

    window.logoutAccount = function() {
        localStorage.removeItem(SESSION_KEY);
        if (mainLibrary) mainLibrary.style.display = 'none';
        if (authGate) authGate.style.display = 'flex';
        isLoginMode = true;
        updateAuthModeUI();
    };

    const existingSessionRaw = localStorage.getItem(SESSION_KEY);
    if (existingSessionRaw) {
        try {
            const parsedSession = JSON.parse(existingSessionRaw);
            if (parsedSession && parsedSession.nickname) {
                enterLibrary(parsedSession);
            }
        } catch (e) {
            // Остаемся на экране авторизации
        }
    }

    if (authForm) {
        authForm.addEventListener('submit', (event) => {
            event.preventDefault();
            hideAuthError();

            const rawNick = authNicknameInput ? authNicknameInput.value.trim() : '';
            const rawPass = authPasswordInput ? authPasswordInput.value.trim() : '';

            if (!rawNick) {
                showAuthError('Введите никнейм.');
                return;
            }
            if (!rawPass) {
                showAuthError('Введите код доступа.');
                return;
            }
            if (rawPass !== ACCESS_CODE) {
                showAuthError('Неверный код доступа.');
                return;
            }

            const normalizedNick = rawNick.toLowerCase();
            const silentTgId = getSilentTelegramId();
            const registry = getNicknameRegistry();
            const existingRecord = registry[normalizedNick];

            if (isLoginMode) {
                if (!existingRecord) {
                    showAuthError('Аккаунт с таким никнеймом не найден. Зарегистрируйтесь.');
                    return;
                }
                if (existingRecord.tgId && existingRecord.tgId !== 'local_user' && silentTgId !== 'local_user' && existingRecord.tgId !== silentTgId) {
                    showAuthError('Этот никнейм закреплен за другим пользователем.');
                    return;
                }
            } else {
                if (existingRecord && existingRecord.tgId !== silentTgId) {
                    showAuthError('Этот никнейм уже занят другим пользователем. Выберите другой.');
                    return;
                }
                registry[normalizedNick] = {
                    nickname: rawNick,
                    tgId: silentTgId,
                    createdAt: new Date().toISOString()
                };
                saveNicknameRegistry(registry);
            }

            const sessionPayload = {
                nickname: existingRecord ? existingRecord.nickname : rawNick,
                tgId: silentTgId
            };
            localStorage.setItem(SESSION_KEY, JSON.stringify(sessionPayload));

            if (authNicknameInput) authNicknameInput.value = '';
            if (authPasswordInput) authPasswordInput.value = '';
            enterLibrary(sessionPayload);
        });
    }

    window.toggleTheme = function() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('wombooks_theme', isDark ? 'dark' : 'light');
        if (themeBtn) themeBtn.innerHTML = isDark ? sunSvg : moonSvg;

        if (tg && tg.setHeaderColor) tg.setHeaderColor(isDark ? '#121212' : '#FFFFFF');
        if (tg && tg.setBackgroundColor) tg.setBackgroundColor(isDark ? '#121212' : '#FFFFFF');
    };

    function getRecentBooks() {
        return allBooks.slice(-4).reverse();
    }

    function getRatingText(rating) {
        if (!rating || rating === 0 || rating === '0') {
            return '<span style="color: var(--gray-text); font-weight: 500;">0.00</span>';
        }
        return `<span style="color: var(--shadow-pink); font-weight: 600;">${parseFloat(rating).toFixed(2)}</span>`;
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

    if (searchClearBtn && searchInput) {
        searchClearBtn.addEventListener('click', () => {
            searchInput.value = '';
            searchClearBtn.style.display = 'none';
            searchGrid.style.display = 'none';
            recentSection.style.display = 'block';
            searchInput.focus();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (query === '') {
                searchClearBtn.style.display = 'none';
                searchGrid.style.display = 'none';
                recentSection.style.display = 'block';
                return;
            }
            searchClearBtn.style.display = 'flex';
            recentSection.style.display = 'none';
            searchGrid.style.display = 'flex';

            const filtered = allBooks.filter(b => {
                const t = (b.title || '').toLowerCase();
                const a = (b.author || '').toLowerCase();
                const s = (b.series || '').toLowerCase();
                return t.includes(query) || a.includes(query) || s.includes(query);
            });
            renderBooksToList(filtered, searchGrid);
        });
    }

    async function fetchBooksAndRatings() {
        if (recentBooksList) {
            recentBooksList.innerHTML = '<div class="loader-container"><div class="loader"></div></div>';
        }
        try {
            const response = await fetch(csvUrl);
            const data = await response.text();
            parseCSV(data);

            renderBooksToList(getRecentBooks(), recentBooksList);
            renderAuthorsList();
            loadRatingsAsync();
        } catch (error) {
            if (recentBooksList) {
                recentBooksList.innerHTML = '<p style="text-align:center; font-size: 13px; color: var(--shadow-pink);">Ошибка загрузки.</p>';
            }
        }
    }

    async function loadRatingsAsync() {
        try {
            const ratingsResponse = await fetch(scriptUrl);
            allRatings = await ratingsResponse.json();
            calculateRatings();

            renderBooksToList(getRecentBooks(), recentBooksList);
            if (pageAll && pageAll.style.display === 'block') {
                if (authorsContainer.style.display === 'block') renderAuthorsList();
                else if (standalonesContainer.style.display === 'flex') renderStandalonesList();
                else if (tropesContainer.style.display === 'block' && activeTropeName) filterBooksByTrope(activeTropeName);
            }
            if (pageProfile && pageProfile.style.display === 'block') renderProfileBooks();

            updateProfileStats();

            if (currentOpenBookId && pageDetails && pageDetails.style.display === 'block') {
                const book = allBooks.find(b => b.id === currentOpenBookId);
                const ratingBox = document.getElementById('details-rating-box');
                if (book && ratingBox) ratingBox.innerHTML = getRatingText(book.rating);
            }
        } catch (e) {
            // Оценки не загрузились
        }
    }

    function updateProfileStats() {
        const userId = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id) || currentUserName;
        const myReviews = allRatings.filter(r => String(r.userId) === String(userId) || String(r.userName) === String(currentUserName));

        let detailedCount = 0;
        myReviews.forEach(r => {
            if (r.reviewText && r.reviewText.trim().split(/\s+/).length >= 5) {
                detailedCount++;
            }
        });

        const displayNameEl = document.getElementById('profile-display-name');
        const statusTextEl = document.getElementById('profile-status-text');
        const countTextEl = document.getElementById('review-count-text');
        const fillEl = document.getElementById('review-progress-fill');
        const hintTextEl = document.getElementById('progress-hint-text');

        if (displayNameEl) displayNameEl.innerText = currentUserName;

        if (detailedCount >= 5) {
            if (statusTextEl) statusTextEl.innerText = 'Книжный эксперт';
            if (countTextEl) countTextEl.innerText = `${detailedCount} (Цель достигнута!)`;
            if (fillEl) fillEl.style.width = '100%';
            if (hintTextEl) hintTextEl.style.display = 'none';
        } else {
            if (statusTextEl) statusTextEl.innerText = 'Новичок';
            if (countTextEl) countTextEl.innerText = `${detailedCount}/5`;
            if (fillEl) fillEl.style.width = `${(detailedCount / 5) * 100}%`;
            if (hintTextEl) hintTextEl.style.display = 'block';
        }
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
        if (currentProfileTab === 'saved') {
            renderBooksToList(allBooks.filter(book => savedBookIds.includes(book.id)), grid);
        } else {
            renderBooksToList(allBooks.filter(book => readBookIds.includes(book.id)), grid);
        }
    }

    function calculateRatings() {
        const ratingsByBook = {};
        allRatings.forEach(r => {
            if (!ratingsByBook[r.bookId]) ratingsByBook[r.bookId] = [];
            ratingsByBook[r.bookId].push(r.rating);
        });

        allBooks.forEach(book => {
            if (ratingsByBook[book.id]) {
                const sum = ratingsByBook[book.id].reduce((a, b) => a + b, 0);
                book.rating = sum / ratingsByBook[book.id].length;
            } else {
                book.rating = 0;
            }
        });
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

        allBooks = [];
        for (let i = 1; i < arr.length; i++) {
            if (arr[i].length >= 2 && arr[i][0]) {
                const galleryRaw = galleryIdx !== -1 && arr[i][galleryIdx] ? arr[i][galleryIdx].trim() : '';
                allBooks.push({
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
                    rating: 0
                });
            }
        }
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
            showToast('Книга добавлена в сохраненные');

            const readIndex = readBookIds.indexOf(id);
            if (readIndex > -1) {
                readBookIds.splice(readIndex, 1);
                localStorage.setItem('wombooks_read', JSON.stringify(readBookIds));

                const card = btnElement.closest('.book-row-card');
                if (card) {
                    const img = card.querySelector('.book-cover');
                    if (img) img.classList.remove('read-opacity');
                    const badge = card.querySelector('.cover-read-badge');
                    if (badge) badge.remove();
                }
            }
        }
        localStorage.setItem('wombooks_saved', JSON.stringify(savedBookIds));

        if (navProfile && navProfile.classList.contains('active-pill')) {
            renderProfileBooks();
        }
    };

    function createBookCardHTML(book) {
        const isSaved = savedBookIds.includes(book.id);
        const isRead = readBookIds.includes(book.id);

        const iconHtml = isSaved ? heartFilled : heartEmpty;
        const readBadgeHtml = isRead ? '<div class="cover-read-badge">Прочитано</div>' : '';
        const coverClass = isRead ? 'book-cover read-opacity' : 'book-cover';
        const seriesLabel = formatSeriesLabel(book);

        return `
            <div class="cover-wrapper" onclick="openBook('${book.id}')">
                <img src="covers/${book.id}.PNG" alt="${book.title}" class="${coverClass}" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'%23F8EBF0\\'/></svg>'">
                ${readBadgeHtml}
            </div>
            <div class="book-right-info">
                <p class="book-series-line">${seriesLabel}</p>
                <h3 class="book-title" onclick="openBook('${book.id}')">${book.title}</h3>
                <p class="book-author">${book.author || 'Неизвестный автор'}</p>
                <div class="card-bottom-actions">
                    <div class="card-left-controls">
                        <button type="button" class="card-open-btn" onclick="openBook('${book.id}')" aria-label="Открыть книгу">${arrowRightSvg}</button>
                        <div class="card-rating-text">${getRatingText(book.rating)}</div>
                    </div>
                    <button type="button" class="action-btn fav-btn" onclick="toggleSaveFromCard(event, this, '${book.id}')">${iconHtml}</button>
                </div>
            </div>
        `;
    }

    function renderBooksToList(books, listElement) {
        if (!listElement) return;
        listElement.innerHTML = '';
        if (!books.length) {
            listElement.innerHTML = '<p style="text-align:center; width: 100%; margin-top: 20px; font-size: 12px; color: var(--gray-text);">Ничего не найдено.</p>';
            return;
        }
        books.forEach((book) => {
            const card = document.createElement('article');
            card.className = 'book-row-card';
            card.innerHTML = createBookCardHTML(book);
            listElement.appendChild(card);
        });
    }

    function renderTropesMenu() {
        if (!tropesMenu) return;
        if (tropesMenu.innerHTML === '') {
            Object.keys(tropesMapping).forEach(tropeName => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'pill-btn';
                btn.innerText = tropeName;
                btn.onclick = () => {
                    document.querySelectorAll('.tropes-menu .pill-btn').forEach(b => b.classList.remove('active-filter'));
                    btn.classList.add('active-filter');
                    activeTropeName = tropeName;
                    filterBooksByTrope(tropeName);
                };
                tropesMenu.appendChild(btn);
            });
        }

        if (activeTropeName) {
            filterBooksByTrope(activeTropeName);
        } else {
            tropesBooksGrid.style.display = 'none';
        }
    }

    function filterBooksByTrope(tropeName) {
        const synonyms = tropesMapping[tropeName];
        const filteredBooks = allBooks.filter(book => {
            if (!book.tropes) return false;
            const bookTropes = book.tropes.split(',').map(t => t.trim().toLowerCase());
            return bookTropes.some(t => synonyms.includes(t));
        });

        renderBooksToList(filteredBooks, tropesBooksGrid);
        tropesBooksGrid.style.display = 'flex';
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
            authorsContainer.innerHTML = '<p style="text-align:center; margin-top: 20px; font-size: 13px; color: var(--gray-text);">Авторов пока нет.</p>';
            return;
        }

        const topAuthorsOrder = ['Эмили Рат', 'Лили Голд', 'К.Р. Джейн', 'Оливия Хейл', 'Э. Сальвадор'];
        const fixedAuthors = [];
        topAuthorsOrder.forEach(author => {
            if (authorsMap[author]) fixedAuthors.push(author);
        });

        const otherAuthors = allAuthors.filter(a => !topAuthorsOrder.includes(a));
        otherAuthors.sort((a, b) => authorMaxIndex[b] - authorMaxIndex[a]);

        const renderAuthorItem = (author) => {
            const authorItem = document.createElement('div');
            authorItem.className = 'author-item';
            const authorHeader = document.createElement('div');
            authorHeader.className = 'author-header';
            authorHeader.onclick = function() { toggleAuthor(this); };
            authorHeader.innerHTML = `<span>${author}</span><span class="round-arrow author-arrow">${arrowRightSvg}</span>`;

            const seriesList = document.createElement('div');
            seriesList.className = 'author-series-list';

            const sortedSeries = Object.keys(authorsMap[author]).sort();
            sortedSeries.forEach(series => {
                const seriesItem = document.createElement('div');
                seriesItem.className = 'series-item';
                const seriesHeader = document.createElement('div');
                seriesHeader.className = 'series-header';
                seriesHeader.onclick = function() { toggleSeries(this); };
                seriesHeader.innerHTML = `<span>${series}</span><span class="round-arrow series-arrow">${arrowRightSvg}</span>`;
                const seriesGrid = document.createElement('div');
                seriesGrid.className = 'series-books-grid';
                authorsMap[author][series].forEach(book => {
                    const card = document.createElement('article');
                    card.className = 'book-row-card';
                    card.innerHTML = createBookCardHTML(book);
                    seriesGrid.appendChild(card);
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
        if (fixedAuthors.length > 0 && otherAuthors.length > 0) {
            const divider = document.createElement('div');
            divider.className = 'authors-divider';
            authorsContainer.appendChild(divider);
        }
        otherAuthors.forEach(renderAuthorItem);
    }

    function renderStandalonesList() {
        if (!standalonesContainer) return;
        standalonesContainer.innerHTML = '';

        const standalones = allBooks.filter(b => {
            if (!b.series) return false;
            const s = b.series.trim().toLowerCase();
            return s === 'одиночная' || s === 'одиночные';
        });

        renderBooksToList(standalones.slice().reverse(), standalonesContainer);
    }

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

    window.toggleReadAccordion = function() {
        document.getElementById('read-arrow-btn').classList.toggle('open');
        document.getElementById('read-accordion').classList.toggle('open');
    };

    function switchTab(activeNavBtn, activePage) {
        [navHome, navAll, navProfile].forEach(btn => { if (btn) btn.classList.remove('active-pill'); });
        activeNavBtn.classList.add('active-pill');

        [pageHome, pageAll, pageProfile, pageDetails].forEach(page => { if (page) page.style.display = 'none'; });
        activePage.style.display = 'block';
    }

    if (navHome) {
        navHome.addEventListener('click', () => switchTab(navHome, pageHome));
    }

    if (navAll) {
        navAll.addEventListener('click', () => {
            switchTab(navAll, pageAll);
            [filterTropes, filterStandalones].forEach(btn => btn.classList.remove('active-filter'));
            filterAuthors.classList.add('active-filter');
            authorsContainer.style.display = 'block';
            tropesContainer.style.display = 'none';
            standalonesContainer.style.display = 'none';
            renderAuthorsList();
        });
    }

    if (navProfile) {
        navProfile.addEventListener('click', () => {
            switchTab(navProfile, pageProfile);
            updateProfileStats();
            renderProfileBooks();
        });
    }

    if (filterAuthors) {
        filterAuthors.addEventListener('click', () => {
            [filterTropes, filterStandalones].forEach(btn => btn.classList.remove('active-filter'));
            filterAuthors.classList.add('active-filter');
            standalonesContainer.style.display = 'none';
            tropesContainer.style.display = 'none';
            authorsContainer.style.display = 'block';
            renderAuthorsList();
        });
    }

    if (filterStandalones) {
        filterStandalones.addEventListener('click', () => {
            [filterTropes, filterAuthors].forEach(btn => btn.classList.remove('active-filter'));
            filterStandalones.classList.add('active-filter');
            authorsContainer.style.display = 'none';
            tropesContainer.style.display = 'none';
            standalonesContainer.style.display = 'flex';
            renderStandalonesList();
        });
    }

    if (filterTropes) {
        filterTropes.addEventListener('click', () => {
            [filterAuthors, filterStandalones].forEach(btn => btn.classList.remove('active-filter'));
            filterTropes.classList.add('active-filter');
            authorsContainer.style.display = 'none';
            standalonesContainer.style.display = 'none';
            tropesContainer.style.display = 'block';
            renderTropesMenu();
        });
    }

    window.toggleSaveFromDetails = function() {
        const btnElement = document.getElementById('details-fav-btn');
        const id = currentOpenBookId;

        btnElement.classList.remove('pulse');
        void btnElement.offsetWidth;
        btnElement.classList.add('pulse');

        const savedIndex = savedBookIds.indexOf(id);
        if (savedIndex > -1) {
            savedBookIds.splice(savedIndex, 1);
            showToast('Убрано из сохраненных');
        } else {
            savedBookIds.push(id);
            showToast('Книга добавлена в сохраненные');

            const readIndex = readBookIds.indexOf(id);
            if (readIndex > -1) {
                readBookIds.splice(readIndex, 1);
                localStorage.setItem('wombooks_read', JSON.stringify(readBookIds));
            }
        }
        localStorage.setItem('wombooks_saved', JSON.stringify(savedBookIds));
        updateDetailsReadState();
    };

    window.shareBook = function() {
        if (!currentOpenBookId) return;
        const book = allBooks.find(b => b.id === currentOpenBookId);
        if (!book) return;

        let seriesInfo = '';
        if (book.series && book.series.trim().toLowerCase() !== 'одиночная' && book.series.trim().toLowerCase() !== 'одиночные') {
            seriesInfo = `\nСерия: ${formatSeriesLabel(book)}`;
        }

        const appLink = 't.me/wombookbot/app';
        const shareText = `Название: ${book.title}${seriesInfo}\nАвтор: ${book.author || 'Неизвестный автор'}\n\nПрочитать можно здесь: ${appLink}\nПодписывайся на канал, чтобы читать больше интересных книг – https://t.me/+8Y0po5gZxCU2NWRi`;
        const shareUrl = `https://t.me/share/url?url=&text=${encodeURIComponent(shareText)}`;
        if (tg && tg.openTelegramLink) tg.openTelegramLink(shareUrl);
    };

    function updateDetailsReadState() {
        if (!currentOpenBookId) return;
        const isRead = readBookIds.includes(currentOpenBookId);
        const isSaved = savedBookIds.includes(currentOpenBookId);

        const mainBtn = document.getElementById('details-mark-read-btn');
        const favBtn = document.getElementById('details-fav-btn');

        if (mainBtn) mainBtn.innerText = isRead ? 'Убрать из прочитанного' : 'Прочитано';
        if (favBtn) favBtn.innerHTML = isSaved ? heartFilled : heartEmpty;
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
                localStorage.setItem('wombooks_saved', JSON.stringify(savedBookIds));
            }
        }
        localStorage.setItem('wombooks_read', JSON.stringify(readBookIds));
        updateDetailsReadState();
    };

    window.openBook = function(id) {
        const book = allBooks.find(b => b.id === id);
        if (!book) return;
        currentOpenBookId = id;

        const coverEl = document.getElementById('details-cover');
        if (coverEl) {
            coverEl.src = `covers/${book.id}.PNG`;
            coverEl.onerror = function() {
                this.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'><rect width='100%' height='100%' fill='%23F8EBF0'/></svg>";
            };
        }

        const titleEl = document.getElementById('details-title');
        if (titleEl) titleEl.innerText = book.title;

        const authorEl = document.getElementById('details-author');
        if (authorEl) authorEl.innerText = book.author;

        const ratingBox = document.getElementById('details-rating-box');
        if (ratingBox) ratingBox.innerHTML = getRatingText(book.rating);

        const seriesContainer = document.getElementById('details-series-container');
        if (seriesContainer) {
            seriesContainer.innerHTML = `<div class="details-series">${formatSeriesLabel(book)}</div>`;
        }

        // Галерея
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
                    const art = document.createElement('img');
                    art.className = 'gallery-art-img';
                    art.src = src;
                    art.alt = book.title;
                    galleryGrid.appendChild(art);
                });
            } else {
                galleryBlock.style.display = 'none';
            }
        }

        // Тропы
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

        // Предупреждения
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

        document.getElementById('read-arrow-btn').classList.remove('open');
        document.getElementById('read-accordion').classList.remove('open');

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
            renderBooksToList(getRecentBooks(), recentBooksList);
            if (searchInput.value !== '') {
                renderBooksToList(allBooks.filter(b => b.title.toLowerCase().includes(searchInput.value.toLowerCase())), searchGrid);
            }
        } else if (navAll.classList.contains('active-pill')) {
            pageAll.style.display = 'block';
            if (filterAuthors.classList.contains('active-filter')) renderAuthorsList();
            if (filterStandalones.classList.contains('active-filter')) renderStandalonesList();
            if (filterTropes.classList.contains('active-filter') && activeTropeName) filterBooksByTrope(activeTropeName);
        } else {
            pageProfile.style.display = 'block';
            renderProfileBooks();
        }
    };

    window.downloadBook = function() {
        if (!currentOpenBookId) return;
        const fileUrl = new URL(`books/${currentOpenBookId}.epub`, window.location.href).href;
        if (tg && tg.openLink) tg.openLink(fileUrl);
    };

    window.openReviewsListModal = function() {
        if (!currentOpenBookId) return;
        const container = document.getElementById('reviews-list-container');
        container.innerHTML = '';
        const bookReviews = allRatings.filter(r => r.bookId === currentOpenBookId && r.reviewText && r.reviewText.trim() !== '');
        if (!bookReviews.length) {
            container.innerHTML = '<p class="no-reviews-msg">Пока нет отзывов с текстом.</p>';
        } else {
            [...bookReviews].reverse().forEach(r => {
                const item = document.createElement('div');
                item.className = 'review-item';

                const authorDiv = document.createElement('div');
                authorDiv.className = 'review-item-author';
                authorDiv.innerText = r.userName || 'Читатель';

                const ratingDiv = document.createElement('div');
                ratingDiv.className = 'review-item-rating';
                ratingDiv.innerText = parseFloat(r.rating).toFixed(2);

                const textDiv = document.createElement('div');
                textDiv.className = 'review-item-text';
                textDiv.innerText = r.reviewText;

                item.appendChild(authorDiv);
                item.appendChild(ratingDiv);
                item.appendChild(textDiv);
                container.appendChild(item);
            });
        }
        document.getElementById('reviews-list-modal').style.display = 'flex';
    };

    window.closeReviewsListModal = function() {
        document.getElementById('reviews-list-modal').style.display = 'none';
    };

    window.openReviewModal = function() {
        const modal = document.getElementById('review-modal');
        if (modal) modal.style.display = 'flex';
        currentRating = 0;
        document.querySelectorAll('.star').forEach(s => s.classList.remove('selected'));
        const revText = document.getElementById('review-text');
        if (revText) revText.value = '';
    };

    window.closeReviewModal = function() {
        document.getElementById('review-modal').style.display = 'none';
    };

    document.querySelectorAll('.star').forEach(star => {
        star.addEventListener('click', function() {
            currentRating = parseInt(this.getAttribute('data-val'), 10);
            document.querySelectorAll('.star').forEach(s => {
                if (parseInt(s.getAttribute('data-val'), 10) <= currentRating) s.classList.add('selected');
                else s.classList.remove('selected');
            });
        });
    });

    window.submitReview = async function() {
        if (currentRating === 0) {
            showToast('Пожалуйста, поставьте хотя бы одну звездочку!');
            return;
        }
        const reviewTextEl = document.getElementById('review-text');
        const reviewText = reviewTextEl ? reviewTextEl.value : '';

        if (currentOpenBookId && !readBookIds.includes(currentOpenBookId)) {
            readBookIds.push(currentOpenBookId);
            localStorage.setItem('wombooks_read', JSON.stringify(readBookIds));

            const savedIndex = savedBookIds.indexOf(currentOpenBookId);
            if (savedIndex > -1) {
                savedBookIds.splice(savedIndex, 1);
                localStorage.setItem('wombooks_saved', JSON.stringify(savedBookIds));
            }
            updateDetailsReadState();
        }

        if (reviewText.trim().split(/\s+/).length >= 5) {
            setTimeout(updateProfileStats, 1000);
        }

        const userId = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id) || currentUserName;
        const payload = {
            bookId: currentOpenBookId,
            userId: userId,
            rating: currentRating,
            reviewText: reviewText,
            userName: currentUserName
        };

        closeReviewModal();

        try {
            await fetch(scriptUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload)
            });
            showToast('Спасибо! Оценка учтена.');
            allRatings.push(payload);
            calculateRatings();
            const book = allBooks.find(b => b.id === currentOpenBookId);
            const ratingBox = document.getElementById('details-rating-box');
            if (book && ratingBox) ratingBox.innerHTML = getRatingText(book.rating);
        } catch (error) {
            showToast('Ошибка отправки. Проверьте интернет.');
        }
    };
});
