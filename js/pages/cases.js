/**
 * Cases Page Manager - Updated with Week1 Logic
 * Менеджер страницы кейсов с логикой из Week1
 */

class CasesPageManager {
    constructor() {
        this.currentCase = null;
        this.isOpening = false;
        this.rouletteItems = [];
        this.selectedIndex = 0;
        this.apiAvailable = false;
        
        // Настройки рулетки (из Week1)
        this.rouletteSpeed = 50;
        this.rouletteDuration = 3000;
        this.rouletteItemWidth = 120;
    }

    /**
     * Инициализация страницы кейсов
     */
    async init() {
        console.log('🎰 Инициализация страницы кейсов...');
        
        try {
            // Проверяем доступность API
            this.apiAvailable = await window.apiClient?.checkAvailability() || false;
            
            // Получаем ID кейса из URL или сессии
            const caseId = window.Utils.URL.getQueryParam('id') || 
                          sessionStorage.getItem('selectedCaseId') || 
                          '1';
            
            // Загружаем данные кейса
            await this.loadCaseData(caseId);
            
            // Настраиваем UI
            this.setupUI();
            
            // Настраиваем обработчики событий
            this.setupEventListeners();
            
            console.log('✅ Страница кейсов инициализирована');
            
        } catch (error) {
            console.error('❌ Ошибка инициализации страницы кейсов:', error);
            this.setupFallbackMode();
        }
    }

    /**
     * Загрузка данных кейса
     */
    async loadCaseData(caseId) {
        try {
            if (this.apiAvailable) {
                // Загружаем из API
                this.currentCase = await window.apiClient.getCase(caseId);
            } else {
                // Загружаем демо данные
                this.currentCase = this.getDemoCaseData(caseId);
            }
            
            console.log('📦 Загружен кейс:', this.currentCase);
            
        } catch (error) {
            console.error('Ошибка загрузки кейса:', error);
            this.currentCase = this.getDemoCaseData(caseId);
        }
    }

    /**
     * Получение демо данных кейса (из Week1)
     */
    getDemoCaseData(caseId) {
        const cases = window.gameState?.getDemoCases() || [];
        const caseData = cases.find(c => c.id.toString() === caseId.toString());
        
        return caseData || {
            id: parseInt(caseId),
            name: "Mystery Box",
            image: "assets/images/cases/mystery-box.jpg",
            price: 100,
            rarity: "common",
            description: "Таинственная коробка с удивительными призами!",
            items: [
                {
                    name: "Blue Bow Tie",
                    image: "assets/images/items/blue-bow-tie.png",
                    rarity: "common",
                    value: 25,
                    stars: 250,
                    chance: 60
                },
                {
                    name: "Golden Watch",
                    image: "assets/images/items/golden-watch.png",
                    rarity: "rare", 
                    value: 150,
                    stars: 1500,
                    chance: 25
                },
                {
                    name: "Diamond Ring",
                    image: "assets/images/items/diamond-ring.png",
                    rarity: "epic",
                    value: 500,
                    stars: 5000,
                    chance: 10
                },
                {
                    name: "Crown of Kings",
                    image: "assets/images/items/crown.png",
                    rarity: "legendary",
                    value: 2000,
                    stars: 20000,
                    chance: 4
                },
                {
                    name: "Mythic Artifact",
                    image: "assets/images/items/artifact.png",
                    rarity: "mythic",
                    value: 10000,
                    stars: 100000,
                    chance: 1
                }
            ]
        };
    }

    /**
     * Настройка UI
     */
    setupUI() {
        if (!this.currentCase) return;
        
        // Обновляем информацию о кейсе
        this.updateCaseInfo();
        
        // Показываем предметы в кейсе
        this.renderCaseItems();
        
        // Обновляем кнопку открытия
        this.updateOpenButton();
        
        // Обновляем баланс
        this.updateBalance();
    }

    /**
     * Обновление информации о кейсе
     */
    updateCaseInfo() {
        const caseImage = document.querySelector('.case-detail-image img');
        const caseName = document.querySelector('.case-detail-name');
        const casePrice = document.querySelector('.case-detail-price');
        const caseDescription = document.querySelector('.case-detail-description');
        
        if (caseImage) {
            caseImage.src = this.currentCase.image;
            caseImage.alt = this.currentCase.name;
            caseImage.onerror = () => {
                caseImage.src = 'assets/images/placeholder-case.png';
            };
        }
        
        if (caseName) {
            caseName.textContent = this.currentCase.name;
        }
        
        if (casePrice) {
            casePrice.innerHTML = `
                <img src="assets/icons/star.svg" alt="Stars">
                ${this.currentCase.price}
            `;
        }
        
        if (caseDescription) {
            caseDescription.textContent = this.currentCase.description || 
                'Откройте этот кейс, чтобы получить случайный предмет!';
        }
    }

    /**
     * Отображение предметов в кейсе
     */
    renderCaseItems() {
        const itemsContainer = document.querySelector('.case-items-grid');
        if (!itemsContainer || !this.currentCase.items) return;
        
        itemsContainer.innerHTML = '';
        
        this.currentCase.items.forEach(item => {
            const itemElement = this.createItemElement(item);
            itemsContainer.appendChild(itemElement);
        });
    }

    /**
     * Создание элемента предмета
     */
    createItemElement(item) {
        const itemElement = document.createElement('div');
        itemElement.className = `case-item rarity-${item.rarity}`;
        
        itemElement.innerHTML = `
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}" 
                     onerror="this.src='assets/images/placeholder-item.png'">
            </div>
            <div class="item-info">
                <div class="item-name">${item.name}</div>
                <div class="item-value">${item.stars} ⭐</div>
                <div class="item-chance">${item.chance}%</div>
            </div>
        `;
        
        return itemElement;
    }

    /**
     * Обновление кнопки открытия
     */
    updateOpenButton() {
        const openButton = document.querySelector('.open-case-btn');
        if (!openButton) return;
        
        const canAfford = window.gameState?.canAfford(this.currentCase.price);
        const balance = window.gameState?.getBalance() || 0;
        
        openButton.disabled = this.isOpening || !canAfford;
        
        if (this.isOpening) {
            openButton.textContent = 'Открытие...';
            openButton.classList.add('loading');
        } else if (!canAfford) {
            openButton.textContent = `Недостаточно средств (${balance}/${this.currentCase.price})`;
            openButton.classList.add('disabled');
        } else {
            openButton.textContent = `Открыть за ${this.currentCase.price} ⭐`;
            openButton.classList.remove('loading', 'disabled');
        }
    }

    /**
     * Настройка обработчиков событий
     */
    setupEventListeners() {
        // Кнопка открытия кейса
        const openButton = document.querySelector('.open-case-btn');
        if (openButton) {
            openButton.addEventListener('click', () => this.openCase());
        }
        
        // Кнопка "Назад"
        const backButton = document.querySelector('.back-btn');
        if (backButton) {
            backButton.addEventListener('click', () => {
                window.Utils.Navigation.goBack();
            });
        }
        
        // Повторное открытие после результата
        const openAgainButton = document.querySelector('.open-again-btn');
        if (openAgainButton) {
            openAgainButton.addEventListener('click', () => {
                this.closeWinModal();
                setTimeout(() => this.openCase(), 300);
            });
        }
    }

    /**
     * Открытие кейса (основная логика из Week1)
     */
    async openCase() {
        if (this.isOpening) return;
        
        try {
            this.isOpening = true;
            
            // Проверяем баланс
            if (!window.gameState?.canAfford(this.currentCase.price)) {
                window.notifications?.error('Недостаточно средств!');
                return;
            }
            
            // Воспроизводим звук
            window.Utils.Audio.playSound('open');
            
            // Хэптик
            window.haptic?.ui.medium();
            
            // Списываем баланс
            window.gameState.updateBalance(-this.currentCase.price);
            
            // Обновляем статистику
            window.gameState.updateCaseStats(this.currentCase.price);
            
            // Обновляем UI
            this.updateOpenButton();
            this.updateBalance();
            
            // Запускаем рулетку
            const wonItem = await this.runRoulette();
            
            // Добавляем в инвентарь
            window.gameState.addToInventory(wonItem);
            
            // Добавляем в историю транзакций
            window.gameState.addTransaction({
                type: 'case_purchase',
                amount: -this.currentCase.price,
                description: `Открыт кейс: ${this.currentCase.name}`,
                item: wonItem
            });
            
            // Показываем результат
            this.showWinModal(wonItem);
            
            console.log('🎉 Кейс открыт! Выигран предмет:', wonItem);
            
        } catch (error) {
            console.error('Ошибка открытия кейса:', error);
            window.notifications?.error('Ошибка открытия кейса');
        } finally {
            this.isOpening = false;
            this.updateOpenButton();
        }
    }

    /**
     * Запуск рулетки (из Week1)
     */
    async runRoulette() {
        return new Promise((resolve) => {
            // Подготавливаем рулетку
            this.prepareRoulette();
            
            // Показываем рулетку
            this.showRouletteModal();
            
            // Запускаем анимацию
            this.animateRoulette(() => {
                const wonItem = this.rouletteItems[this.selectedIndex];
                
                // Закрываем рулетку через небольшую паузу
                setTimeout(() => {
                    this.hideRouletteModal();
                    resolve(wonItem);
                }, 1000);
            });
        });
    }

    /**
     * Подготовка рулетки (из Week1)
     */
    prepareRoulette() {
        this.rouletteItems = [];
        const items = this.currentCase.items || [];
        
        // Заполняем рулетку (50 предметов)
        for (let i = 0; i < 50; i++) {
            const randomItem = window.Utils.Random.getItemByRarity(items);
            this.rouletteItems.push(randomItem);
        }
        
        // Определяем выигрышный предмет (индекс 24-26 для центра)
        this.selectedIndex = 24 + Math.floor(Math.random() * 3);
        
        // Заменяем выигрышный предмет на правильно выбранный по шансам
        const wonItem = window.Utils.Random.weighted(items, 'chance');
        this.rouletteItems[this.selectedIndex] = wonItem;
        
        // Отображаем рулетку
        this.renderRoulette();
    }

    /**
     * Отображение рулетки
     */
    renderRoulette() {
        const rouletteContainer = document.querySelector('.roulette-container');
        if (!rouletteContainer) return;
        
        rouletteContainer.innerHTML = '';
        
        this.rouletteItems.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.className = `roulette-item rarity-${item.rarity}`;
            if (index === this.selectedIndex) {
                itemElement.classList.add('winning-item');
            }
            
            itemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}" 
                     onerror="this.src='assets/images/placeholder-item.png'">
                <div class="roulette-item-name">${item.name}</div>
            `;
            
            rouletteContainer.appendChild(itemElement);
        });
    }

    /**
     * Анимация рулетки (из Week1)
     */
    animateRoulette(callback) {
        const roulette = document.querySelector('.roulette-container');
        if (!roulette) return;
        
        const finalPosition = -(this.selectedIndex * this.rouletteItemWidth - 
                               (roulette.parentElement.offsetWidth / 2) + 
                               (this.rouletteItemWidth / 2));
        const startPosition = 0;
        
        // Анимация с ускорением и замедлением
        let startTime = null;
        
        const animate = (currentTime) => {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / this.rouletteDuration, 1);
            
            // Easing функция (ease-out cubic)
            const easing = 1 - Math.pow(1 - progress, 3);
            const currentPosition = startPosition + (finalPosition - startPosition) * easing;
            
            roulette.style.transform = `translateX(${currentPosition}px)`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Добавляем эффект победы
                this.addWinAnimation();
                setTimeout(callback, 500);
            }
        };
        
        // Воспроизводим звук рулетки
        window.Utils.Audio.createTone(220, this.rouletteDuration);
        
        requestAnimationFrame(animate);
    }

    /**
     * Анимация победы
     */
    addWinAnimation() {
        const winningItem = document.querySelector('.roulette-item.winning-item');
        if (winningItem) {
            winningItem.classList.add('winner');
            window.Utils.Animation.pulse(winningItem, 1.2, 300);
            
            // Добавляем эффект свечения
            winningItem.style.boxShadow = '0 0 30px rgba(255, 215, 0, 0.8)';
            
            // Воспроизводим звук победы
            window.Utils.Audio.playSound('win');
            
            // Хэптик
            window.haptic?.ui.success();
        }
    }

    /**
     * Показ модального окна рулетки
     */
    showRouletteModal() {
        window.modals?.show('rouletteModal', {
            title: 'Открытие кейса...',
            content: `
                <div class="roulette-viewport">
                    <div class="roulette-container"></div>
                    <div class="roulette-pointer"></div>
                </div>
            `,
            size: 'large',
            closable: false
        });
    }

    /**
     * Скрытие модального окна рулетки
     */
    hideRouletteModal() {
        window.modals?.hide('rouletteModal');
    }

    /**
     * Показ модального окна победы (из Week1)
     */
    showWinModal(wonItem) {
        const rarityColors = {
            common: '#888888',
            rare: '#3b82f6', 
            epic: '#8b5cf6',
            legendary: '#f59e0b',
            mythic: '#ef4444'
        };
        
        const rarityNames = {
            common: 'Обычный',
            rare: 'Редкий',
            epic: 'Эпический', 
            legendary: 'Легендарный',
            mythic: 'Мифический'
        };

        window.modals?.show('winModal', {
            title: '🎉 Поздравляем!',
            content: `
                <div class="win-modal-content">
                    <div class="win-item" style="border-color: ${rarityColors[wonItem.rarity]}">
                        <div class="win-item-image">
                            <img src="${wonItem.image}" alt="${wonItem.name}"
                                 onerror="this.src='assets/images/placeholder-item.png'">
                        </div>
                        <div class="win-item-info">
                            <div class="win-item-name">${wonItem.name}</div>
                            <div class="win-item-rarity" style="color: ${rarityColors[wonItem.rarity]}">
                                ${rarityNames[wonItem.rarity]}
                            </div>
                            <div class="win-item-value">${wonItem.stars} ⭐</div>
                        </div>
                    </div>
                    <div class="win-actions">
                        <button class="btn btn-secondary sell-item-btn">
                            Продать за ${wonItem.stars} ⭐
                        </button>
                        <button class="btn btn-primary open-again-btn">
                            Открыть еще
                        </button>
                    </div>
                </div>
            `,
            size: 'medium',
            buttons: [
                {
                    text: 'Закрыть',
                    type: 'secondary',
                    action: () => this.closeWinModal()
                }
            ]
        });

        // Обработчики для кнопок в модальном окне
        setTimeout(() => {
            const sellButton = document.querySelector('.sell-item-btn');
            const openAgainButton = document.querySelector('.open-again-btn');
            
            if (sellButton) {
                sellButton.addEventListener('click', () => this.sellWonItem(wonItem));
            }
            
            if (openAgainButton) {
                openAgainButton.addEventListener('click', () => {
                    this.closeWinModal();
                    setTimeout(() => this.openCase(), 300);
                });
            }
        }, 100);
    }

    /**
     * Продажа выигранного предмета
     */
    async sellWonItem(item) {
        try {
            // Удаляем из инвентаря
            window.gameState.removeFromInventory(item.id);
            
            // Добавляем к балансу
            window.gameState.updateBalance(item.stars);
            
            // Добавляем транзакцию
            window.gameState.addTransaction({
                type: 'item_sale',
                amount: item.stars,
                description: `Продан предмет: ${item.name}`,
                item: item
            });
            
            // Обновляем UI
            this.updateBalance();
            
            // Показываем уведомление
            window.notifications?.success(`Предмет продан за ${item.stars} ⭐`);
            
            // Закрываем модальное окно
            this.closeWinModal();
            
            console.log('💰 Предмет продан:', item);
            
        } catch (error) {
            console.error('Ошибка продажи предмета:', error);
            window.notifications?.error('Ошибка продажи предмета');
        }
    }

    /**
     * Закрытие модального окна победы
     */
    closeWinModal() {
        window.modals?.hide('winModal');
    }

    /**
     * Обновление баланса
     */
    updateBalance() {
        const balance = window.gameState?.getBalance() || 0;
        
        // Обновляем баланс в header если есть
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
     * Настройка fallback режима
     */
    setupFallbackMode() {
        console.log('⚠️ Настройка fallback режима для страницы кейсов');
        
        const caseId = window.Utils.URL.getQueryParam('id') || 
                      sessionStorage.getItem('selectedCaseId') || 
                      '1';
        
        this.currentCase = this.getDemoCaseData(caseId);
        
        this.setupUI();
        this.setupEventListeners();
        
        window.notifications?.warning('Работаем в автономном режиме', {
            duration: 4000
        });
    }
}

// Создаем глобальный экземпляр
window.casesPage = new CasesPageManager();

// Инициализируем когда DOM готов
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.casesPage.init();
    });
} else {
    window.casesPage.init();
}

// Экспорт для использования в модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CasesPageManager;
}