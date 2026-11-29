document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    if (tg) {
        tg.expand();
        if (tg.setHeaderColor) tg.setHeaderColor('#FFFFFF');
        if (tg.setBackgroundColor) tg.setBackgroundColor('#FFFFFF');
    }

    const STORAGE_KEY = 'wombooks_early_access';
    const NICKNAME_REGISTRY_KEY = 'wombooks_nickname_registry';
    const VALID_ACCESS_CODE = 'wmbooks_early';
    const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQofE7L59iFriQgwIJ-P0MclqfZ2QhBHR-zbk6FgaaZ7VSJ_dmtv823zjZkXBRWDodnCJ11B_Pa1oPc/pub?output=csv';
    const ERROR_WEBHOOK_URL = '';

    // Тексты документов подставляются после передачи файлов пользователем
    const TERMS_TEXT = 'Текст документа «Условия предоставления раннего доступа» будет добавлен после загрузки файла.';
    const PRIVACY_TEXT = 'Текст документа «Политика обработки персональных данных» будет добавлен после загрузки файла.';

    const arrowRightSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    const accessGate = document.getElementById('access-gate');
    const earlyAccessHome = document.getElementById('early-access-home');
    const accessForm = document.getElementById('access-form');
    const codeInput = document.getElementById('access-code-input');
    const nicknameInput = document.getElementById('user-nickname-input');
    const nameInput = document.getElementById('user-name-input');
    const errorEl = document.getElementById('access-error');
    const resetBtn = document.getElementById('reset-access-btn');
    const appContainer = document.getElementById('app');

    const earlyBooksList = document.getElementById('early-books-list');
    const openBuyAccessBtn = document.getElementById('open-buy-access-btn');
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

    let allParsedBooks = [];
    let expandedBookIds = new Set();
    let timerInterval = null;

    function getSilentTelegramId() {
        const tgUser = tg && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
        return tgUser && tgUser.id ? String(tgUser.id) : 'не определен';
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

    function parseDateValue(rawVal) {
        if (!rawVal) return null;
        const cleaned = String(rawVal).trim();
        if (!cleaned) return null;

        const ruMatch = cleaned.match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
        if (ruMatch) {
            const day = Number(ruMatch[1]);
            const month = Number(ruMatch[2]) - 1;
            const year = Number(ruMatch[3]);
            const hours = ruMatch[4] ? Number(ruMatch[4]) : 0;
            const minutes = ruMatch[5] ? Number(ruMatch[5]) : 0;
            const seconds = ruMatch[6] ? Number(ruMatch[6]) : 0;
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

        const headers = arr[0].map(h => String(h || '').trim().toLowerCase());
        const earlyIdx = headers.indexOf('early_access') !== -1 ? headers.indexOf('early_access') : 9;
        const startIdx = headers.indexOf('start_at') !== -1
            ? headers.indexOf('start_at')
            : (headers.indexOf('start') !== -1 ? headers.indexOf('start') : 10);
        const endIdx = headers.indexOf('end_at') !== -1
            ? headers.indexOf('end_at')
            : (headers.indexOf('end') !== -1 ? headers.indexOf('end') : 11);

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
                    earlyAccessFlag: rowData[earlyIdx] ? rowData[earlyIdx].trim().toLowerCase() : '',
                    startAtRaw: rowData[startIdx] ? rowData[startIdx].trim() : '',
                    endAtRaw: rowData[endIdx] ? rowData[endIdx].trim() : ''
                });
            }
        }
        return books;
    }

    function getActiveEarlyAccessBooks() {
        const now = Date.now();
        return allParsedBooks.filter((book) => {
            if (book.earlyAccessFlag !== 'открыт') return false;

            const startMs = parseDateValue(book.startAtRaw);
            const endMs = parseDateValue(book.endAtRaw);

            if (startMs !== null && now < startMs) return false;
            if (endMs !== null && now > endMs) return false;

            return true;
        });
    }

    function formatRemaining(ms) {
        const totalSeconds = Math.max(0, Math.floor(ms / 1000));
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const hh = String(hours).padStart(2, '0');
        const mm = String(minutes).padStart(2, '0');
        const ss = String(seconds).padStart(2, '0');

        if (days > 0) {
            return `${days}д ${hh}:${mm}:${ss}`;
        }
        return `${hh}:${mm}:${ss}`;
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

    function renderEarlyBooks(activeBooks) {
        if (!earlyBooksList) return;
        earlyBooksList.innerHTML = '';

        if (!activeBooks.length) {
            earlyBooksList.innerHTML = '<p class="empty-catalog-msg">Сейчас нет открытых книг в раннем доступе.</p>';
            return;
        }

        const now = Date.now();

        activeBooks.forEach((book) => {
            const isExpanded = expandedBookIds.has(book.id);
            const endMs = parseDateValue(book.endAtRaw);
            const countdownText = endMs !== null && endMs > now
                ? `До конца: ${formatRemaining(endMs - now)}`
                : 'Срок не ограничен';

            const card = document.createElement('article');
            card.className = 'book-row-card';

            const mainRow = document.createElement('div');
            mainRow.className = 'book-row-main';

            const img = document.createElement('img');
            img.className = 'book-cover';
            img.src = `covers/${book.id}.PNG`;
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

            const expandBtn = document.createElement('button');
            expandBtn.type = 'button';
            expandBtn.className = isExpanded ? 'card-expand-btn expanded' : 'card-expand-btn';
            expandBtn.setAttribute('aria-label', 'Подробнее о книге');
            expandBtn.innerHTML = arrowRightSvg;

            const detailsBox = document.createElement('div');
            detailsBox.className = isExpanded ? 'card-details-expand open' : 'card-details-expand';

            const tropesList = splitCommaList(book.tropes);
            if (tropesList.length) {
                const tropesBlock = document.createElement('div');
                tropesBlock.className = 'detail-block';

                const tropesHeading = document.createElement('h4');
                tropesHeading.className = 'detail-heading';
                tropesHeading.textContent = 'Тропы';

                const tagsWrap = document.createElement('div');
                tagsWrap.className = 'detail-tags-list';
                tropesList.forEach((t) => {
                    const tag = document.createElement('span');
                    tag.className = 'detail-tag';
                    tag.textContent = t;
                    tagsWrap.appendChild(tag);
                });

                tropesBlock.appendChild(tropesHeading);
                tropesBlock.appendChild(tagsWrap);
                detailsBox.appendChild(tropesBlock);
            }

            const warningsList = splitCommaList(book.warnings);
            if (warningsList.length) {
                const warningsBlock = document.createElement('div');
                warningsBlock.className = 'detail-block';

                const warningsHeading = document.createElement('h4');
                warningsHeading.className = 'detail-heading';
                warningsHeading.textContent = 'Предупреждения';

                const wTagsWrap = document.createElement('div');
                wTagsWrap.className = 'detail-tags-list';
                warningsList.forEach((w) => {
                    const tag = document.createElement('span');
                    tag.className = 'detail-tag';
                    tag.textContent = w;
                    wTagsWrap.appendChild(tag);
                });

                warningsBlock.appendChild(warningsHeading);
                warningsBlock.appendChild(wTagsWrap);
                detailsBox.appendChild(warningsBlock);
            }

            if (book.annotation) {
                const annBlock = document.createElement('div');
                annBlock.className = 'detail-block';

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

            expandBtn.addEventListener('click', () => {
                if (expandedBookIds.has(book.id)) {
                    expandedBookIds.delete(book.id);
                    expandBtn.classList.remove('expanded');
                    detailsBox.classList.remove('open');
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
            rightInfo.appendChild(expandBtn);

            mainRow.appendChild(img);
            mainRow.appendChild(rightInfo);

            card.appendChild(mainRow);
            card.appendChild(detailsBox);
            earlyBooksList.appendChild(card);
        });
    }

    function updateTimers() {
        const activeBooks = getActiveEarlyAccessBooks();
        renderEarlyBooks(activeBooks);

        if (buyCountdownValueEl) {
            const now = Date.now();
            const endTimestamps = activeBooks
                .map(b => parseDateValue(b.endAtRaw))
                .filter(ts => ts !== null && ts > now);

            if (endTimestamps.length) {
                const nearestEnd = Math.min(...endTimestamps);
                buyCountdownValueEl.textContent = formatRemaining(nearestEnd - now);
            } else {
                buyCountdownValueEl.textContent = '00:00:00';
            }
        }
    }

    async function loadEarlyAccessBooks() {
        if (earlyBooksList) {
            earlyBooksList.innerHTML = '<p class="empty-catalog-msg">Загрузка книг...</p>';
        }
        try {
            const res = await fetch(CSV_URL);
            const csvText = await res.text();
            allParsedBooks = parseCSV(csvText);
            updateTimers();

            if (timerInterval) clearInterval(timerInterval);
            timerInterval = setInterval(updateTimers, 1000);
        } catch (err) {
            if (earlyBooksList) {
                earlyBooksList.innerHTML = '<p class="empty-catalog-msg">Не удалось загрузить книги.</p>';
            }
        }
    }

    function renderUnlockedState() {
        if (accessGate) accessGate.style.display = 'none';
        if (earlyAccessHome) earlyAccessHome.style.display = 'block';
        if (appContainer) appContainer.style.justifyContent = 'flex-start';
        loadEarlyAccessBooks();
    }

    function renderLockedState() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        if (earlyAccessHome) earlyAccessHome.style.display = 'none';
        if (accessGate) accessGate.style.display = 'block';
        if (appContainer) appContainer.style.justifyContent = 'center';
        hideError();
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
        accessForm.addEventListener('submit', (event) => {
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
            renderUnlockedState();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEY);
            renderLockedState();
        });
    }

    if (openBuyAccessBtn && buyAccessPanel) {
        openBuyAccessBtn.addEventListener('click', () => {
            const isVisible = buyAccessPanel.style.display === 'flex';
            buyAccessPanel.style.display = isVisible ? 'none' : 'flex';
            updateTimers();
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
        proceedPaymentBtn.addEventListener('click', () => {
            if (tg && tg.showAlert) {
                tg.showAlert('Переход к оплате будет подключен после указания ссылки оплаты.');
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

            let sessionData = {};
            try {
                sessionData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            } catch (e) {
                sessionData = {};
            }

            const userId = getSilentTelegramId();
            const nickname = sessionData.nickname || 'без никнейма';
            const userName = sessionData.name || 'без имени';
            const formattedMessage = `Пользователь ID: ${userId} (@${nickname}, имя: ${userName}) сообщил об ошибке. ${reportText}`;

            if (!ERROR_WEBHOOK_URL) {
                setReportStatus('Укажите адрес обработчика в ERROR_WEBHOOK_URL.');
                return;
            }

            sendErrorBtn.disabled = true;
            setReportStatus('Отправляем...');

            try {
                await fetch(ERROR_WEBHOOK_URL, {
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
