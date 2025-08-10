/**
 * Game State Manager - Updated with Week1 Logic
 * Менеджер состояния игры с логикой из Week1
 */

class GameStateManager {
    constructor() {
        this.state = this.getDefaultState();
        this.listeners = new Map();
        this.initialized = false;
    }

    /**
     * Инициализация состояния
     */
    async init() {
        if (this.initialized) return;
        
        try {
            console.log('🎮 Инициализация состояния игры...');
            
            // Загружаем сохраненное состояние
            await this.loadState();
            
            // Обновляем статистику активности
            this.updateActivityStats();
            
            // Устанавливаем автосохранение
            this.setupAutoSave();
            
            this.initialized = true;
            console.log('✅ Состояние игры инициализировано:', this.state);
            
        } catch (error) {
            console.error('❌ Ошибка инициализации состояния:', error);
        }
    }

    /**
     * Состояние по умолчанию (из Week1)
     */
    getDefaultState() {
        return {
            // Основные данные
            balance: 0,
            demoMode: true,
            currentUserId: null,
            user: null,
            
            // Инвентарь и предметы
            inventory: [],
            
            // Настройки (из Week1)
            settings: {
                sound: true,
                vibration: false,
                language: 'en',
                notifications: true,
                autoSync: true,
                theme: 'auto'
            },
            
            // Статистика (из Week1)
            stats: {
                casesOpened: 0,
                totalSpent: 0,
                totalEarned: 0,
                rareItemsWon: 0,
                daysActive: 0,
                lastActiveDate: null,
                firstPlayDate: new Date().toISOString()
            },
            
            // Реферальная система
            referral: {
                code: this.generateReferralCode(),
                totalReferrals: 0,
                totalEarned: 0
            },
            
            // История транзакций
            transactionHistory: [],
            
            // Очередь на вывод
            withdrawalQueue: [],
            
            // Метаданные
            version: '1.0.0',
            lastSync: null,
            created: new Date().toISOString()
        };
    }

    /**
     * Генерация реферального кода (из Week1)
     */
    generateReferralCode() {
        return 'CG' + Math.random().toString(36).substr(2, 8).toUpperCase();
    }

    /**
     * Загрузка сохраненного состояния
     */
    async loadState() {
        try {
            if (window.gameStorage) {
                const savedState = await window.gameStorage.loadGameState();
                if (savedState) {
                    // Мержим с дефолтным состоянием для совместимости
                    this.state = { ...this.state, ...savedState };
                    
                    // Обновляем статистику активности
                    this.updateActivityStats();
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки состояния:', error);
        }
    }

    /**
     * Сохранение состояния
     */
    async saveState() {
        try {
            if (window.gameStorage) {
                await window.gameStorage.saveGameState(this.state);
                this.state.lastSync = new Date().toISOString();
                this.emitChange('sync', this.state.lastSync);
            }
        } catch (error) {
            console.error('Ошибка сохранения состояния:', error);
        }
    }

    /**
     * Обновление баланса (из Week1)
     */
    updateBalance(amount) {
        const oldBalance = this.state.balance;
        this.state.balance = Math.max(0, this.state.balance + amount);
        
        // Обновляем статистику
        if (amount > 0) {
            this.state.stats.totalEarned += amount;
        } else if (amount < 0) {
            this.state.stats.totalSpent += Math.abs(amount);
        }
        
        this.saveState();
        this.emitChange('balance', this.state.balance, oldBalance);
        
        console.log(`💰 Баланс обновлен: ${oldBalance} → ${this.state.balance} (${amount > 0 ? '+' : ''}${amount})`);
    }

    /**
     * Проверка достаточности средств (из Week1)
     */
    canAfford(price) {
        return this.state.balance >= price;
    }

    /**
     * Добавление предмета в инвентарь (из Week1)
     */
    addToInventory(item) {
        const inventoryItem = {
            id: Date.now(),
            ...item,
            obtainedAt: new Date().toISOString()
        };
        
        this.state.inventory.push(inventoryItem);
        
        // Обновляем статистику редких предметов
        if (['epic', 'legendary', 'mythic'].includes(item.rarity)) {
            this.state.stats.rareItemsWon++;
        }
        
        this.saveState();
        this.emitChange('inventory', this.state.inventory);
        
        console.log(`📦 Добавлен предмет в инвентарь:`, inventoryItem);
    }

    /**
     * Удаление предмета из инвентаря (из Week1)
     */
    removeFromInventory(itemId) {
        const itemIndex = this.state.inventory.findIndex(item => item.id === itemId);
        if (itemIndex === -1) return null;
        
        const removedItem = this.state.inventory.splice(itemIndex, 1)[0];
        this.saveState();
        this.emitChange('inventory', this.state.inventory);
        
        console.log(`🗑️ Удален предмет из инвентаря:`, removedItem);
        return removedItem;
    }

    /**
     * Обновление статистики кейсов (из Week1)
     */
    updateCaseStats(casePrice) {
        this.state.stats.casesOpened++;
        this.state.stats.totalSpent += casePrice;
        this.saveState();
        this.emitChange('stats', this.state.stats);
    }

    /**
     * Добавление транзакции (из Week1)
     */
    addTransaction(transaction) {
        const transactionWithId = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            ...transaction
        };
        
        this.state.transactionHistory.unshift(transactionWithId);
        
        // Оставляем только последние 100 транзакций
        if (this.state.transactionHistory.length > 100) {
            this.state.transactionHistory = this.state.transactionHistory.slice(0, 100);
        }
        
        this.saveState();
        this.emitChange('transactions', this.state.transactionHistory);
        
        console.log(`💳 Добавлена транзакция:`, transactionWithId);
    }

    /**
     * Добавление в очередь на вывод (из Week1)
     */
    addToWithdrawalQueue(item) {
        const withdrawalItem = {
            id: Date.now(),
            item: item,
            status: 'pending',
            timestamp: new Date().toISOString()
        };
        
        this.state.withdrawalQueue.unshift(withdrawalItem);
        this.saveState();
        this.emitChange('withdrawal', this.state.withdrawalQueue);
        
        console.log(`📤 Добавлен запрос на вывод:`, withdrawalItem);
    }

    /**
     * Обновление настроек (из Week1)
     */
    updateSettings(newSettings) {
        this.state.settings = { ...this.state.settings, ...newSettings };
        this.saveState();
        this.emitChange('settings', this.state.settings);
        
        console.log(`⚙️ Настройки обновлены:`, newSettings);
    }

    /**
     * Обновление статистики активности
     */
    updateActivityStats() {
        const today = new Date().toDateString();
        const lastActive = this.state.stats.lastActiveDate;
        
        if (!lastActive || new Date(lastActive).toDateString() !== today) {
            this.state.stats.daysActive++;
            this.state.stats.lastActiveDate = new Date().toISOString();
            this.saveState();
        }
    }

    /**
     * Получение демо данных кейсов (из Week1)
     */
    getDemoCases() {
        return [
            {
                id: 1,
                name: "Mystery Box",
                image: "assets/images/cases/mystery-box.jpg",
                price: 100,
                rarity: "common",
                featured: true,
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
            },
            {
                id: 2,
                name: "Luxury Collection",
                image: "assets/images/cases/luxury-case.jpg",
                price: 250,
                rarity: "rare",
                featured: false,
                items: [
                    {
                        name: "Silver Necklace",
                        image: "assets/images/items/silver-necklace.png",
                        rarity: "rare",
                        value: 200,
                        stars: 2000,
                        chance: 50
                    },
                    {
                        name: "Gold Bracelet",
                        image: "assets/images/items/gold-bracelet.png",
                        rarity: "epic",
                        value: 800,
                        stars: 8000,
                        chance: 30
                    },
                    {
                        name: "Platinum Ring",
                        image: "assets/images/items/platinum-ring.png",
                        rarity: "legendary",
                        value: 3000,
                        stars: 30000,
                        chance: 15
                    },
                    {
                        name: "Dragon Pendant",
                        image: "assets/images/items/dragon-pendant.png",
                        rarity: "mythic",
                        value: 15000,
                        stars: 150000,
                        chance: 5
                    }
                ]
            }
        ];
    }

    /**
     * Получение демо данных инвентаря (из Week1)
     */
    getDemoInventoryItems() {
        return [
            {
                id: 1,
                name: "Blue Bow Tie",
                image: "assets/images/items/blue-bow-tie.png",
                rarity: "common",
                value: 25,
                stars: 250,
                obtainedAt: "2024-01-15T10:30:00Z"
            },
            {
                id: 2,
                name: "Golden Watch",
                image: "assets/images/items/golden-watch.png",
                rarity: "rare",
                value: 150,
                stars: 1500,
                obtainedAt: "2024-01-14T15:20:00Z"
            },
            {
                id: 3,
                name: "Diamond Ring",
                image: "assets/images/items/diamond-ring.png",
                rarity: "epic",
                value: 500,
                stars: 5000,
                obtainedAt: "2024-01-13T09:15:00Z"
            }
        ];
    }

    /**
     * Настройка автосохранения
     */
    setupAutoSave() {
        // Автосохранение каждые 30 секунд
        setInterval(() => {
            if (this.state.settings.autoSync) {
                this.saveState();
            }
        }, 30000);
    }

    /**
     * Подписка на изменения
     */
    subscribe(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
        
        // Возвращаем функцию отписки
        return () => {
            this.listeners.get(event)?.delete(callback);
        };
    }

    /**
     * Уведомление о изменениях
     */
    emitChange(event, data, oldData = null) {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(data, oldData);
                } catch (error) {
                    console.error(`Ошибка в обработчике события ${event}:`, error);
                }
            });
        }
    }

    /**
     * Сброс состояния до дефолтного
     */
    async reset() {
        this.state = this.getDefaultState();
        await this.saveState();
        this.emitChange('reset', this.state);
        console.log('🔄 Состояние игры сброшено');
    }

    /**
     * Получение текущего состояния
     */
    getState() {
        return { ...this.state };
    }

    /**
     * Получение баланса
     */
    getBalance() {
        return this.state.balance;
    }

    /**
     * Получение инвентаря
     */
    getInventory() {
        return [...this.state.inventory];
    }

    /**
     * Получение настроек
     */
    getSettings() {
        return { ...this.state.settings };
    }

    /**
     * Получение статистики
     */
    getStats() {
        return { ...this.state.stats };
    }

    /**
     * Проверка демо режима
     */
    isDemoMode() {
        return this.state.demoMode;
    }
}

// Создаем глобальный экземпляр
window.gameState = new GameStateManager();

// Экспорт для использования в модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameStateManager;
}