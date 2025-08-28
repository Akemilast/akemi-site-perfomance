/**
 * JavaScript principal do site
 * Funcionalidades gerais e inicialização
 * Desenvolvido por akemi.gg
 */

// ===== VARIÁVEIS GLOBAIS =====
let currentUser = null;
let isLoading = false;

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Verificar autenticação
    checkAuthStatus();
    
    // Inicializar componentes
    initializeNavigation();
    initializeScrollEffects();
    initializeAnimations();
    initializeEventListeners();
    
    // Carregar produtos
    loadProducts();
    
    // Inicializar formulário de contato
    initializeContactForm();
    
    console.log('🚀 Aplicação inicializada com sucesso!');
}

// ===== NAVEGAÇÃO =====
function initializeNavigation() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav__link');
    
    // Toggle do menu mobile
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }
    
    // Fechar menu ao clicar em link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });
    
    // Scroll suave para seções
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
    
    // Atualizar link ativo baseado na seção visível
    window.addEventListener('scroll', updateActiveNavLink);
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__link');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// ===== EFEITOS DE SCROLL =====
function initializeScrollEffects() {
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        // Header com scroll
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Animações de entrada
        animateOnScroll();
    });
}

function animateOnScroll() {
    const elements = document.querySelectorAll('.feature__card, .product__card, .about__card');
    
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
            element.classList.add('fade-in-up');
        }
    });
}

// ===== ANIMAÇÕES =====
function initializeAnimations() {
    // Animar elementos ao carregar
    const heroElements = document.querySelectorAll('.hero__title, .hero__description, .hero__actions');
    heroElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            element.style.transition = 'all 0.6s ease-out';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 200);
    });
    
    // Animar cards flutuantes
    const floatingCards = document.querySelectorAll('.floating-card');
    floatingCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.5}s`;
    });
}

// ===== EVENT LISTENERS =====
function initializeEventListeners() {
    // Botões de ação do hero
    const exploreProductsBtn = document.getElementById('explore-products');
    const learnMoreBtn = document.getElementById('learn-more');
    
    if (exploreProductsBtn) {
        exploreProductsBtn.addEventListener('click', () => {
            document.getElementById('products').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
    
    if (learnMoreBtn) {
        learnMoreBtn.addEventListener('click', () => {
            document.getElementById('about').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
    
    // Botões de login/registro
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showModal('login-modal');
        });
    }
    
    if (registerBtn) {
        registerBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showModal('register-modal');
        });
    }
    
    // Links para mostrar modais
    const showLoginLink = document.getElementById('show-login');
    const showRegisterLink = document.getElementById('show-register');
    
    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            hideModal('register-modal');
            showModal('login-modal');
        });
    }
    
    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', (e) => {
            e.preventDefault();
            hideModal('login-modal');
            showModal('register-modal');
        });
    }
    
    // Fechar modais
    const modalCloses = document.querySelectorAll('.modal__close');
    modalCloses.forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            const modal = closeBtn.closest('.modal');
            hideModal(modal.id);
        });
    });
    
    // Fechar modal ao clicar fora
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal(modal.id);
            }
        });
    });
    
    // Menu do usuário
    const userMenuToggle = document.getElementById('user-menu-toggle');
    if (userMenuToggle) {
        userMenuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const dropdown = document.getElementById('user-dropdown');
            dropdown.classList.toggle('active');
        });
    }
    
    // Fechar dropdown ao clicar fora
    document.addEventListener('click', () => {
        const dropdown = document.getElementById('user-dropdown');
        if (dropdown) {
            dropdown.classList.remove('active');
        }
    });
    
    // Links do menu do usuário
    const logoutLink = document.getElementById('logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
    
    const profileLink = document.getElementById('profile-link');
    if (profileLink) {
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Perfil em desenvolvimento', 'info');
        });
    }
    
    const supportLink = document.getElementById('support-link');
    if (supportLink) {
        supportLink.addEventListener('click', (e) => {
            // Link já aponta para /my-tickets.html, não precisa de preventDefault
        });
    }
}

// ===== FUNÇÕES GLOBAIS PARA MODAIS =====
function openLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.classList.add('modal--active');
        document.body.style.overflow = 'hidden';
    }
}

function openRegisterModal() {
    const modal = document.getElementById('register-modal');
    if (modal) {
        modal.classList.add('modal--active');
        document.body.style.overflow = 'hidden';
    }
}

// Tornar funções globais
window.openLoginModal = openLoginModal;
window.openRegisterModal = openRegisterModal;

// ===== CARREGAMENTO DE PRODUTOS =====
async function loadProducts() {
    try {
        showLoading();
        
        const response = await fetch('/api/products?limit=6');
        const data = await response.json();
        
        if (data.success) {
            displayProducts(data.products);
        } else {
            throw new Error(data.message || 'Erro ao carregar produtos');
        }
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        showToast('Erro ao carregar produtos', 'error');
    } finally {
        hideLoading();
    }
}

function displayProducts(products) {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) return;
    
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product__card fade-in-up';
    
    const badge = product.isPopular ? '<div class="product__badge popular">Popular</div>' : '';
    
    card.innerHTML = `
        <div class="product__image">
            ${badge}
            <i class="fas fa-desktop"></i>
        </div>
        <div class="product__content">
            <h3 class="product__title">${product.name}</h3>
            <p class="product__description">${product.description}</p>
            <div class="product__price">R$ ${product.price.toFixed(2)}</div>
            <div class="product__rating">
                <div class="product__stars">
                    ${generateStars(product.rating)}
                </div>
                <span class="product__rating-text">${product.rating} (${product.downloads} downloads)</span>
            </div>
            <div class="product__actions">
                <button class="btn btn--primary btn--product" onclick="viewProduct(${product.id})">
                    <i class="fas fa-eye"></i>
                    Ver Detalhes
                </button>
                <button class="btn btn--outline btn--product" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                    Comprar
                </button>
            </div>
        </div>
    `;
    
    return card;
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

// ===== FORMULÁRIO DE CONTATO =====
function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };
        
        try {
            showLoading();
            
            const response = await fetch('/api/contact/message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast('Mensagem enviada com sucesso!', 'success');
                contactForm.reset();
            } else {
                throw new Error(result.message || 'Erro ao enviar mensagem');
            }
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
            showToast('Erro ao enviar mensagem', 'error');
        } finally {
            hideLoading();
        }
    });
}

// ===== FUNÇÕES DE PRODUTO =====
function viewProduct(productId) {
    // Redirecionar para página de detalhes do produto
    window.location.href = `/product.html?id=${productId}`;
}

function addToCart(productId) {
    if (!currentUser) {
        showModal('login-modal');
        showToast('Faça login para continuar', 'warning');
        return;
    }
    
    showToast('Produto adicionado ao carrinho!', 'success');
    // Implementar lógica do carrinho
}

// ===== UTILITÁRIOS =====
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function showLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.classList.add('active');
    }
}

function hideLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.classList.remove('active');
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    const toastIcon = toast.querySelector('.toast__icon');
    const toastMessage = toast.querySelector('.toast__message');
    
    // Definir ícone baseado no tipo
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    toastIcon.className = `toast__icon ${icons[type] || icons.info}`;
    toastMessage.textContent = message;
    
    // Mostrar toast
    toast.classList.add('show');
    
    // Auto esconder após 5 segundos
    setTimeout(() => {
        toast.classList.remove('show');
    }, 5000);
    
    // Fechar ao clicar no X
    const closeBtn = toast.querySelector('.toast__close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            toast.classList.remove('show');
        });
    }
}

// ===== FUNÇÕES DE AUTENTICAÇÃO =====
function checkAuthStatus() {
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    if (token) {
        // Verificar se o token ainda é válido
        verifyToken(token);
    } else {
        updateAuthUI(false);
    }
}

async function verifyToken(token) {
    try {
        const response = await fetch('/api/auth/verify', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            updateAuthUI(true);
        } else {
            localStorage.removeItem('authToken');
            localStorage.removeItem('token');
            updateAuthUI(false);
        }
    } catch (error) {
        console.error('Erro ao verificar token:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('token');
        updateAuthUI(false);
    }
}

function updateAuthUI(isAuthenticated) {
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (isAuthenticated) {
        // Usuário logado
        if (loginBtn) loginBtn.style.display = 'none';
        if (registerBtn) registerBtn.style.display = 'none';
        if (userMenu) userMenu.style.display = 'block';
        if (userName && currentUser) {
            userName.textContent = currentUser.username;
        }
    } else {
        // Usuário não logado
        if (loginBtn) loginBtn.style.display = 'block';
        if (registerBtn) registerBtn.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
    }
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('token'); // Compatibilidade com my-tickets.js
    currentUser = null;
    updateAuthUI(false);
    showToast('Logout realizado com sucesso', 'success');
    
    // Fechar modais se estiverem abertos
    const modals = document.querySelectorAll('.modal.active');
    modals.forEach(modal => {
        hideModal(modal.id);
    });
}

// ===== FUNÇÕES GLOBAIS =====
window.viewProduct = viewProduct;
window.addToCart = addToCart;
window.showModal = showModal;
window.hideModal = hideModal;
window.showToast = showToast;
