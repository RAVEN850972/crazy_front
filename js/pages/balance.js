/**
 * Balance Page Manager - Updated with Week1 Logic
 * frontend2/js/pages/balance.js
 * Менеджер страницы баланса с логикой из Week1
 */

class BalancePageManager {
    constructor() {
        this.transactionHistory = [];
        this.isProcessingPayment = false;
        this.apiAvailable = false;
        
        // Настройки платежей (из Week1)
        this.paymentMethods = [
            {
                id: 'stars',
                name: 'Telegram Stars',
                description: 'Быстрый и безопасный способ пополнения',
                icon: '⭐',
                recommended: true,
                fee: 'Без комиссии'
            },
            {
                id: 'ton',
                name: 'TON Wallet',
                description: 'Пополнение через TON блокчейн',
                icon: '💎',
                recommended: false,
                fee: 'Комиссия сети'
            }
        ];
        
        this.quickAmounts = [100, 500, 1000, 2500, 5000, 10000];
    }

    /**
     * Инициализация страницы баланса
     */
    async init() {
        console.log('💰 Инициализация страницы баланса...');
        
        try {
            // Проверяем доступность API
            this.apiAvailable = await window.apiClient?.checkAvailability() || false;
            
            // Загружаем данные
            await this.loadData();
            
            // Настраиваем UI
            this.setupUI();
            
            // Настраиваем обработчики событий
            this.setupEventListeners();
            
            // Показываем индикатор режима
            this.showModeIndicator();
            
            console.log('✅ Страница баланса инициализирована');
            
        } catch (error) {
            console.error('❌ Ошибка инициализации страницы баланса:', error);
            this.setupFallbackMode();
        }
    }

    /**
     * Загрузка данных
     */
    async loadData() {
        try {
            if (this.apiAvailable) {
                // Загружаем историю транзакций из API
                await this.loadTransactionHistoryFromAPI();
            } else {
                // Загружаем из localStorage (из Week1)
                this.loadDemoData();
            }
        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            this.loadDemoData();
        }
    }

    /**
     * Загрузка истории транзакций из API
     */
    async loadTransactionHistoryFromAPI() {
        try {
            const userId = window.gameState?.state.currentUserId;
            if (userId) {
                const history = await window.apiClient.getTransactionHistory(userId);
                this.transactionHistory = history.transactions || [];
            }
        } catch (error) {
            console.error('Ошибка загрузки истории из API:', error);
            this.loadDemoData();
        }
    }

    /**
     * Загрузка демо данных (из Week1)
     */
    loadDemoData() {
        // Загружаем из game state или localStorage
        this.transactionHistory = window.gameState?.state.transactionHistory || 
                                  window.Utils.Storage.get('transactionHistory', []);
        
        // Если истории нет, создаем демо данные
        if (this.transactionHistory.length === 0) {
            this.transactionHistory = this.getDemoTransactions();
        }
        
        console.log(`🎭 Загружено ${this.transactionHistory.length} демо транзакций`);
    }

    /**
     * Получение демо транзакций (из Week1)
     */
    getDemoTransactions() {
        const now = new Date();
        return [
            {
                id: 1,
                type: 'deposit',
                method: 'stars',
                amount: 1000,
                status: 'completed',
                description: 'Пополнение через Telegram Stars',
                timestamp: new Date(now - 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 2,
                type: 'case_purchase',
                amount: -100,
                status: 'completed',
                description: 'Открыт кейс: Mystery Box',
                timestamp: new Date(now - 12 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 3,
                type: 'item_sale',
                amount: 250,
                status: 'completed',
                description: 'Продан предмет: Blue Bow Tie',
                timestamp: new Date(now - 6 * 60 * 60 * 1000).toISOString()
            }
        ];
    }

    /**
     * Настройка UI
     */
    setupUI() {
        // Обновляем отображение баланса
        this.updateBalanceDisplay();
        
        // Отображаем способы пополнения
        this.renderPaymentMethods();
        
        // Отображаем историю транзакций
        this.renderTransactionHistory();
        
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
                    1000
                );
            }
        });
        
        // Обновляем эквивалент в других валютах
        const tonEquivalent = document.querySelector('.ton-equivalent');
        if (tonEquivalent) {
            tonEquivalent.textContent = `≈ ${(balance / 100).toFixed(2)} TON`;
        }
    }

    /**
     * Отображение способов пополнения
     */
    renderPaymentMethods() {
        const methodsContainer = document.querySelector('.payment-methods-grid');
        if (!methodsContainer) return;
        
        methodsContainer.innerHTML = '';
        
        this.paymentMethods.forEach(method => {
            const methodElement = this.createPaymentMethodElement(method);
            methodsContainer.appendChild(methodElement);
        });
    }

    /**
     * Создание элемента способа пополнения
     */
    createPaymentMethodElement(method) {
        const methodElement = document.createElement('div');
        methodElement.className = `payment-method ${method.id} ${method.recommended ? 'recommended' : ''}`;
        
        methodElement.innerHTML = `
            <div class="payment-icon">${method.icon}</div>
            <div class="payment-info">
                <div class="payment-name">${method.name}</div>
                <div class="payment-description">${method.description}</div>
                <div class="payment-fee">${method.fee}</div>
            </div>
            <div class="payment-arrow">→</div>
        `;
        
        methodElement.addEventListener('click', () => {
            this.openDepositModal(method);
        });
        
        return methodElement;
    }

    /**
     * Отображение истории транзакций (из Week1)
     */
    renderTransactionHistory() {
        const historyContainer = document.querySelector('.transaction-list');
        if (!historyContainer) return;
        
        if (this.transactionHistory.length === 0) {
            historyContainer.innerHTML = `
                <div class="history-empty">
                    <div class="history-empty-icon">📊</div>
                    <div class="history-empty-title">История пуста</div>
                    <div class="history-empty-description">
                        Здесь будут отображаться ваши транзакции
                    </div>
                </div>
            `;
            return;
        }
        
        historyContainer.innerHTML = '';
        
        this.transactionHistory.slice(0, 20).forEach(transaction => {
            const transactionElement = this.createTransactionElement(transaction);
            historyContainer.appendChild(transactionElement);
        });
    }

    /**
     * Создание элемента транзакции
     */
    createTransactionElement(transaction) {
        const element = document.createElement('div');
        element.className = 'transaction-item';
        
        const typeIcons = {
            deposit: '⬇️',
            case_purchase: '📦',
            item_sale: '💰',
            withdrawal: '⬆️',
            bonus: '🎁'
        };
        
        const typeColors = {
            deposit: 'var(--accent-green)',
            case_purchase: 'var(--accent-blue)',
            item_sale: 'var(--accent-green)', 
            withdrawal: 'var(--accent-orange)',
            bonus: 'var(--accent-yellow)'
        };
        
        const amountClass = transaction.amount > 0 ? 'positive' : 'negative';
        const amountSign = transaction.amount > 0 ? '+' : '';
        
        element.innerHTML = `
            <div class="transaction-icon" style="background: ${typeColors[transaction.type]}">
                ${typeIcons[transaction.type] || '💳'}
            </div>
            <div class="transaction-content">
                <div class="transaction-title">
                    ${transaction.description || 'Транзакция'}
                </div>
                <div class="transaction-time">
                    ${window.Utils.Format.timeAgo(transaction.timestamp)}
                </div>
            </div>
            <div class="transaction-meta">
                <div class="transaction-amount ${amountClass}">
                    ${amountSign}${Math.abs(transaction.amount)} ⭐
                </div>
                <div class="transaction-status ${transaction.status}">
                    ${this.getStatusText(transaction.status)}
                </div>
            </div>
        `;
        
        return element;
    }

    /**
     * Получение текста статуса
     */
    getStatusText(status) {
        const statusTexts = {
            completed: 'Завершено',
            pending: 'В обработке',
            failed: 'Ошибка',
            cancelled: 'Отменено'
        };
        return statusTexts[status] || status;
    }

    /**
     * Настройка обработчиков событий
     */
    setupEventListeners() {
        // Быстрые действия
        this.setupQuickActions();
        
        // Фильтры истории
        this.setupHistoryFilters();
    }

    /**
     * Настройка быстрых действий
     */
    setupQuickActions() {
        // Кнопка пополнения
        const depositBtn = document.querySelector('.quick-deposit-btn');
        if (depositBtn) {
            depositBtn.addEventListener('click', () => {
                this.openDepositModal(this.paymentMethods[0]); // Первый метод по умолчанию
            });
        }
        
        // Кнопка истории
        const historyBtn = document.querySelector('.view-history-btn');
        if (historyBtn) {
            historyBtn.addEventListener('click', () => {
                this.scrollToHistory();
            });
        }
    }

    /**
     * Настройка фильтров истории
     */
    setupHistoryFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Убираем активный класс у всех
                filterBtns.forEach(b => b.classList.remove('active'));
                // Добавляем активный класс к текущей
                btn.classList.add('active');
                
                const filter = btn.dataset.filter;
                this.filterTransactions(filter);
            });
        });
    }

    /**
     * Фильтрация транзакций
     */
    filterTransactions(filter) {
        let filteredTransactions = [...this.transactionHistory];
        
        if (filter !== 'all') {
            filteredTransactions = this.transactionHistory.filter(t => t.type === filter);
        }
        
        // Перерендериваем список
        const historyContainer = document.querySelector('.transaction-list');
        if (!historyContainer) return;
        
        historyContainer.innerHTML = '';
        
        if (filteredTransactions.length === 0) {
            historyContainer.innerHTML = `
                <div class="history-empty">
                    <div class="history-empty-icon">🔍</div>
                    <div class="history-empty-title">Нет транзакций</div>
                    <div class="history-empty-description">
                        Транзакции данного типа не найдены
                    </div>
                </div>
            `;
            return;
        }
        
        filteredTransactions.forEach(transaction => {
            const transactionElement = this.createTransactionElement(transaction);
            historyContainer.appendChild(transactionElement);
        });
    }

    /**
     * Открытие модального окна пополнения (из Week1)
     */
    openDepositModal(paymentMethod) {
        const quickAmountsHtml = this.quickAmounts.map(amount => `
            <button class="quick-amount" data-amount="${amount}">
                ${window.Utils.Format.number(amount)}
            </button>
        `).join('');

        window.modals?.show('depositModal', {
            title: `Пополнение через ${paymentMethod.name}`,
            content: `
                <div class="deposit-modal-content">
                    <div class="amount-input-section">
                        <label for="depositAmount">Количество звезд</label>
                        <div class="amount-input-group">
                            <input type="number" id="depositAmount" class="amount-input" 
                                   placeholder="Введите сумму" min="1" max="100000">
                            <span class="amount-suffix">⭐</span>
                        </div>
                        <div class="quick-amounts">
                            ${quickAmountsHtml}
                        </div>
                    </div>
                    
                    ${paymentMethod.id === 'ton' ? `
                        <div class="exchange-rate">
                            <div class="rate-info">
                                💎 1 TON = 100 ⭐ (курс может изменяться)
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="deposit-total">
                        <div class="deposit-total-label">К пополнению:</div>
                        <div class="deposit-total-amount">0 ⭐</div>
                    </div>
                </div>
            `,
            size: 'medium',
            buttons: [
                {
                    text: 'Отмена',
                    type: 'secondary',
                    action: () => window.modals?.hide('depositModal')
                },
                {
                    text: paymentMethod.id === 'stars' ? 'Пополнить через Stars' : 'Подключить TON кошелек',
                    type: 'primary',
                    action: () => this.processPayment(paymentMethod)
                }
            ]
        });

        // Настраиваем обработчики в модальном окне
        setTimeout(() => this.setupDepositModalHandlers(), 100);
    }

    /**
     * Настройка обработчиков в модальном окне пополнения
     */
    setupDepositModalHandlers() {
        const amountInput = document.getElementById('depositAmount');
        const quickAmountBtns = document.querySelectorAll('.quick-amount');
        const totalAmount = document.querySelector('.deposit-total-amount');
        
        // Обработчики быстрых сумм
        quickAmountBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Убираем активный класс у всех
                quickAmountBtns.forEach(b => b.classList.remove('active'));
                // Добавляем к текущей
                btn.classList.add('active');
                
                const amount = parseInt(btn.dataset.amount);
                amountInput.value = amount;
                this.updateDepositTotal(amount);
            });
        });
        
        // Обработчик ввода суммы
        amountInput.addEventListener('input', () => {
            const amount = parseInt(amountInput.value) || 0;
            this.updateDepositTotal(amount);
            
            // Убираем активный класс у быстрых сумм
            quickAmountBtns.forEach(b => b.classList.remove('active'));
        });
        
        // Фокус на поле ввода
        amountInput.focus();
    }

    /**
     * Обновление итоговой суммы
     */
    updateDepositTotal(amount) {
        const totalElement = document.querySelector('.deposit-total-amount');
        if (totalElement) {
            totalElement.textContent = `${window.Utils.Format.number(amount)} ⭐`;
        }
    }

    /**
     * Обработка платежа (из Week1)
     */
    async processPayment(paymentMethod) {
        const amountInput = document.getElementById('depositAmount');
        const amount = parseInt(amountInput.value);
        
        if (!amount || amount < 1) {
            window.notifications?.error('Введите корректную сумму');
            return false; // Не закрываем модальное окно
        }
        
        if (amount > 100000) {
            window.notifications?.error('Максимальная сумма: 100,000 звезд');
            return false;
        }
        
        // Закрываем модальное окно пополнения
        window.modals?.hide('depositModal');
        
        // Обрабатываем платеж
        if (paymentMethod.id === 'stars') {
            await this.processStarsPayment(amount);
        } else if (paymentMethod.id === 'ton') {
            await this.processTonPayment(amount);
        }
        
        return true;
    }

    /**
     * Обработка платежа через Stars (из Week1)
     */
    async processStarsPayment(amount) {
        if (this.isProcessingPayment) return;

        try {
            this.isProcessingPayment = true;
            
            console.log(`Processing Stars payment: ${amount} stars`);
            
            // Показываем модальное окно загрузки
            window.modals?.show('loadingModal', {
                title: 'Обработка платежа',
                content: `
                    <div class="loading-content">
                        <div class="loading-spinner"></div>
                        <p>Обрабатываем платеж через Telegram Stars...</p>
                        <p class="loading-subtitle">Пожалуйста, подождите</p>
                    </div>
                `,
                size: 'small',
                closable: false
            });
            
            if (window.Telegram?.WebApp && this.apiAvailable) {
                // Реальная интеграция с Telegram Stars через API
                try {
                    const invoice = await window.apiClient.createStarsInvoice({
                        user_id: window.gameState?.state.currentUserId,
                        stars_amount: amount
                    });
                    
                    // Открываем инвойс в Telegram
                    window.Telegram.WebApp.openInvoice(invoice.invoice_link);
                    
                    // Ждем результат платежа
                    // В реальном приложении это будет обрабатываться через webhook
                    await new Promise(resolve => setTimeout(resolve, 3000));
                    
                } catch (apiError) {
                    console.error('API Error, falling back to demo:', apiError);
                    await this.simulatePayment(amount);
                }
            } else {
                // Демо режим (из Week1)
                await this.simulatePayment(amount);
            }
            
        } catch (error) {
            console.error('Stars payment error:', error);
            window.modals?.hide('loadingModal');
            this.handlePaymentError(error.message);
        } finally {
            this.isProcessingPayment = false;
        }
    }

    /**
     * Обработка платежа через TON (из Week1)
     */
    async processTonPayment(starsAmount) {
        if (this.isProcessingPayment) return;

        try {
            this.isProcessingPayment = true;
            
            const tonAmount = starsAmount / 100; // 1 TON = 100 stars
            
            console.log(`Processing TON payment: ${tonAmount} TON`);
            
            // Показываем модальное окно подключения
            window.modals?.show('loadingModal', {
                title: 'Подключение к TON',
                content: `
                    <div class="loading-content">
                        <div class="loading-spinner"></div>
                        <p>Подключаемся к TON кошельку...</p>
                        <p class="loading-subtitle">Сумма: ${tonAmount} TON</p>
                    </div>
                `,
                size: 'small',
                closable: false
            });
            
            if (this.apiAvailable) {
                // Реальная интеграция с TON через API
                try {
                    const transaction = await window.apiClient.createTonDeposit({
                        user_id: window.gameState?.state.currentUserId,
                        amount: tonAmount
                    });
                    
                    // Обрабатываем TON транзакцию
                    // В реальном приложении здесь будет интеграция с TON Connect
                    await new Promise(resolve => setTimeout(resolve, 4000));
                    
                } catch (apiError) {
                    console.error('TON API Error, falling back to demo:', apiError);
                    await this.simulatePayment(starsAmount, tonAmount);
                }
            } else {
                // Демо режим
                await this.simulatePayment(starsAmount, tonAmount);
            }
            
        } catch (error) {
            console.error('TON payment error:', error);
            window.modals?.hide('loadingModal');
            this.handlePaymentError(error.message);
        } finally {
            this.isProcessingPayment = false;
        }
    }

    /**
     * Симуляция платежа (из Week1)
     */
    async simulatePayment(starsAmount, originalTonAmount = null) {
        // Симулируем процесс платежа
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        window.modals?.hide('loadingModal');
        
        // 90% вероятность успеха в демо режиме
        if (Math.random() > 0.1) {
            this.handlePaymentSuccess(starsAmount, originalTonAmount ? 'ton' : 'stars', originalTonAmount);
        } else {
            this.handlePaymentError('Демо ошибка платежа');
        }
    }

    /**
     * Обработка успешного платежа (из Week1)
     */
    handlePaymentSuccess(starsAdded, paymentMethod, originalAmount = null) {
        // Обновляем баланс
        window.gameState?.updateBalance(starsAdded);
        
        // Добавляем в историю транзакций
        const transaction = {
            id: Date.now(),
            type: 'deposit',
            method: paymentMethod,
            amount: starsAdded,
            originalAmount: originalAmount,
            status: 'completed',
            description: originalAmount 
                ? `Пополнение через TON: ${originalAmount} TON`
                : `Пополнение через Telegram Stars`,
            timestamp: new Date().toISOString()
        };
        
        window.gameState?.addTransaction(transaction);
        
        // Обновляем локальные данные
        this.transactionHistory.unshift(transaction);
        
        // Показываем уведомление об успехе
        let message = `Баланс пополнен на ${window.Utils.Format.number(starsAdded)} ⭐`;
        if (originalAmount) {
            message = `Платеж ${originalAmount} TON успешно обработан. ${message}`;
        }
        
        window.notifications?.success(message, { duration: 4000 });
        
        // Воспроизводим звук успеха
        window.Utils.Audio.playSound('success');
        window.haptic?.ui.success();
        
        // Обновляем UI
        this.updateBalanceDisplay();
        this.renderTransactionHistory();
        
        console.log('💰 Платеж успешно обработан:', transaction);
    }

    /**
     * Обработка ошибки платежа (из Week1)
     */
    handlePaymentError(errorMessage) {
        window.notifications?.error(`Ошибка платежа: ${errorMessage}`, { duration: 4000 });
        window.Utils.Audio.playSound('error');
        window.haptic?.ui.error();
        
        console.error('❌ Ошибка платежа:', errorMessage);
    }

    /**
     * Обновление статистики
     */
    updateStatsDisplay() {
        // Подсчитываем статистику из истории транзакций
        const deposits = this.transactionHistory.filter(t => t.type === 'deposit');
        const totalDeposited = deposits.reduce((sum, t) => sum + t.amount, 0);
        const totalTransactions = this.transactionHistory.length;
        
        // Обновляем элементы статистики
        const totalDepositedElement = document.querySelector('.stat-total-deposited');
        if (totalDepositedElement) {
            totalDepositedElement.textContent = window.Utils.Format.number(totalDeposited);
        }
        
        const totalTransactionsElement = document.querySelector('.stat-total-transactions');
        if (totalTransactionsElement) {
            totalTransactionsElement.textContent = totalTransactions;
        }
    }

    /**
     * Прокрутка к истории
     */
    scrollToHistory() {
        const historySection = document.querySelector('.transaction-history');
        if (historySection) {
            window.Utils.DOM.scrollToElement(historySection, { behavior: 'smooth' });
        }
    }

    /**
     * Показ индикатора режима
     */
    showModeIndicator() {
        if (!this.apiAvailable) {
            const indicator = document.createElement('div');
            indicator.className = 'demo-mode-indicator show';
            indicator.textContent = '🎭 Демо режим - платежи имитируются';
            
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
        console.log('⚠️ Настройка fallback режима для страницы баланса');
        this.setupDemoData();
        this.setupUI();
        this.setupEventListeners();
        
        window.notifications?.warning('Работаем в автономном режиме', {
            duration: 4000
        });
    }

    /**
     * Настройка демо данных
     */
    setupDemoData() {
        this.transactionHistory = this.getDemoTransactions();
    }
}

// Создаем глобальный экземпляр
window.balancePage = new BalancePageManager();

// Инициализируем когда DOM готов
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.balancePage.init();
    });
} else {
    window.balancePage.init();
}

// Экспорт для использования в модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BalancePageManager;
}