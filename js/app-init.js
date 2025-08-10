/**
 * Application Initialization - Updated with Week1 Logic
 * frontend2/js/app-init.js
 * Инициализация приложения с логикой из Week1
 */

class AppInitializer {
    constructor() {
        this.initialized = false;
        this.initStartTime = Date.now();
    }

    /**
     * Основная инициализация приложения
     */
    async init() {
        if (this.initialized) return;
        
        console.log('🚀 Начинаем инициализацию приложения...');
        
        try {
            // 1. Инициализация глобального состояния
            await this.initGlobalGameState();
            
            // 2. Инициализация Telegram WebApp
            await this.initTelegramWebApp();
            
            // 3. Инициализация состояния игры
            await this.initGameState();
            
            // 4. Инициализация компонентов
            this.initComponents();
            
            // 5. Инициализация страницы
            await this.initCurrentPage();
            
            // 6. Настройка глобальных обработчиков
            this.setupGlobalEventHandlers();
            
            // 7. Финализация
            this.finalize();
            
            this.initialized = true;
            
            const initTime = Date.now() - this.initStartTime;
            console.log(`✅ Приложение инициализировано за ${initTime}ms`);
            
        } catch (error) {
            console.error('❌ Ошибка инициализации приложения:', error);
            this.handleInitError(error);
        }
    }

    /**
     * Инициализация глобального состояния (из Week1)
     */
    async initGlobalGameState() {
        console.log('🎮 Инициализация глобального состояния...');
        
        // Создаем глобальное состояние если его нет
        if (!window.GameState) {
            window.GameState = {
                balance: 0,
                demoMode: true,
                currentUserId: null,
                user: null,
                settings: {
                    sound: true,
                    vibration: false,
                    language: 'en',
                    notifications: true
                }
            };
        }
        
        // Загружаем сохраненное состояние (совместимость с Week1)
        try {
            const savedState = window.Utils.Storage.get('crazyGiftGameState');
            if (savedState) {
                window.GameState = { ...window.GameState, ...savedState };
                console.log('📖 Загружено сохраненное состояние Week1');
            }
        } catch (error) {
            console.warn('Ошибка загрузки состояния Week1:', error);
        }
    }

    /**
     * Инициализация Telegram WebApp (из Week1)
     */
    async initTelegramWebApp() {
        console.log('📱 Инициализация Telegram WebApp...');
        
        if (!window.Telegram?.WebApp) {
            console.log('⚠️ Telegram WebApp API недоступен - работаем в браузере');
            return;
        }

        const tg = window.Telegram.WebApp;
        
        try {
            // Базовая инициализация (из Week1)
            tg.ready();
            tg.expand();
            
            // Проверяем версию для BackButton
            const version = parseFloat(tg.version || '6.0');
            console.log(`📱 Telegram WebApp версия: ${tg.version}`);
            
            // BackButton доступен только с версии 6.1+
            if (version >= 6.1 && tg.BackButton) {
                tg.BackButton.show();
                tg.BackButton.onClick(() => window.Utils.Navigation.goBack());
            } else {
                console.log('⚠️ BackButton не поддерживается - добавляем fallback');
                this.addFallbackBackButton();
            }
            
            // Настройка темы (из Week1)
            this.applyTelegramTheme(tg);
            
            // MainButton скрываем по умолчанию
            if (tg.MainButton) {
                tg.MainButton.hide();
            }
            
            // Получаем данные пользователя
            if (tg.initDataUnsafe?.user) {
                window.GameState.user = tg.initDataUnsafe.user;
                window.GameState.currentUserId = tg.initDataUnsafe.user.id;
                console.log('👤 Пользователь Telegram:', tg.initDataUnsafe.user);
            }
            
        } catch (error) {
            console.error('Ошибка инициализации Telegram WebApp:', error);
        }
    }

    /**
     * Применение темы Telegram (из Week1)
     */
    applyTelegramTheme(tg) {
        if (tg.themeParams) {
            const root = document.documentElement;
            
            // Применяем цвета темы если они есть
            if (tg.themeParams.bg_color) {
                root.style.setProperty('--tg-bg-color', tg.themeParams.bg_color);
            }
            
            if (tg.themeParams.text_color) {
                root.style.setProperty('--tg-text-color', tg.themeParams.text_color);
            }
            
            if (tg.themeParams.hint_color) {
                root.style.setProperty('--tg-hint-color', tg.themeParams.hint_color);
            }
            
            if (tg.themeParams.button_color) {
                root.style.setProperty('--tg-button-color', tg.themeParams.button_color);
            }
        }
    }

    /**
     * Добавление fallback кнопки "Назад" (из Week1)
     */
    addFallbackBackButton() {
        const backButton = document.createElement('button');
        backButton.className = 'telegram-back-button';
        backButton.innerHTML = '←';
        backButton.onclick = () => window.Utils.Navigation.goBack();
        
        document.body.appendChild(backButton);
    }

    /**
     * Инициализация состояния игры
     */
    async initGameState() {
        console.log('🎯 Инициализация состояния игры...');
        
        if (window.gameState && !window.gameState.initialized) {
            await window.gameState.init();
            
            // Мигрируем данные из старого формата если нужно
            if (window.GameState.balance) {
                window.gameState.state.balance = window.GameState.balance;
                window.gameState.state.settings = { 
                    ...window.gameState.state.settings, 
                    ...window.GameState.settings 
                };
                
                if (window.GameState.user) {
                    window.gameState.state.user = window.GameState.user;
                    window.gameState.state.currentUserId = window.GameState.currentUserId;
                }
                
                await window.gameState.saveState();
                console.log('🔄 Данные мигрированы из Week1 формата');
            }
        }
    }

    /**
     * Инициализация компонентов
     */
    initComponents() {
        console.log('🧩 Инициализация компонентов...');
        
        // Инициализируем уведомления
        if (window.notifications && typeof window.notifications.init === 'function') {
            window.notifications.init();
        }
        
        // Инициализируем модальные окна
        if (window.modals && typeof window.modals.init === 'function') {
            window.modals.init();
        }
        
        // Инициализируем хэптик
        if (window.haptic && typeof window.haptic.init === 'function') {
            window.haptic.init();
        }
    }

    /**
     * Инициализация текущей страницы
     */
    async initCurrentPage() {
        console.log('📄 Инициализация текущей страницы...');
        
        const currentPage = this.getCurrentPageName();
        
        // Инициализируем менеджер страницы если он есть
        switch (currentPage) {
            case 'index':
                if (window.mainPage && typeof window.mainPage.init === 'function') {
                    await window.mainPage.init();
                }
                break;
                
            case 'case-detail':
                if (window.casesPage && typeof window.casesPage.init === 'function') {
                    await window.casesPage.init();
                }
                break;
                
            case 'profile':
                if (window.profilePage && typeof window.profilePage.init === 'function') {
                    await window.profilePage.init();
                }
                break;
                
            case 'balance':
                if (window.balancePage && typeof window.balancePage.init === 'function') {
                    await window.balancePage.init();
                }
                break;
                
            case 'settings':
                if (window.settingsPage && typeof window.settingsPage.init === 'function') {
                    await window.settingsPage.init();
                }
                break;
        }
        
        // Обновляем активную навигацию
        this.updateActiveNavigation(currentPage);
    }

    /**
     * Получение имени текущей страницы
     */
    getCurrentPageName() {
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        
        if (!filename || filename === 'index.html' || filename === '') {
            return 'index';
        }
        
        return filename.replace('.html', '');
    }

    /**
     * Обновление активной навигации (из Week1)
     */
    updateActiveNavigation(currentPage) {
        // Убираем активный класс у всех элементов навигации
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Определяем соответствие страниц и навигации
        const pageToNav = {
            'index': 'index.html',
            'case-detail': 'index.html', // Кейсы относятся к главной
            'profile': 'profile.html',
            'balance': 'balance.html',
            'settings': 'settings.html'
        };
        
        const navHref = pageToNav[currentPage];
        if (navHref) {
            const activeNavItem = document.querySelector(`.nav-item[href="${navHref}"]`);
            if (activeNavItem) {
                activeNavItem.classList.add('active');
            }
        }
    }

    /**
     * Настройка глобальных обработчиков событий (из Week1)
     */
    setupGlobalEventHandlers() {
        console.log('🎯 Настройка глобальных обработчиков...');
        
        // Обработчик обновления баланса (совместимость с Week1)
        window.updateBalance = () => {
            const balance = window.gameState?.getBalance() || window.GameState?.balance || 0;
            const balanceElements = document.querySelectorAll('.balance-amount, #balance');
            
            balanceElements.forEach(element => {
                if (element) {
                    window.Utils.Animation.animateCounter(element, 
                        parseInt(element.textContent) || 0, 
                        balance, 
                        500
                    );
                }
            });
        };
        
        // Глобальный обработчик ошибок
        window.addEventListener('error', (event) => {
            console.error('Глобальная ошибка:', event.error);
            
            // Показываем уведомление только для критических ошибок
            if (event.error?.name === 'ChunkLoadError') {
                window.notifications?.error('Ошибка загрузки. Обновите страницу.', { duration: 5000 });
            }
        });
        
        // Обработчик unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            event.preventDefault(); // Предотвращаем стандартное логирование
        });
        
        // Обработчик видимости страницы
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // Страница скрыта - сохраняем состояние
                window.gameState?.saveState();
            } else {
                // Страница стала видимой - обновляем данные
                setTimeout(() => {
                    window.updateBalance();
                }, 100);
            }
        });
        
        // Автосохранение каждые 30 секунд (из Week1)
        setInterval(() => {
            if (window.gameState?.state.settings.autoSync) {
                window.gameState.saveState();
            }
        }, 30000);
    }

    /**
     * Финализация инициализации
     */
    finalize() {
        console.log('🏁 Финализация инициализации...');
        
        // Убираем loading экран если он есть
        const loadingScreen = document.querySelector('.loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                if (loadingScreen.parentNode) {
                    loadingScreen.parentNode.removeChild(loadingScreen);
                }
            }, 300);
        }
        
        // Показываем приложение
        document.body.style.opacity = '1';
        
        // Обновляем баланс
        setTimeout(() => {
            window.updateBalance();
        }, 100);
        
        // Воспроизводим звук успешной инициализации
        if (window.gameState?.getSettings().sound) {
            setTimeout(() => {
                window.Utils.Audio.playSound('success');
            }, 500);
        }
        
        // Показываем welcome уведомление для новых пользователей
        this.showWelcomeMessage();
    }

    /**
     * Показ приветственного сообщения
     */
    showWelcomeMessage() {
        const isFirstVisit = !window.Utils.Storage.get('hasVisited');
        
        if (isFirstVisit) {
            setTimeout(() => {
                const userName = window.gameState?.state.user?.first_name || 'Игрок';
                window.notifications?.success(
                    `Добро пожаловать, ${userName}! 🎉`,
                    { duration: 4000 }
                );
                
                // Даем стартовый бонус
                window.gameState?.updateBalance(500);
                
                setTimeout(() => {
                    window.notifications?.info(
                        'Вы получили 500 ⭐ стартовый бонус!',
                        { duration: 3000 }
                    );
                }, 2000);
                
                // Отмечаем что пользователь уже посещал сайт
                window.Utils.Storage.set('hasVisited', true);
                
            }, 1000);
        }
    }

    /**
     * Обработка ошибки инициализации
     */
    handleInitError(error) {
        console.error('💥 Критическая ошибка инициализации:', error);
        
        // Показываем пользователю сообщение об ошибке
        setTimeout(() => {
            if (window.notifications) {
                window.notifications.error(
                    'Ошибка загрузки приложения. Обновите страницу.',
                    { duration: 10000 }
                );
            } else {
                // Fallback если уведомления не работают
                alert('Ошибка загрузки приложения. Пожалуйста, обновите страницу.');
            }
        }, 100);
        
        // Пытаемся восстановить базовую функциональность
        this.initFallbackMode();
    }

    /**
     * Инициализация fallback режима
     */
    initFallbackMode() {
        console.log('🆘 Инициализация fallback режима...');
        
        try {
            // Создаем минимальное состояние
            if (!window.GameState) {
                window.GameState = {
                    balance: 500,
                    demoMode: true,
                    settings: {
                        sound: true,
                        vibration: false,
                        language: 'en',
                        notifications: true
                    }
                };
            }
            
            // Базовая функция обновления баланса
            window.updateBalance = function() {
                const balance = window.GameState?.balance || 0;
                const balanceElements = document.querySelectorAll('.balance-amount, #balance');
                balanceElements.forEach(element => {
                    if (element) {
                        element.textContent = balance.toLocaleString();
                    }
                });
            };
            
            // Базовая функция уведомлений
            window.showNotification = function(message, type = 'info') {
                const notification = document.createElement('div');
                notification.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: ${type === 'error' ? '#ef4444' : '#3b82f6'};
                    color: white;
                    padding: 12px 20px;
                    border-radius: 8px;
                    z-index: 9999;
                    font-weight: 500;
                    max-width: 300px;
                `;
                notification.textContent = message;
                document.body.appendChild(notification);
                
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 4000);
            };
            
            // Обновляем баланс
            window.updateBalance();
            
            console.log('✅ Fallback режим инициализирован');
            
        } catch (fallbackError) {
            console.error('💀 Критическая ошибка fallback режима:', fallbackError);
        }
    }
}

// Создаем глобальный экземпляр инициализатора
window.appInitializer = new AppInitializer();

/**
 * Глобальная функция инициализации (совместимость с Week1)
 */
window.initTelegramApp = function() {
    console.log('📱 Вызов legacy функции initTelegramApp');
    return window.appInitializer.initTelegramWebApp();
};

/**
 * Автоматическая инициализация при загрузке DOM
 */
document.addEventListener('DOMContentLoaded', async function() {
    console.log('📄 DOM загружен, начинаем инициализацию...');
    
    try {
        await window.appInitializer.init();
    } catch (error) {
        console.error('Ошибка автоматической инициализации:', error);
    }
});

/**
 * Fallback инициализация если DOM уже загружен
 */
if (document.readyState === 'loading') {
    // DOM еще загружается, ждем DOMContentLoaded
} else {
    // DOM уже загружен, инициализируем сразу
    setTimeout(async () => {
        if (!window.appInitializer.initialized) {
            try {
                await window.appInitializer.init();
            } catch (error) {
                console.error('Ошибка fallback инициализации:', error);
            }
        }
    }, 100);
}

// Экспорт для использования в модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppInitializer;
}