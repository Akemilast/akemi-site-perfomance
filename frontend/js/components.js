/**
 * Componentes reutilizáveis
 * Modais, notificações, formulários e outros componentes
 * Desenvolvido por akemi.gg
 */

// ===== GERENCIADOR DE MODAIS =====
class ModalManager {
    constructor() {
        this.activeModal = null;
        this.init();
    }
    
    init() {
        // Fechar modais com ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal) {
                this.close(this.activeModal);
            }
        });
        
        // Fechar modais ao clicar fora
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal') && this.activeModal) {
                this.close(this.activeModal);
            }
        });
    }
    
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        // Fechar modal ativo se houver
        if (this.activeModal) {
            this.close(this.activeModal);
        }
        
        modal.classList.add('active');
        this.activeModal = modalId;
        document.body.style.overflow = 'hidden';
        
        // Focar no primeiro input
        const firstInput = modal.querySelector('input, textarea, select');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }
    
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        modal.classList.remove('active');
        this.activeModal = null;
        document.body.style.overflow = '';
        
        // Limpar formulários
        const forms = modal.querySelectorAll('form');
        forms.forEach(form => form.reset());
    }
    
    closeAll() {
        const modals = document.querySelectorAll('.modal.active');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        this.activeModal = null;
        document.body.style.overflow = '';
    }
}

// ===== GERENCIADOR DE NOTIFICAÇÕES =====
class NotificationManager {
    constructor() {
        this.notifications = [];
        this.init();
    }
    
    init() {
        // Criar container de notificações se não existir
        if (!document.getElementById('notification-container')) {
            const container = document.createElement('div');
            container.id = 'notification-container';
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
    }
    
    show(message, type = 'info', duration = 5000) {
        const notification = this.createNotification(message, type);
        this.notifications.push(notification);
        
        // Mostrar notificação
        const container = document.getElementById('notification-container');
        container.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Auto remover
        if (duration > 0) {
            setTimeout(() => {
                this.remove(notification);
            }, duration);
        }
        
        return notification;
    }
    
    createNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        notification.innerHTML = `
            <div class="notification__content">
                <i class="notification__icon ${icons[type] || icons.info}"></i>
                <span class="notification__message">${message}</span>
            </div>
            <button class="notification__close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Fechar ao clicar no X
        const closeBtn = notification.querySelector('.notification__close');
        closeBtn.addEventListener('click', () => {
            this.remove(notification);
        });
        
        return notification;
    }
    
    remove(notification) {
        if (!notification || !notification.parentNode) return;
        
        notification.classList.remove('show');
        notification.classList.add('hide');
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
            
            // Remover da lista
            const index = this.notifications.indexOf(notification);
            if (index > -1) {
                this.notifications.splice(index, 1);
            }
        }, 300);
    }
    
    clear() {
        this.notifications.forEach(notification => {
            this.remove(notification);
        });
    }
}

// ===== GERENCIADOR DE LOADING =====
class LoadingManager {
    constructor() {
        this.loadingCount = 0;
        this.init();
    }
    
    init() {
        // Criar overlay de loading se não existir
        if (!document.getElementById('loading-overlay')) {
            const overlay = document.createElement('div');
            overlay.id = 'loading-overlay';
            overlay.className = 'loading-overlay';
            overlay.innerHTML = `
                <div class="loading__spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Carregando...</p>
                </div>
            `;
            document.body.appendChild(overlay);
        }
    }
    
    show(message = 'Carregando...') {
        this.loadingCount++;
        const overlay = document.getElementById('loading-overlay');
        const messageEl = overlay.querySelector('p');
        
        if (messageEl) {
            messageEl.textContent = message;
        }
        
        overlay.classList.add('active');
    }
    
    hide() {
        this.loadingCount = Math.max(0, this.loadingCount - 1);
        
        if (this.loadingCount === 0) {
            const overlay = document.getElementById('loading-overlay');
            overlay.classList.remove('active');
        }
    }
    
    forceHide() {
        this.loadingCount = 0;
        const overlay = document.getElementById('loading-overlay');
        overlay.classList.remove('active');
    }
}

// ===== VALIDADOR DE FORMULÁRIOS =====
class FormValidator {
    constructor(form) {
        this.form = form;
        this.rules = {};
        this.errors = {};
        this.init();
    }
    
    init() {
        // Adicionar validação em tempo real
        const inputs = this.form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
        });
    }
    
    addRule(fieldName, rule) {
        if (!this.rules[fieldName]) {
            this.rules[fieldName] = [];
        }
        this.rules[fieldName].push(rule);
    }
    
    validateField(field) {
        const fieldName = field.name;
        const value = field.value.trim();
        
        if (!this.rules[fieldName]) return true;
        
        for (const rule of this.rules[fieldName]) {
            const result = rule(value, field);
            if (result !== true) {
                this.setFieldError(field, result);
                return false;
            }
        }
        
        this.clearFieldError(field);
        return true;
    }
    
    validate() {
        let isValid = true;
        const inputs = this.form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    setFieldError(field, message) {
        this.errors[field.name] = message;
        field.classList.add('error');
        
        // Mostrar mensagem de erro
        let errorEl = field.parentNode.querySelector('.field-error');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'field-error';
            field.parentNode.appendChild(errorEl);
        }
        errorEl.textContent = message;
    }
    
    clearFieldError(field) {
        delete this.errors[field.name];
        field.classList.remove('error');
        
        const errorEl = field.parentNode.querySelector('.field-error');
        if (errorEl) {
            errorEl.remove();
        }
    }
    
    getErrors() {
        return this.errors;
    }
    
    clearErrors() {
        this.errors = {};
        const errorElements = this.form.querySelectorAll('.field-error');
        errorElements.forEach(el => el.remove());
        
        const errorFields = this.form.querySelectorAll('.error');
        errorFields.forEach(field => field.classList.remove('error'));
    }
}

// ===== REGRAS DE VALIDAÇÃO PRÉ-DEFINIDAS =====
const ValidationRules = {
    required: (message = 'Este campo é obrigatório') => (value) => {
        return value.length > 0 || message;
    },
    
    email: (message = 'Email inválido') => (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) || message;
    },
    
    minLength: (min, message) => (value) => {
        const msg = message || `Mínimo de ${min} caracteres`;
        return value.length >= min || msg;
    },
    
    maxLength: (max, message) => (value) => {
        const msg = message || `Máximo de ${max} caracteres`;
        return value.length <= max || msg;
    },
    
    password: (message = 'Senha deve ter pelo menos 6 caracteres') => (value) => {
        return value.length >= 6 || message;
    },
    
    confirmPassword: (passwordField, message = 'Senhas não coincidem') => (value, field) => {
        const password = document.getElementById(passwordField).value;
        return value === password || message;
    },
    
    phone: (message = 'Telefone inválido') => (value) => {
        if (!value) return true; // Campo opcional
        const phoneRegex = /^[\d\s\(\)\-\+]+$/;
        return phoneRegex.test(value) || message;
    }
};

// ===== COMPONENTE DE RATING =====
class RatingComponent {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            maxRating: 5,
            currentRating: 0,
            readOnly: false,
            size: 'medium',
            ...options
        };
        
        this.init();
    }
    
    init() {
        this.container.innerHTML = '';
        this.container.className = `rating rating--${this.options.size}`;
        
        for (let i = 1; i <= this.options.maxRating; i++) {
            const star = document.createElement('i');
            star.className = 'fas fa-star rating__star';
            star.dataset.rating = i;
            
            if (i <= this.options.currentRating) {
                star.classList.add('active');
            }
            
            if (!this.options.readOnly) {
                star.addEventListener('click', () => {
                    this.setRating(i);
                });
                
                star.addEventListener('mouseenter', () => {
                    this.highlightStars(i);
                });
            }
            
            this.container.appendChild(star);
        }
        
        if (!this.options.readOnly) {
            this.container.addEventListener('mouseleave', () => {
                this.highlightStars(this.options.currentRating);
            });
        }
    }
    
    setRating(rating) {
        this.options.currentRating = rating;
        this.highlightStars(rating);
        
        // Disparar evento customizado
        const event = new CustomEvent('ratingChange', {
            detail: { rating }
        });
        this.container.dispatchEvent(event);
    }
    
    highlightStars(rating) {
        const stars = this.container.querySelectorAll('.rating__star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }
    
    getRating() {
        return this.options.currentRating;
    }
}

// ===== COMPONENTE DE SEARCH =====
class SearchComponent {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            placeholder: 'Pesquisar...',
            debounceDelay: 300,
            minLength: 2,
            ...options
        };
        
        this.debounceTimer = null;
        this.init();
    }
    
    init() {
        this.container.innerHTML = `
            <div class="search">
                <input type="text" class="search__input" placeholder="${this.options.placeholder}">
                <button class="search__button">
                    <i class="fas fa-search"></i>
                </button>
            </div>
        `;
        
        const input = this.container.querySelector('.search__input');
        const button = this.container.querySelector('.search__button');
        
        input.addEventListener('input', (e) => {
            this.handleInput(e.target.value);
        });
        
        button.addEventListener('click', () => {
            this.performSearch(input.value);
        });
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch(input.value);
            }
        });
    }
    
    handleInput(value) {
        clearTimeout(this.debounceTimer);
        
        this.debounceTimer = setTimeout(() => {
            if (value.length >= this.options.minLength) {
                this.performSearch(value);
            } else if (value.length === 0) {
                this.clearSearch();
            }
        }, this.options.debounceDelay);
    }
    
    performSearch(query) {
        const event = new CustomEvent('search', {
            detail: { query }
        });
        this.container.dispatchEvent(event);
    }
    
    clearSearch() {
        const event = new CustomEvent('searchClear');
        this.container.dispatchEvent(event);
    }
    
    setValue(value) {
        const input = this.container.querySelector('.search__input');
        input.value = value;
    }
    
    getValue() {
        const input = this.container.querySelector('.search__input');
        return input.value;
    }
}

// ===== INICIALIZAÇÃO DOS GERENCIADORES =====
const modalManager = new ModalManager();
const notificationManager = new NotificationManager();
const loadingManager = new LoadingManager();

// ===== FUNÇÕES GLOBAIS =====
function showModal(modalId) {
    modalManager.open(modalId);
}

function hideModal(modalId) {
    modalManager.close(modalId);
}

function showToast(message, type = 'info', duration = 5000) {
    return notificationManager.show(message, type, duration);
}

function showLoading(message = 'Carregando...') {
    loadingManager.show(message);
}

function hideLoading() {
    loadingManager.hide();
}

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.ModalManager = ModalManager;
window.NotificationManager = NotificationManager;
window.LoadingManager = LoadingManager;
window.FormValidator = FormValidator;
window.ValidationRules = ValidationRules;
window.RatingComponent = RatingComponent;
window.SearchComponent = SearchComponent;

window.showModal = showModal;
window.hideModal = hideModal;
window.showToast = showToast;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
