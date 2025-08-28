/**
 * JavaScript para a página de catálogo
 * Funcionalidades de busca, filtros e exibição de produtos
 * Desenvolvido por akemi.gg
 */

// ===== VARIÁVEIS GLOBAIS =====
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let productsPerPage = 12;
let currentView = 'grid';
let currentFilters = {
    search: '',
    category: '',
    sort: ''
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    initializeCatalog();
});

async function initializeCatalog() {
    try {
        // Inicializar componentes
        initializeSearch();
        initializeFilters();
        initializeViewToggle();
        initializePagination();
        
        // Carregar dados
        await loadCategories();
        await loadProducts();
        
        console.log('📦 Catálogo inicializado com sucesso!');
    } catch (error) {
        console.error('Erro ao inicializar catálogo:', error);
        showToast('Erro ao carregar catálogo', 'error');
    }
}

// ===== CARREGAMENTO DE DADOS =====
async function loadProducts() {
    try {
        showProductsLoading();
        
        const response = await API.products.getAll();
        
        if (response.success) {
            allProducts = response.products;
            filteredProducts = [...allProducts];
            
            displayProducts();
            updatePagination();
        } else {
            throw new Error(response.message || 'Erro ao carregar produtos');
        }
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        showProductsError();
        showToast('Erro ao carregar produtos', 'error');
    } finally {
        hideProductsLoading();
    }
}

async function loadCategories() {
    try {
        const response = await API.products.getCategories();
        
        if (response.success) {
            populateCategoryFilter(response.categories);
        }
    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
    }
}

// ===== INICIALIZAÇÃO DE COMPONENTES =====
function initializeSearch() {
    const searchContainer = document.getElementById('search-container');
    if (!searchContainer) return;
    
    const searchComponent = new SearchComponent(searchContainer, {
        placeholder: 'Pesquisar produtos...',
        debounceDelay: 300,
        minLength: 2
    });
    
    searchContainer.addEventListener('search', (e) => {
        currentFilters.search = e.detail.query;
        applyFilters();
    });
    
    searchContainer.addEventListener('searchClear', () => {
        currentFilters.search = '';
        applyFilters();
    });
}

function initializeFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const sortFilter = document.getElementById('sort-filter');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            currentFilters.category = e.target.value;
            applyFilters();
        });
    }
    
    if (sortFilter) {
        sortFilter.addEventListener('change', (e) => {
            currentFilters.sort = e.target.value;
            applyFilters();
        });
    }
}

function initializeViewToggle() {
    const viewToggleBtns = document.querySelectorAll('.view-toggle__btn');
    
    viewToggleBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const view = e.currentTarget.dataset.view;
            setView(view);
        });
    });
}

function initializePagination() {
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                displayProducts();
                updatePagination();
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                displayProducts();
                updatePagination();
            }
        });
    }
}

// ===== FILTROS E BUSCA =====
function applyFilters() {
    filteredProducts = [...allProducts];
    
    // Aplicar filtro de busca
    if (currentFilters.search) {
        const searchTerm = currentFilters.search.toLowerCase();
        filteredProducts = filteredProducts.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Aplicar filtro de categoria
    if (currentFilters.category) {
        filteredProducts = filteredProducts.filter(product => 
            product.category.toLowerCase() === currentFilters.category.toLowerCase()
        );
    }
    
    // Aplicar ordenação
    if (currentFilters.sort) {
        sortProducts(currentFilters.sort);
    }
    
    // Resetar página
    currentPage = 1;
    
    // Atualizar exibição
    displayProducts();
    updatePagination();
    updateFiltersUI();
}

function sortProducts(sortBy) {
    switch (sortBy) {
        case 'name':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'price_asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price_desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filteredProducts.sort((a, b) => b.rating - a.rating);
            break;
        case 'popular':
            filteredProducts.sort((a, b) => b.downloads - a.downloads);
            break;
        default:
            // Manter ordem original
            break;
    }
}

function clearFilters() {
    currentFilters = {
        search: '',
        category: '',
        sort: ''
    };
    
    // Limpar campos
    const searchInput = document.querySelector('.search__input');
    const categoryFilter = document.getElementById('category-filter');
    const sortFilter = document.getElementById('sort-filter');
    
    if (searchInput) searchInput.value = '';
    if (categoryFilter) categoryFilter.value = '';
    if (sortFilter) sortFilter.value = '';
    
    applyFilters();
}

// ===== EXIBIÇÃO DE PRODUTOS =====
function displayProducts() {
    const productsGrid = document.getElementById('products-grid');
    const productsEmpty = document.getElementById('products-empty');
    
    if (!productsGrid) return;
    
    // Calcular produtos para a página atual
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    const pageProducts = filteredProducts.slice(startIndex, endIndex);
    
    if (pageProducts.length === 0) {
        productsGrid.style.display = 'none';
        productsEmpty.style.display = 'flex';
        return;
    }
    
    productsGrid.style.display = 'grid';
    productsEmpty.style.display = 'none';
    
    // Limpar grid
    productsGrid.innerHTML = '';
    
    // Adicionar classe de visualização
    productsGrid.className = `products-grid ${currentView}-view`;
    
    // Criar cards dos produtos
    pageProducts.forEach((product, index) => {
        const productCard = createProductCard(product);
        productCard.style.animationDelay = `${index * 0.1}s`;
        productsGrid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product__card';
    
    const badge = getProductBadge(product);
    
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
                <button class="btn btn--primary btn--product" onclick="viewProductDetail(${product.id})">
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

function getProductBadge(product) {
    if (product.isPopular) {
        return '<div class="product__badge popular">Popular</div>';
    }
    
    // Lógica para outros tipos de badge
    const daysSinceCreated = Math.floor((new Date() - new Date(product.createdAt || Date.now())) / (1000 * 60 * 60 * 24));
    if (daysSinceCreated < 30) {
        return '<div class="product__badge new">Novo</div>';
    }
    
    return '';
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

// ===== PAGINAÇÃO =====
function updatePagination() {
    const pagination = document.getElementById('pagination');
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    const pagesContainer = document.getElementById('pagination-pages');
    
    if (!pagination) return;
    
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    
    if (totalPages <= 1) {
        pagination.style.display = 'none';
        return;
    }
    
    pagination.style.display = 'flex';
    
    // Atualizar botões anterior/próximo
    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages;
    }
    
    // Gerar páginas
    if (pagesContainer) {
        pagesContainer.innerHTML = '';
        
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `pagination__page ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.addEventListener('click', () => {
                currentPage = i;
                displayProducts();
                updatePagination();
            });
            pagesContainer.appendChild(pageBtn);
        }
    }
}

// ===== VISUALIZAÇÃO =====
function setView(view) {
    currentView = view;
    
    // Atualizar botões
    const viewToggleBtns = document.querySelectorAll('.view-toggle__btn');
    viewToggleBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });
    
    // Atualizar grid
    const productsGrid = document.getElementById('products-grid');
    if (productsGrid) {
        productsGrid.className = `products-grid ${view}-view`;
    }
}

// ===== MODAL DE DETALHES =====
async function viewProductDetail(productId) {
    try {
        showLoading('Carregando detalhes...');
        
        const response = await API.products.getById(productId);
        
        if (response.success) {
            showProductModal(response.product);
        } else {
            throw new Error(response.message || 'Produto não encontrado');
        }
    } catch (error) {
        console.error('Erro ao carregar produto:', error);
        showToast('Erro ao carregar detalhes do produto', 'error');
    } finally {
        hideLoading();
    }
}

function showProductModal(product) {
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('modal-product-title');
    const body = document.getElementById('modal-product-body');
    
    if (!modal || !title || !body) return;
    
    title.textContent = product.name;
    
    body.innerHTML = `
        <div class="product-detail">
            <div class="product-detail__image">
                <i class="fas fa-desktop"></i>
            </div>
            <div class="product-detail__content">
                <h2>${product.name}</h2>
                <div class="product-detail__price">R$ ${product.price.toFixed(2)}</div>
                <div class="product-detail__rating">
                    <div class="product__stars">
                        ${generateStars(product.rating)}
                    </div>
                    <span>${product.rating} (${product.downloads} downloads)</span>
                </div>
                <p>${product.description}</p>
                <div class="product-detail__features">
                    <h4>Recursos:</h4>
                    <ul>
                        ${product.features.map(feature => `<li><i class="fas fa-check"></i> ${feature}</li>`).join('')}
                    </ul>
                </div>
                <div class="product-detail__actions">
                    <button class="btn btn--primary" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i>
                        Comprar Agora
                    </button>
                    <button class="btn btn--outline" onclick="hideModal('product-modal')">
                        <i class="fas fa-times"></i>
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    `;
    
    showModal('product-modal');
}

// ===== FUNÇÕES DE CARRINHO =====
function addToCart(productId) {
    if (!isAuthenticated()) {
        showModal('login-modal');
        showToast('Faça login para continuar', 'warning');
        return;
    }
    
    const product = allProducts.find(p => p.id === productId);
    if (product) {
        showToast(`${product.name} adicionado ao carrinho!`, 'success');
        // Implementar lógica do carrinho
    }
}

// ===== FUNÇÕES DE UI =====
function showProductsLoading() {
    const loading = document.getElementById('products-loading');
    const grid = document.getElementById('products-grid');
    
    if (loading) loading.style.display = 'flex';
    if (grid) grid.style.display = 'none';
}

function hideProductsLoading() {
    const loading = document.getElementById('products-loading');
    
    if (loading) loading.style.display = 'none';
}

function showProductsError() {
    const empty = document.getElementById('products-empty');
    const grid = document.getElementById('products-grid');
    
    if (empty) {
        empty.style.display = 'flex';
        empty.querySelector('h3').textContent = 'Erro ao carregar produtos';
        empty.querySelector('p').textContent = 'Tente recarregar a página';
    }
    if (grid) grid.style.display = 'none';
}

function populateCategoryFilter(categories) {
    const categoryFilter = document.getElementById('category-filter');
    if (!categoryFilter) return;
    
    // Limpar opções existentes (exceto a primeira)
    categoryFilter.innerHTML = '<option value="">Todas as categorias</option>';
    
    // Adicionar categorias
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

function updateFiltersUI() {
    // Atualizar indicadores visuais dos filtros ativos
    const categoryFilter = document.getElementById('category-filter');
    const sortFilter = document.getElementById('sort-filter');
    
    if (categoryFilter) {
        categoryFilter.classList.toggle('active', !!currentFilters.category);
    }
    
    if (sortFilter) {
        sortFilter.classList.toggle('active', !!currentFilters.sort);
    }
}

// ===== FUNÇÕES GLOBAIS =====
window.viewProductDetail = viewProductDetail;
window.addToCart = addToCart;
window.clearFilters = clearFilters;

