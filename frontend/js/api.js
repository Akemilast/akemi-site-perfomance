/**
 * Cliente API
 * Funções para comunicação com o backend
 * Desenvolvido por akemi.gg
 */

// ===== CONFIGURAÇÃO DA API =====
const API_BASE_URL = window.location.origin;

// ===== FUNÇÕES DE REQUISIÇÃO =====
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = getAuthToken();
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };
    
    const config = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `Erro HTTP: ${response.status}`);
        }
        
        return data;
    } catch (error) {
        console.error('Erro na requisição API:', error);
        throw error;
    }
}

// ===== API DE AUTENTICAÇÃO =====
const authAPI = {
    async login(email, password) {
        return apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    },
    
    async register(username, email, password) {
        return apiRequest('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
    },
    
    async logout() {
        return apiRequest('/api/auth/logout', {
            method: 'POST'
        });
    },
    
    async verifyToken() {
        return apiRequest('/api/auth/verify');
    },
    
    async getProfile() {
        return apiRequest('/api/auth/profile');
    }
};

// ===== API DE PRODUTOS =====
const productsAPI = {
    async getAll(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = queryString ? `/api/products?${queryString}` : '/api/products';
        return apiRequest(endpoint);
    },
    
    async getById(id) {
        return apiRequest(`/api/products/${id}`);
    },
    
    async getCategories() {
        return apiRequest('/api/products/categories/list');
    },
    
    async getPopular() {
        return apiRequest('/api/products/featured/popular');
    },
    
    async search(query, filters = {}) {
        return this.getAll({ search: query, ...filters });
    }
};

// ===== API DE CONTATO =====
const contactAPI = {
    async sendMessage(messageData) {
        return apiRequest('/api/contact/message', {
            method: 'POST',
            body: JSON.stringify(messageData)
        });
    },
    
    async createSupportTicket(ticketData) {
        return apiRequest('/api/contact/support/ticket', {
            method: 'POST',
            body: JSON.stringify(ticketData)
        });
    },
    
    async getSupportTickets() {
        return apiRequest('/api/contact/support/tickets');
    },
    
    async getSupportTicket(id) {
        return apiRequest(`/api/contact/support/ticket/${id}`);
    },
    
    async addTicketMessage(ticketId, message) {
        return apiRequest(`/api/contact/support/ticket/${ticketId}/message`, {
            method: 'POST',
            body: JSON.stringify({ message })
        });
    },
    
    async getContactInfo() {
        return apiRequest('/api/contact/info');
    }
};

// ===== FUNÇÕES DE UTILIDADE =====
function getAuthToken() {
    return localStorage.getItem('authToken');
}

function setAuthToken(token) {
    localStorage.setItem('authToken', token);
}

function removeAuthToken() {
    localStorage.removeItem('authToken');
}

// ===== INTERCEPTADORES =====
function setupAPIInterceptors() {
    // Interceptar respostas 401 (não autorizado)
    const originalFetch = window.fetch;
    
    window.fetch = async function(...args) {
        const response = await originalFetch(...args);
        
        if (response.status === 401) {
            // Token expirado ou inválido
            removeAuthToken();
            currentUser = null;
            updateAuthUI(false);
            
            // Redirecionar para login se não estiver na página inicial
            if (window.location.pathname !== '/') {
                showToast('Sessão expirada. Faça login novamente.', 'warning');
                setTimeout(() => {
                    window.location.href = '/';
                }, 2000);
            }
        }
        
        return response;
    };
}

// ===== FUNÇÕES DE CACHE =====
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

function getCachedData(key) {
    const cached = cache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return cached.data;
    }
    return null;
}

function setCachedData(key, data) {
    cache.set(key, {
        data,
        timestamp: Date.now()
    });
}

function clearCache() {
    cache.clear();
}

// ===== API COM CACHE =====
const cachedAPI = {
    async getProducts(params = {}) {
        const cacheKey = `products_${JSON.stringify(params)}`;
        const cached = getCachedData(cacheKey);
        
        if (cached) {
            return cached;
        }
        
        const data = await productsAPI.getAll(params);
        setCachedData(cacheKey, data);
        return data;
    },
    
    async getProduct(id) {
        const cacheKey = `product_${id}`;
        const cached = getCachedData(cacheKey);
        
        if (cached) {
            return cached;
        }
        
        const data = await productsAPI.getById(id);
        setCachedData(cacheKey, data);
        return data;
    },
    
    async getCategories() {
        const cacheKey = 'categories';
        const cached = getCachedData(cacheKey);
        
        if (cached) {
            return cached;
        }
        
        const data = await productsAPI.getCategories();
        setCachedData(cacheKey, data);
        return data;
    }
};

// ===== FUNÇÕES DE ERRO =====
function handleAPIError(error, context = '') {
    console.error(`Erro na API ${context}:`, error);
    
    let message = 'Erro interno do servidor';
    
    if (error.message) {
        message = error.message;
    } else if (error.status) {
        switch (error.status) {
            case 400:
                message = 'Dados inválidos';
                break;
            case 401:
                message = 'Não autorizado';
                break;
            case 403:
                message = 'Acesso negado';
                break;
            case 404:
                message = 'Recurso não encontrado';
                break;
            case 500:
                message = 'Erro interno do servidor';
                break;
            default:
                message = 'Erro de conexão';
        }
    }
    
    return message;
}

// ===== FUNÇÕES DE LOADING =====
let loadingCount = 0;

function showAPILoading() {
    loadingCount++;
    if (loadingCount === 1) {
        showLoading();
    }
}

function hideAPILoading() {
    loadingCount--;
    if (loadingCount <= 0) {
        loadingCount = 0;
        hideLoading();
    }
}

// ===== WRAPPER COM LOADING =====
function withLoading(apiFunction) {
    return async function(...args) {
        try {
            showAPILoading();
            return await apiFunction(...args);
        } finally {
            hideAPILoading();
        }
    };
}

// ===== EXPORTAR APIS COM LOADING =====
const API = {
    auth: {
        login: withLoading(authAPI.login),
        register: withLoading(authAPI.register),
        logout: withLoading(authAPI.logout),
        verifyToken: withLoading(authAPI.verifyToken),
        getProfile: withLoading(authAPI.getProfile)
    },
    
    products: {
        getAll: withLoading(cachedAPI.getProducts),
        getById: withLoading(cachedAPI.getProduct),
        getCategories: withLoading(cachedAPI.getCategories),
        getPopular: withLoading(productsAPI.getPopular),
        search: withLoading(productsAPI.search)
    },
    
    contact: {
        sendMessage: withLoading(contactAPI.sendMessage),
        createSupportTicket: withLoading(contactAPI.createSupportTicket),
        getSupportTickets: withLoading(contactAPI.getSupportTickets),
        getSupportTicket: withLoading(contactAPI.getSupportTicket),
        addTicketMessage: withLoading(contactAPI.addTicketMessage),
        getContactInfo: withLoading(contactAPI.getContactInfo)
    },
    
    // Funções de utilidade
    clearCache,
    handleError: handleAPIError
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    setupAPIInterceptors();
});

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.API = API;
window.authAPI = authAPI;
window.productsAPI = productsAPI;
window.contactAPI = contactAPI;
window.cachedAPI = cachedAPI;

