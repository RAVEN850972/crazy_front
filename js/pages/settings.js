/**
 * Settings Page Manager - Updated with Week1 Logic
 * frontend2/js/pages/settings.js
 * Менеджер страницы настроек с логикой из Week1
 */

class SettingsPageManager {
    constructor() {
        this.settings = {
            sound: true,
            vibration: false,
            language: 'en',
            notifications: true
        };
        
        this.languages = [
            { code: 'en', name: 'English', flag: '🇺🇸' },
            { code: 'ru', name: 'Русский', flag: '🇷🇺' },
            { code: 'es', name: 'Español', flag: '🇪🇸' },
            { code: 'fr', name: 'Français', flag: '🇫🇷' },
            { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
            { code: 'zh', name: '中文', flag: '🇨🇳' }
        ];
        
        this.isLoading = false;
    }

    /**
     * Инициализация страницы настроек
     */
    async init() {
        console.log('⚙️ Инициализация страницы настроек...');
        
        try {
            // Загружаем настройки
            this.loadSettings();
            
            // Настраиваем UI
            this.setupUI();
            
            // Настраиваем обработчики событий
            this.setupEventListeners();
            
            // Показываем уведомление о версии если нужно
            this.showVersionNotice();
            
            console.log('✅ Страница настроек инициализирована');
            
        } catch (error) {
            console.error('❌ Ошибка инициализации страницы настроек:', error);
        }
    }

    /**
     * Загрузка настроек (из Week1)
     */
    loadSettings() {
        // Загружаем из game state
        if (window.gameState) {
            this.settings = { ...this.settings, ...window.gameState.getSettings() };
        } else {
            // Fallback к localStorage
            const saved = window.Utils.Storage.get('gameSettings');
            if (saved) {
                this.settings = { ...this.settings, ...saved };
            }
        }
        
        console.log('📖 Настройки загружены:', this.settings);
    }

    /**
     * Сохранение настроек (из Week1)
     */
    saveSettings() {
        // Сохраняем в game state
        if (window.gameState) {
            window.gameState.updateSettings(this.settings);
        } else {
            // Fallback к localStorage
            window.Utils.Storage.set('gameSettings', this.settings);
        }
        
        console.log('💾 Настройки сохранены:', this.settings);
    }

    /**
     * Настройка UI
     */
    setupUI() {
        this.updateToggleSwitches();
        this.updateLanguageDisplay();
        this.updateReferralSection();
        this.updateVersionInfo();
    }

    /**
     * Обновление переключателей (из Week1)
     */
    updateToggleSwitches() {
        // Звук
        const soundToggle = document.querySelector('.sound-toggle');
        if (soundToggle) {
            soundToggle.classList.toggle('active', this.settings.sound);
        }
        
        // Вибрация
        const vibrationToggle = document.querySelector('.vibration-toggle');
        if (vibrationToggle) {
            vibrationToggle.classList.toggle('active', this.settings.vibration);
        }
        
        // Уведомления
        const notificationsToggle = document.querySelector('.notifications-toggle');
        if (notificationsToggle) {
            notificationsToggle.classList.toggle('active', this.settings.notifications);
        }
    }

    /**
     * Обновление отображения языка
     */
    updateLanguageDisplay() {
        const languageDisplay = document.querySelector('.language-current');
        if (languageDisplay) {
            const currentLanguage = this.languages.find(lang => lang.code === this.settings.language);
            if (currentLanguage) {
                languageDisplay.innerHTML = `
                    <span class="language-flag">${currentLanguage.flag}</span>
                    <span class="language-name">${currentLanguage.name}</span>
                `;
            }
        }
    }

    /**
     * Обновление реферальной секции
     */
    updateReferralSection() {
        const referralCode = window.gameState?.state.referral.code || 'CG' + Math.random().toString(36).substr(2, 8).toUpperCase();
        const totalReferrals = window.gameState?.state.referral.totalReferrals || 0;
        const totalEarned = window.gameState?.state.referral.totalEarned || 0;
        
        // Обновляем реферальный код
        const codeElement = document.querySelector('.referral-code');
        if (codeElement) {
            codeElement.textContent = referralCode;
        }
        
        // Обновляем статистику
        const referralsCount = document.querySelector('.referrals-count');
        if (referralsCount) {
            referralsCount.textContent = totalReferrals;
        }
        
        const earnedAmount = document.querySelector('.earned-amount');
        if (earnedAmount) {
            earnedAmount.textContent = window.Utils.Format.number(totalEarned);
        }
    }

    /**
     * Обновление информации о версии
     */
    updateVersionInfo() {
        const versionElement = document.querySelector('.app-version');
        if (versionElement) {
            versionElement.textContent = 'v1.0.0';
        }
        
        const buildElement = document.querySelector('.build-info');
        if (buildElement) {
            buildElement.textContent = `Build ${Date.now().toString(36)}`;
        }
    }

    /**
     * Настройка обработчиков событий
     */
    setupEventListeners() {
        // Переключатель звука
        const soundToggle = document.querySelector('.sound-toggle');
        if (soundToggle) {
            soundToggle.addEventListener('click', () => this.toggleSound());
        }
        
        // Переключатель вибрации
        const vibrationToggle = document.querySelector('.vibration-toggle');
        if (vibrationToggle) {
            vibrationToggle.addEventListener('click', () => this.toggleVibration());
        }
        
        // Переключатель уведомлений
        const notificationsToggle = document.querySelector('.notifications-toggle');
        if (notificationsToggle) {
            notificationsToggle.addEventListener('click', () => this.toggleNotifications());
        }
        
        // Выбор языка
        const languageSelector = document.querySelector('.language-selector');
        if (languageSelector) {
            languageSelector.addEventListener('click', () => this.showLanguageModal());
        }
        
        // Копирование реферального кода
        const copyButton = document.querySelector('.copy-referral-btn');
        if (copyButton) {
            copyButton.addEventListener('click', () => this.copyReferralCode());
        }
        
        // Приглашение друзей
        const inviteButton = document.querySelector('.invite-btn');
        if (inviteButton) {
            inviteButton.addEventListener('click', () => this.inviteFriends());
        }
        
        // Выход из аккаунта
        const logoutButton = document.querySelector('.logout-btn');
        if (logoutButton) {
            logoutButton.addEventListener('click', () => this.logout());
        }
        
        // Обработка клавиатуры (из Week1)
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    /**
     * Переключение звука (из Week1)
     */
    toggleSound() {
        this.settings.sound = !this.settings.sound;
        this.updateToggleSwitches();
        this.saveSettings();
        
        // Воспроизводим звук если включен
        if (this.settings.sound) {
            window.Utils.Audio.playSound('toggle');
        }
        
        // Хэптик
        window.haptic?.ui.light();
        
        window.notifications?.info(
            this.settings.sound ? 'Звук включен' : 'Звук выключен',
            { duration: 2000 }
        );
    }

    /**
     * Переключение вибрации (из Week1)
     */
    toggleVibration() {
        this.settings.vibration = !this.settings.vibration;
        this.updateToggleSwitches();
        this.saveSettings();
        
        // Вибрируем если включено
        if (this.settings.vibration) {
            window.haptic?.ui.medium();
        }
        
        window.notifications?.info(
            this.settings.vibration ? 'Вибрация включена' : 'Вибрация выключена',
            { duration: 2000 }
        );
    }

    /**
     * Переключение уведомлений
     */
    toggleNotifications() {
        this.settings.notifications = !this.settings.notifications;
        this.updateToggleSwitches();
        this.saveSettings();
        
        window.haptic?.ui.light();
        
        window.notifications?.info(
            this.settings.notifications ? 'Уведомления включены' : 'Уведомления выключены',
            { duration: 2000 }
        );
    }

    /**
     * Показ модального окна выбора языка (из Week1)
     */
    showLanguageModal() {
        const languageOptions = this.languages.map(lang => `
            <div class="language-option ${lang.code === this.settings.language ? 'active' : ''}" 
                 data-language="${lang.code}">
                <span class="language-flag-large">${lang.flag}</span>
                <span class="language-name">${lang.name}</span>
                <span class="language-check">✓</span>
            </div>
        `).join('');

        window.modals?.show('languageModal', {
            title: 'Выберите язык',
            content: `
                <div class="language-list">
                    ${languageOptions}
                </div>
            `,
            size: 'medium',
            buttons: [
                {
                    text: 'Отмена',
                    type: 'secondary',
                    action: () => window.modals?.hide('languageModal')
                }
            ]
        });

        // Обработчики для языков
        setTimeout(() => {
            document.querySelectorAll('.language-option').forEach(option => {
                option.addEventListener('click', () => {
                    const languageCode = option.dataset.language;
                    this.selectLanguage(languageCode);
                });
            });
        }, 100);
    }

    /**
     * Выбор языка
     */
    selectLanguage(languageCode) {
        this.settings.language = languageCode;
        this.saveSettings();
        this.updateLanguageDisplay();
        
        const selectedLanguage = this.languages.find(lang => lang.code === languageCode);
        
        window.notifications?.success(
            `Язык изменен на ${selectedLanguage.name}`,
            { duration: 2000 }
        );
        
        window.modals?.hide('languageModal');
        
        // Воспроизводим звук
        window.Utils.Audio.playSound('toggle');
        window.haptic?.ui.success();
    }

    /**
     * Копирование реферального кода (из Week1)
     */
    async copyReferralCode() {
        const referralCode = window.gameState?.state.referral.code || 'CG123456';
        
        try {
            const success = await window.Utils.DOM.copyToClipboard(referralCode);
            
            if (success) {
                window.notifications?.success('Реферальный код скопирован!', { duration: 2000 });
                window.haptic?.ui.success();
                
                // Анимация кнопки
                const copyBtn = document.querySelector('.copy-referral-btn');
                if (copyBtn) {
                    copyBtn.textContent = 'Скопировано!';
                    setTimeout(() => {
                        copyBtn.innerHTML = `
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="m5 15-7-7 7-7"></path>
                            </svg>
                            Копировать
                        `;
                    }, 2000);
                }
            } else {
                window.notifications?.error('Ошибка копирования', { duration: 2000 });
            }
        } catch (error) {
            console.error('Ошибка копирования:', error);
            window.notifications?.error('Ошибка копирования', { duration: 2000 });
        }
    }

    /**
     * Приглашение друзей (из Week1)
     */
    inviteFriends() {
        const referralCode = window.gameState?.state.referral.code || 'CG123456';
        const inviteText = `🎁 Присоединяйся к CrazyGift и получи бонус! Используй мой код: ${referralCode}`;
        
        if (navigator.share) {
            // Используем Web Share API если доступен
            navigator.share({
                title: 'CrazyGift - Приглашение',
                text: inviteText,
                url: window.location.origin
            }).catch(console.error);
        } else if (window.Telegram?.WebApp) {
            // Используем Telegram WebApp API
            const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(window.location.origin)}&text=${encodeURIComponent(inviteText)}`;
            window.open(telegramUrl, '_blank');
        } else {
            // Fallback - копируем текст
            window.Utils.DOM.copyToClipboard(inviteText);
            window.notifications?.success('Ссылка-приглашение скопирована!', { duration: 3000 });
        }
        
        window.haptic?.ui.success();
        window.Utils.Audio.playSound('success');
    }

    /**
     * Выход из аккаунта
     */
    async logout() {
        const confirmed = await window.modals?.confirm(
            'Выйти из аккаунта?',
            'Несохраненные данные будут потеряны.'
        );

        if (confirmed) {
            try {
                // Очищаем локальные данные
                await window.gameStorage?.clearGameData();
                
                // Сбрасываем состояние игры
                if (window.gameState) {
                    await window.gameState.reset();
                }
                
                // Показываем уведомление
                window.notifications?.success('Вы вышли из аккаунта', { duration: 2000 });
                
                // Перенаправляем на главную
                setTimeout(() => {
                    window.Utils.URL.navigateTo('index.html');
                }, 1000);
                
                window.haptic?.ui.success();
                
            } catch (error) {
                console.error('Ошибка выхода:', error);
                window.notifications?.error('Ошибка выхода из аккаунта');
            }
        }
    }

    /**
     * Обработка клавиатуры (из Week1)
     */
    handleKeyboard(e) {
        if (e.key === 'Escape') {
            // Закрываем модальные окна
            window.modals?.hide('languageModal');
        }
    }

    /**
     * Показ уведомления о версии (из Week1)
     */
    showVersionNotice() {
        if (window.Telegram?.WebApp) {
            const version = parseFloat(window.Telegram.WebApp.version || '6.0');
            if (version < 6.1) {
                const notice = document.createElement('div');
                notice.className = 'telegram-fallback-notice';
                notice.textContent = `Telegram версия ${window.Telegram.WebApp.version}. Некоторые функции могут быть ограничены.`;
                document.body.appendChild(notice);
                
                setTimeout(() => {
                    if (document.body.contains(notice)) {
                        document.body.removeChild(notice);
                    }
                }, 4000);
            }
        }
    }

    /**
     * Воспроизведение звука (из Week1)
     */
    playSound(type) {
        if (!this.settings.sound) return;
        window.Utils.Audio.playSound(type);
    }
}

// Создаем глобальный экземпляр
window.settingsPage = new SettingsPageManager();

// Инициализируем когда DOM готов
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.settingsPage.init();
    });
} else {
    window.settingsPage.init();
}

// Экспорт для использования в модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SettingsPageManager;
}