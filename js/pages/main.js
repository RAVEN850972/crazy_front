/**
 * Main Page Manager - Updated with Week1 Logic
 * frontend2/js/pages/main.js
 * Менеджер главной страницы с логикой из Week1
 */

class MainPageManager {
    constructor() {
        this.cases = [];
        this.featuredCase = null;
        this.isLoading = false;
        this.apiAvailable = false;
        
        this.init();
    }

    /**
     * Инициализация главной страницы
     */
    async init() {
        console.log('🏠 Инициализация главной страницы...');
        
        try {
            // Проверяем доступность API
            this.apiAvailable = await window.apiClient?.checkAvailability() || false;
            
            // Инициализируем состояние игры
            if (window.gameState && !window.gameState.initialized) {
                await window.gameState.init();
            }
            
            // Загружаем данные
            await this.loadData();
            
            // Настраиваем UI
            this.setupUI();
            
            // Настраиваем обработчики событий
            this.setupEventListeners();
            
            // Показываем индикатор режима
            this.showModeIndicator();
            
            console.log('✅ Главная страница инициализирована');
            
        } catch (error) {
            console.error('❌ Ошибка инициализации главной страницы:', error);
            this.setupFallbackMode();
        }
    }

    /**
     * Загрузка данных
     */
    async loadData() {
        this.isLoading = true;
        
        try {
            if (this.apiAvailable) {
                // Загружаем кейсы из API
                await this.loadCasesFromAPI();
                
                // Обновляем баланс пользователя
                await this.updateUserBalance();
                
            } else {
                // Загружаем демо данные (из Week1)
                this.loadDemoCases();
            }
            
        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            this.loadDemoCases();
        } finally {
            this.isLoading = false;
        }
    }

    /**
     * Загрузка кейсов из API
     */
    async loadCasesFromAPI() {
        try {
            const response = await window.apiClient.getCases({ limit: 20 });
            this.cases = response.cases || [];
            this.featuredCase = this.cases.find(c => c.featured) || this.cases[0];
            
            console.log(`📦 Загружено ${this.cases.length} кейсов из API`);
            
        } catch (error) {
            console.error('Ошибка загрузки кейсов из API:', error);
            this.loadDemoCases();
        }
    }

    /**
     * Загрузка демо кейсов (из Week1)
     */
    loadDemoCases() {
        this.cases = window.gameState?.getDemoCases() || [];
        this.featuredCase = this.cases.find(c => c.featured) || this.cases[0];
        
        console.log(`🎭 Загружено ${this.cases.length} демо кейсов`);
    }

    /**
     * Обновление баланса пользователя
     */
    async updateUserBalance() {
        try {
            if (this.apiAvailable && window.gameState?.state.currentUserId) {
                const balance = await window.apiClient.getUserBalance(
                    window.gameState.state.currentUserId
                );
                window.gameState.state.balance = balance.balance_stars;
            }
        } catch (error) {
            console.error('Ошибка обновления баланса:', error);
        }
    }

    /**
     * Настройка UI
     */
    setupUI() {
        // Обновляем баланс
        this.updateBalanceDisplay();
        
        // Отображаем рекомендуемый кейс
        this.renderFeaturedCase();
        
        // Отображаем сетку кейсов
        this.renderCasesGrid();
        
        // Обновляем статистику
        this.updateStatsDisplay();
    }

    /**
     * Обновление отображения баланса (из Week1)
     */
    updateBalanceDisplay() {
        const balance = window.gameState?.getBalance() || 0;
        const balanceElements = document.querySelectorAll('.balance-amount');
        
        balanceElements.forEach(element => {
            if (element) {
                window.Utils.Animation.animateCounter(element, 
                    parseInt(element.textContent) || 0, 
                    balance, 
                    500
                );
            }
        });
    }

    /**
     * Отображение рекомендуемого кейса
     */
    renderFeaturedCase() {
        const featuredContainer = document.querySelector('.featured-case');
        if (!featuredContainer || !this.featuredCase) return;
        
        featuredContainer.innerHTML = `
            <div class="featured-case-badge">Рекомендуется</div>
            <div class="featured-case-image">
                <img src="${this.featuredCase.image}" alt="${this.featuredCase.name}"
                     onerror="this.src='assets/images/placeholder-case.png'">
            </div>
            <h3 class="featured-case-title">${this.featuredCase.name}</h3>
            <p class="featured-case-description">
                ${this.featuredCase.description || 'Специальный кейс с уникальными предметами!'}
            </p>
            <div class="featured-case-price">
                <img src="assets/icons/star.svg" alt="Stars">
                ${this.featuredCase.price}
            </div>
        `;
        
        // Добавляем обработчик клика
        featuredContainer.onclick = () => this.openCaseDetail(this.featuredCase.id);
    }

    /**
     * Отображение сетки кейсов (из Week1)
     */
    renderCasesGrid() {
        const casesGrid = document.querySelector('.cases-grid');
        if (!casesGrid) return;
        
        casesGrid.innerHTML = '';
        
        // Показываем все кейсы кроме рекомендуемого
        const regularCases = this.cases.filter(c => c.id !== this.featuredCase?.id);
        
        regularCases.forEach((caseItem, index) => {
            const caseElement = this.createCaseElement(caseItem, index);
            casesGrid.appendChild(caseElement);
        });

        // Анимация появления (из Week1)
        this.animateCaseCards();
    }

    /**
     * Создание элемента кейса (из Week1)
     */
    createCaseElement(caseItem, index = 0) {
        const caseElement = document.createElement('div');
        caseElement.className = `case-card rarity-${caseItem.rarity}`;
        caseElement.dataset.caseId = caseItem.id;
        caseElement.style.opacity = '0';
        caseElement.style.transform = 'translateY(20px)';
        
        caseElement.innerHTML = `
            <div class="case-image">
                <img src="${caseItem.image}" alt="${caseItem.name}" 
                     onerror="this.src='assets/images/placeholder-case.png'">
            </div>
            <h3 class="case-title">${caseItem.name}</h3>
            <div class="case-price">
                <img src="assets/icons/star.svg" alt="Stars">
                ${caseItem.price}
            </div>
        `;
        
        // Обработчик клика (из Week1)
        caseElement.addEventListener('click', () => {
            this.handleCaseClick(caseElement, caseItem.id);
        });
        
        return caseElement;
    }

    /**
     * Обработка клика по кейсу (из Week1)
     */
    handleCaseClick(element, caseId) {
        // Добавляем визуальную обратную связь
        element.style.transform = 'scale(0.95)';
        element.style.transition = 'transform 0.15s ease';
        
        // Воспроизводим звук
        window.Utils.Audio.playSound('click');
        
        // Хэптик
        window.haptic?.ui.buttonPress();
        
        setTimeout(() => {
            element.style.transform = '';
            this.openCaseDetail(caseId);
        }, 150);
    }

    /**
     * Анимация появления карточек кейсов (из Week1)
     */
    animateCaseCards() {
        const caseCards = document.querySelectorAll('.case-card');
        
        caseCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    /**
     * Обновление отображения статистики
     */
    updateStatsDisplay() {
        const stats = window.gameState?.getStats();
        if (!stats) return;
        
        // Обновляем статистику если есть соответствующие элементы
        const statsElements = {
            casesOpened: document.querySelector('.stat-cases-opened'),
            totalSpent: document.querySelector('.stat-total-spent'),
            rareItems: document.querySelector('.stat-rare-items'),
            daysActive: document.querySelector('.stat-days-active')
        };
        
        Object.entries(statsElements).forEach(([key, element]) => {
            if (element && stats[key] !== undefined) {
                element.textContent = window.Utils.Format.number(stats[key]);
            }
        });
    }

    /**
     * Настройка обработчиков событий
     */
    setupEventListeners() {
        // Pull-to-refresh для мобильных устройств
        this.setupPullToRefresh();
        
        // Обработчики навигации в header
        this.setupHeaderHandlers();
        
        // Подписка на изменения состояния игры
        this.subscribeToGameState();
    }

    /**
     * Настройка pull-to-refresh (из Week1)
     */
    setupPullToRefresh() {
        let isPulling = false;
        let pullDistance = 0;
        const threshold = 100;
        
        document.addEventListener('touchstart', (e) => {
            if (window.scrollY === 0) {
                isPulling = true;
                pullDistance = 0;
            }
        });
        
        document.addEventListener('touchmove', (e) => {
            if (isPulling && window.scrollY === 0) {
                pullDistance = e.touches[0].clientY;
                
                if (pullDistance > threshold) {
                    document.body.style.transform = `translateY(${Math.min(pullDistance - threshold, 50)}px)`;
                    document.body.style.opacity = '0.8';
                    
                    // Хэптик при достижении порога
                    if (pullDistance > threshold && !this.hapticTriggered) {
                        window.haptic?.ui.success();
                        this.hapticTriggered = true;
                    }
                }
            }
        });

        document.addEventListener('touchend', () => {
            if (isPulling && pullDistance > threshold) {
                this.refreshData();
            }
            
            // Сбрасываем стили
            document.body.style.transform = '';
            document.body.style.opacity = '';
            
            isPulling = false;
            pullDistance = 0;
            this.hapticTriggered = false;
        });
    }

    /**
     * Настройка обработчиков header
     */
    setupHeaderHandlers() {
        // Клик по логотипу
        const logo = document.querySelector('.app-logo');
        if (logo) {
            logo.addEventListener('click', () => {
                window.Utils.URL.navigateTo('profile.html');
            });
        }
        
        // Клик по балансу
        const balanceWidget = document.querySelector('.balance-display');
        if (balanceWidget) {
            balanceWidget.addEventListener('click', () => {
                window.Utils.URL.navigateTo('balance.html');
            });
        }
    }

    /**
     * Подписка на изменения состояния игры
     */
    subscribeToGameState() {
        if (!window.gameState) return;
        
        // Подписываемся на изменение баланса
        window.gameState.subscribe('balance', (newBalance) => {
            this.updateBalanceDisplay();
        });
        
        // Подписываемся на изменение статистики
        window.gameState.subscribe('stats', (newStats) => {
            this.updateStatsDisplay();
        });
    }

    /**
     * Открытие детальной страницы кейса
     */
    openCaseDetail(caseId) {
        // Сохраняем ID кейса для следующей страницы
        sessionStorage.setItem('selectedCaseId', caseId);
        
        // Переходим на страницу деталей
        window.Utils.URL.navigateTo('case-detail.html');
    }

    /**
     * Обновление данных
     */
    async refreshData() {
        if (this.isLoading) return;
        
        console.log('🔄 Обновление данных главной страницы...');
        
        try {
            this.isLoading = true;
            
            // Показываем индикатор загрузки
            this.showRefreshIndicator();
            
            // Перезагружаем данные
            await this.loadData();
            
            // Обновляем UI
            this.setupUI();
            
            // Показываем уведомление об успешном обновлении
            window.notifications?.success('Данные обновлены', { duration: 2000 });
            
        } catch (error) {
            console.error('Ошибка обновления данных:', error);
            window.notifications?.error('Ошибка обновления данных');
        } finally {
            this.isLoading = false;
            this.hideRefreshIndicator();
        }
    }

    /**
     * Показ индикатора обновления
     */
    showRefreshIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'refresh-indicator';
        indicator.innerHTML = `
            <div class="loading-spinner"></div>
            <span>Обновление...</span>
        `;
        indicator.style.cssText = `
            position: fixed;
            top: calc(var(--header-height) + 10px);
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 12px;
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 8px;
            backdrop-filter: blur(10px);
        `;
        
        document.body.appendChild(indicator);
    }

    /**
     * Скрытие индикатора обновления
     */
    hideRefreshIndicator() {
        const indicator = document.querySelector('.refresh-indicator');
        if (indicator) {
            setTimeout(() => indicator.remove(), 500);
        }
    }

    /**
     * Показ индикатора режима
     */
    showModeIndicator() {
        if (!this.apiAvailable) {
            // Показываем индикатор демо режима
            const indicator = document.createElement('div');
            indicator.className = 'demo-mode-indicator show';
            indicator.textContent = '🎭 Демо режим - данные не сохраняются';
            
            // Удаляем существующий индикатор
            const existing = document.querySelector('.demo-mode-indicator');
            if (existing) existing.remove();
            
            document.body.appendChild(indicator);
            
            setTimeout(() => {
                indicator.classList.remove('show');
                setTimeout(() => indicator.remove(), 300);
            }, 5000);
        }
    }

    /**
     * Настройка fallback режима
     */
    setupFallbackMode() {
        console.log('⚠️ Настройка fallback режима для главной страницы');
        
        // Загружаем демо данные
        this.loadDemoCases();
        
        // Настраиваем UI
        this.setupUI();
        
        // Настраиваем обработчики событий
        this.setupEventListeners();
        
        // Показываем уведомление
        window.notifications?.warning('Работаем в автономном режиме', {
            duration: 4000
        });
    }

    /**
     * Получение кейса по ID
     */
    getCaseById(caseId) {
        return this.cases.find(c => c.id === caseId);
    }

    /**
     * Проверка достаточности средств
     */
    canAffordCase(caseId) {
        const caseItem = this.getCaseById(caseId);
        if (!caseItem) return false;
        
        const balance = window.gameState?.getBalance() || 0;
        return balance >= caseItem.price;
    }
}

// Создаем глобальный экземпляр
window.mainPage = new MainPageManager();

// Экспорт для использования в модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MainPageManager;
}