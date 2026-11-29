document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    if (tg) {
        tg.expand();
        if (tg.setHeaderColor) tg.setHeaderColor('#FFFFFF');
        if (tg.setBackgroundColor) tg.setBackgroundColor('#FFFFFF');
    }

    const STORAGE_KEY = 'wombooks_early_access';
    const VALID_ACCESS_CODES = ['VIP2026', 'ACCESS01'];

    const accessGate = document.getElementById('access-gate');
    const earlyAccessHome = document.getElementById('early-access-home');
    const accessForm = document.getElementById('access-form');
    const codeInput = document.getElementById('access-code-input');
    const nameInput = document.getElementById('user-name-input');
    const errorEl = document.getElementById('access-error');
    const displayUserName = document.getElementById('display-user-name');
    const resetBtn = document.getElementById('reset-access-btn');
    const appContainer = document.getElementById('app');

    function getSilentTelegramId() {
        const tgUser = tg && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
        return tgUser && tgUser.id ? String(tgUser.id) : null;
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

    function renderUnlockedState(sessionData) {
        if (accessGate) accessGate.style.display = 'none';
        if (earlyAccessHome) earlyAccessHome.style.display = 'block';
        if (appContainer) appContainer.style.justifyContent = 'flex-start';
        if (displayUserName) displayUserName.textContent = sessionData.name;
    }

    function renderLockedState() {
        if (earlyAccessHome) earlyAccessHome.style.display = 'none';
        if (accessGate) accessGate.style.display = 'block';
        if (appContainer) appContainer.style.justifyContent = 'center';
        hideError();
    }

    const savedSessionRaw = localStorage.getItem(STORAGE_KEY);
    if (savedSessionRaw) {
        try {
            const savedSession = JSON.parse(savedSessionRaw);
            if (savedSession && savedSession.name && savedSession.code) {
                renderUnlockedState(savedSession);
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

            const enteredCode = codeInput ? codeInput.value.trim().toUpperCase() : '';
            const enteredName = nameInput ? nameInput.value.trim() : '';

            if (!enteredCode) {
                showError('Введите личный код.');
                return;
            }
            if (!enteredName) {
                showError('Введите ваше имя.');
                return;
            }
            if (!VALID_ACCESS_CODES.includes(enteredCode)) {
                showError('Неверный код доступа.');
                return;
            }

            const silentTgId = getSilentTelegramId();
            const sessionPayload = {
                code: enteredCode,
                name: enteredName,
                tgId: silentTgId,
                unlockedAt: new Date().toISOString()
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionPayload));
            if (codeInput) codeInput.value = '';
            if (nameInput) nameInput.value = '';
            renderUnlockedState(sessionPayload);
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEY);
            renderLockedState();
        });
    }
});
