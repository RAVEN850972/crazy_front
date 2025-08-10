/**
 * Utility Functions and Helpers - Updated with Week1 Logic
 * Утилиты и вспомогательные функции с логикой из Week1
 */

// Global Utils namespace
window.Utils = window.Utils || {};

/**
 * URL utilities (из Week1)
 */
window.Utils.URL = {
    /**
     * Навигация с анимацией (из Week1)
     */
    navigateTo(url) {
        // Добавляем анимацию перехода
        document.body.style.opacity = '0.8';
        document.body.style.transition = 'opacity 0.2s ease';
        
        setTimeout(() => {
            window.location.href = url;
        }, 200);
    },

    /**
     * Получение параметра из URL
     */
    getQueryParam(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    },

    /**
     * Установка параметра в URL
     */
    setQueryParam(name, value) {
        const url = new URL(window.location);
        url.searchParams.set(name, value);
        window.history.pushState({}, '', url);
    },

    /**
     * Удаление параметра из URL
     */
    removeQueryParam(name) {
        const url = new URL(window.location);
        url.searchParams.delete(name);
        window.history.pushState({}, '', url);
    },

    /**
     * Получение всех параметров
     */
    getAllParams() {
        const params = {};
        const urlParams = new URLSearchParams(window.location.search);
        for (const [key, value] of urlParams) {
            params[key] = value;
        }
        return params;
    }
};

/**
 * Animation utilities (из Week1)
 */
window.Utils.Animation = {
    /**
     * Анимация счетчика (из Week1)
     */
    animateCounter(element, start, end, duration = 1000) {
        if (!element) return;
        
        const startTime = performance.now();
        const startValue = parseInt(start) || 0;
        const endValue = parseInt(end) || 0;
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing функция (ease-out)
            const easing = progress < 0.5 
                ? 2 * progress * progress 
                : -1 + (4 - 2 * progress) * progress;
            
            const current = Math.floor(startValue + (endValue - startValue) * easing);
            element.textContent = current.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.textContent = endValue.toLocaleString();
            }
        };
        
        requestAnimationFrame(animate);
    },

    /**
     * Плавное появление элемента
     */
    fadeIn(element, duration = 300) {
        if (!element) return;
        
        element.style.opacity = '0';
        element.style.display = 'block';
        
        setTimeout(() => {
            element.style.transition = `opacity ${duration}ms ease`;
            element.style.opacity = '1';
        }, 10);
    },

    /**
     * Анимация появления снизу (из Week1)
     */
    slideUp(element, duration = 300) {
        if (!element) return;
        
        element.style.transform = 'translateY(20px)';
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.style.transition = `all ${duration}ms ease`;
            element.style.transform = 'translateY(0)';
            element.style.opacity = '1';
        }, 10);
    },

    /**
     * Анимация масштабирования
     */
    scaleIn(element, duration = 300) {
        if (!element) return;
        
        element.style.transform = 'scale(0.8)';
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.style.transition = `all ${duration}ms ease`;
            element.style.transform = 'scale(1)';
            element.style.opacity = '1';
        }, 10);
    },

    /**
     * Анимация пульсации
     */
    pulse(element, intensity = 1.05, duration = 300) {
        if (!element) return;
        
        element.style.transition = `transform ${duration}ms ease`;
        element.style.transform = `scale(${intensity})`;
        
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, duration);
    },

    /**
     * Анимация тряски (из Week1)
     */
    shake(element, intensity = 5, duration = 500) {
        if (!element) return;
        
        const originalTransform = element.style.transform;
        let start = null;
        
        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const elapsed = timestamp - start;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const offset = Math.sin(progress * Math.PI * 8) * intensity * (1 - progress);
                element.style.transform = `translateX(${offset}px)`;
                requestAnimationFrame(animate);
            } else {
                element.style.transform = originalTransform;
            }
        };
        
        requestAnimationFrame(animate);
    }
};

/**
 * Random utilities (из Week1)
 */
window.Utils.Random = {
    /**
     * Случайное число в диапазоне
     */
    between(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * Случайный элемент из массива
     */
    fromArray(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    /**
     * Случайная строка
     */
    string(length = 8) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },

    /**
     * Выбор предмета по редкости (из Week1)
     */
    getItemByRarity(items) {
        const rand = Math.random() * 100;
        let rarity;
        
        // Шансы как в Week1
        if (rand < 60) rarity = 'common';
        else if (rand < 85) rarity = 'rare';
        else if (rand < 95) rarity = 'epic';
        else if (rand < 99) rarity = 'legendary';
        else rarity = 'mythic';
        
        const rarityItems = items.filter(item => item.rarity === rarity);
        return rarityItems.length > 0 
            ? this.fromArray(rarityItems) 
            : this.fromArray(items);
    },

    /**
     * Взвешенный случайный выбор
     */
    weighted(items, weightProperty = 'chance') {
        const totalWeight = items.reduce((sum, item) => sum + (item[weightProperty] || 0), 0);
        let random = Math.random() * totalWeight;
        
        for (const item of items) {
            random -= (item[weightProperty] || 0);
            if (random <= 0) {
                return item;
            }
        }
        
        return items[items.length - 1];
    }
};

/**
 * Format utilities (из Week1)
 */
window.Utils.Format = {
    /**
     * Форматирование чисел
     */
    number(num) {
        if (num === null || num === undefined) return '0';
        return num.toLocaleString();
    },

    /**
     * Форматирование валюты
     */
    currency(amount, currency = 'Stars') {
        return `${this.number(amount)} ${currency}`;
    },

    /**
     * Форматирование времени (относительное)
     */
    timeAgo(date) {
        const now = new Date();
        const diffMs = now - new Date(date);
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffSecs < 60) return 'только что';
        if (diffMins < 60) return `${diffMins} мин назад`;
        if (diffHours < 24) return `${diffHours} ч назад`;
        if (diffDays < 7) return `${diffDays} дн назад`;
        
        return new Date(date).toLocaleDateString();
    },

    /**
     * Форматирование размера файла
     */
    fileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    /**
     * Форматирование процентов
     */
    percent(value, total) {
        if (total === 0) return '0%';
        return `${Math.round((value / total) * 100)}%`;
    }
};

/**
 * Validation utilities
 */
window.Utils.Validate = {
    /**
     * Проверка email
     */
    email(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    /**
     * Проверка номера телефона
     */
    phone(phone) {
        const re = /^[\+]?[1-9][\d]{0,15}$/;
        return re.test(phone.replace(/\s/g, ''));
    },

    /**
     * Проверка силы пароля
     */
    password(password) {
        return {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };
    },

    /**
     * Проверка не пустой строки
     */
    required(value) {
        return value !== null && value !== undefined && String(value).trim() !== '';
    }
};

/**
 * DOM utilities
 */
window.Utils.DOM = {
    /**
     * Создание элемента с атрибутами
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'style' && typeof value === 'object') {
                Object.assign(element.style, value);
            } else {
                element.setAttribute(key, value);
            }
        });
        
        if (content) {
            element.innerHTML = content;
        }
        
        return element;
    },

    /**
     * Ожидание появления элемента в DOM
     */
    waitForElement(selector, timeout = 5000) {
        return new Promise((resolve, reject) => {
            const element = document.querySelector(selector);
            if (element) {
                resolve(element);
                return;
            }

            const observer = new MutationObserver(() => {
                const element = document.querySelector(selector);
                if (element) {
                    observer.disconnect();
                    resolve(element);
                }
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });

            setTimeout(() => {
                observer.disconnect();
                reject(new Error(`Element ${selector} not found within ${timeout}ms`));
            }, timeout);
        });
    },

    /**
     * Плавная прокрутка к элементу
     */
    scrollToElement(element, options = {}) {
        const {
            behavior = 'smooth',
            block = 'center',
            inline = 'nearest'
        } = options;

        if (typeof element === 'string') {
            element = document.querySelector(element);
        }

        if (element) {
            element.scrollIntoView({ behavior, block, inline });
        }
    },

    /**
     * Проверка видимости элемента
     */
    isElementVisible(element) {
        if (typeof element === 'string') {
            element = document.querySelector(element);
        }

        if (!element) return false;

        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    },

    /**
     * Копирование текста в буфер обмена
     */
    async copyToClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (error) {
                console.warn('Clipboard API failed, using fallback', error);
            }
        }

        // Fallback для старых браузеров
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            return successful;
        } catch (error) {
            document.body.removeChild(textArea);
            return false;
        }
    }
};

/**
 * Audio utilities (из Week1)
 */
window.Utils.Audio = {
    /**
     * Воспроизведение звука (из Week1)
     */
    playSound(type) {
        if (!window.gameState?.getSettings().sound) return;
        
        try {
            const audio = new Audio();
            
            switch (type) {
                case 'toggle':
                    // Простой тон для переключателей
                    audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmsoBS6Kz/LFeSEFWQS';
                    break;
                case 'win':
                    audio.src = 'assets/sounds/win.mp3';
                    break;
                case 'open':
                    audio.src = 'assets/sounds/open.mp3';
                    break;
                case 'click':
                    audio.src = 'assets/sounds/click.mp3';
                    break;
                case 'error':
                    audio.src = 'assets/sounds/error.mp3';
                    break;
                case 'success':
                    audio.src = 'assets/sounds/success.mp3';
                    break;
            }
            
            audio.volume = 0.3;
            audio.play().catch(() => {}); // Игнорируем ошибки автовоспроизведения
            
        } catch (error) {
            console.warn('Ошибка воспроизведения звука:', error);
        }
    },

    /**
     * Создание тона определенной частоты
     */
    createTone(frequency, duration = 200) {
        if (!window.gameState?.getSettings().sound) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration / 1000);
            
        } catch (error) {
            console.warn('Ошибка создания тона:', error);
        }
    }
};

/**
 * Storage utilities
 */
window.Utils.Storage = {
    /**
     * Безопасное сохранение в localStorage
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Ошибка сохранения в localStorage:', error);
            return false;
        }
    },

    /**
     * Безопасное чтение из localStorage
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Ошибка чтения из localStorage:', error);
            return defaultValue;
        }
    },

    /**
     * Удаление из localStorage
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Ошибка удаления из localStorage:', error);
            return false;
        }
    },

    /**
     * Очистка localStorage
     */
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Ошибка очистки localStorage:', error);
            return false;
        }
    }
};

/**
 * Debounce и throttle utilities
 */
window.Utils.Performance = {
    /**
     * Debounce функция
     */
    debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    },

    /**
     * Throttle функция
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};

/**
 * Navigation utilities (из Week1)
 */
window.Utils.Navigation = {
    /**
     * Обработка навигации (из Week1)
     */
    handleNavigation(page) {
        // Обновляем активный пункт навигации
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const targetNav = document.querySelector(`[href="${page}"]`);
        if (targetNav) {
            targetNav.classList.add('active');
        }
        
        // Сохраняем текущую страницу
        if (window.gameState) {
            window.gameState.state.currentPage = page;
            window.gameState.saveState();
        }
        
        console.log('Navigating to:', page);
        
        // Воспроизводим звук навигации
        window.Utils.Audio.playSound('click');
    },

    /**
     * Открытие кейса с анимацией (из Week1)
     */
    openCase(caseId) {
        const caseElement = event.target.closest('.case-card');
        if (caseElement) {
            // Добавляем визуальную обратную связь
            caseElement.style.transform = 'scale(0.95)';
            caseElement.style.transition = 'transform 0.15s ease';
            
            setTimeout(() => {
                caseElement.style.transform = '';
            }, 150);
        }
        
        // Воспроизводим звук
        window.Utils.Audio.playSound('click');
        
        // Навигация
        setTimeout(() => {
            window.Utils.URL.navigateTo(`case-detail.html?id=${caseId}`);
        }, 150);
    },

    /**
     * Возврат назад
     */
    goBack() {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.Utils.URL.navigateTo('index.html');
        }
    }
};

/**
 * Global helper functions (из Week1)
 */

/**
 * Показать уведомление (совместимость с Week1)
 */
window.showNotification = function(message, type = 'info') {
    if (window.notifications) {
        window.notifications[type](message);
    } else {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
};

/**
 * Обновление баланса (совместимость с Week1)
 */
window.updateBalance = function() {
    const balance = window.gameState?.getBalance() || 0;
    
    // Обновляем все элементы с балансом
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

/**
 * Вибрация (совместимость с Week1)
 */
window.vibrate = function(pattern) {
    if (window.gameState?.getSettings().vibration && navigator.vibrate) {
        navigator.vibrate(pattern);
    }
};

/**
 * Сохранение состояния игры (совместимость с Week1)
 */
window.saveGameState = function() {
    if (window.gameState) {
        window.gameState.saveState();
    }
};

// Инициализация при загрузке DOM
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔧 Utils helpers initialized');
    
    // Добавляем глобальные обработчики событий
    document.addEventListener('click', function(e) {
        // Обработка кликов по навигации
        if (e.target.closest('.nav-item')) {
            const href = e.target.closest('.nav-item').getAttribute('href');
            if (href && href !== '#') {
                e.preventDefault();
                window.Utils.Navigation.handleNavigation(href);
                setTimeout(() => {
                    window.Utils.URL.navigateTo(href);
                }, 100);
            }
        }
        
        // Обработка кликов по кейсам
        if (e.target.closest('.case-card')) {
            const caseCard = e.target.closest('.case-card');
            const caseId = caseCard.dataset.caseId || caseCard.onclick?.toString().match(/\d+/)?.[0];
            if (caseId && !e.defaultPrevented) {
                e.preventDefault();
                window.Utils.Navigation.openCase(caseId);
            }
        }
    });
});

// Экспорт для использования в модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.Utils;
}