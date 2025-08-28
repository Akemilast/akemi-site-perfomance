/**
 * JavaScript para a página de contato
 * Formulários, tickets de suporte e FAQ
 * Desenvolvido por akemi.gg
 */

// ===== VARIÁVEIS GLOBAIS =====
let supportTickets = [];
let currentTicket = null;

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    initializeContact();
});

async function initializeContact() {
    try {
        // Inicializar componentes
        initializeContactForm();
        initializeFAQ();
        initializeTicketModals();
        initializeEventListeners();
        
        // Carregar tickets se usuário estiver logado
        if (isAuthenticated()) {
            await loadSupportTickets();
        }
        
        console.log('📞 Página de contato inicializada com sucesso!');
    } catch (error) {
        console.error('Erro ao inicializar página de contato:', error);
        showToast('Erro ao carregar página de contato', 'error');
    }
}

// ===== FORMULÁRIO DE CONTATO =====
function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;
    
    // Criar validador
    const validator = new FormValidator(contactForm);
    
    // Adicionar regras de validação
    validator.addRule('name', ValidationRules.required('Nome é obrigatório'));
    validator.addRule('email', ValidationRules.required('Email é obrigatório'));
    validator.addRule('email', ValidationRules.email('Email inválido'));
    validator.addRule('subject', ValidationRules.required('Assunto é obrigatório'));
    validator.addRule('message', ValidationRules.required('Mensagem é obrigatória'));
    validator.addRule('message', ValidationRules.minLength(10, 'Mensagem deve ter pelo menos 10 caracteres'));
    validator.addRule('phone', ValidationRules.phone('Telefone inválido'));
    
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!validator.validate()) {
            showToast('Por favor, corrija os erros no formulário', 'error');
            return;
        }
        
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };
        
        try {
            showLoading('Enviando mensagem...');
            
            const response = await API.contact.sendMessage(data);
            
            if (response.success) {
                showToast('Mensagem enviada com sucesso!', 'success');
                contactForm.reset();
                validator.clearErrors();
            } else {
                throw new Error(response.message || 'Erro ao enviar mensagem');
            }
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
            showToast(error.message || 'Erro ao enviar mensagem', 'error');
        } finally {
            hideLoading();
        }
    });
}

// ===== FAQ =====
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq__item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq__question');
        
        question.addEventListener('click', () => {
            // Fechar outros itens
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle item atual
            item.classList.toggle('active');
        });
    });
}

// ===== TICKETS DE SUPORTE =====
async function loadSupportTickets() {
    try {
        const response = await API.contact.getSupportTickets();
        
        if (response.success) {
            supportTickets = response.tickets;
            displaySupportTickets();
        }
    } catch (error) {
        console.error('Erro ao carregar tickets:', error);
    }
}

function displaySupportTickets() {
    const ticketsList = document.getElementById('tickets-list');
    if (!ticketsList) return;
    
    if (supportTickets.length === 0) {
        ticketsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-ticket-alt"></i>
                <h3>Nenhum ticket encontrado</h3>
                <p>Crie seu primeiro ticket de suporte</p>
            </div>
        `;
        return;
    }
    
    ticketsList.innerHTML = '';
    
    supportTickets.forEach(ticket => {
        const ticketCard = createTicketCard(ticket);
        ticketsList.appendChild(ticketCard);
    });
}

function createTicketCard(ticket) {
    const card = document.createElement('div');
    card.className = `ticket__card priority-${ticket.priority}`;
    
    const statusClass = ticket.status.replace('_', '-');
    const priorityClass = ticket.priority;
    
    card.innerHTML = `
        <div class="ticket__header">
            <div>
                <h3 class="ticket__title">${ticket.title}</h3>
                <div class="ticket__meta">
                    <span class="ticket__status ${statusClass}">${getStatusText(ticket.status)}</span>
                    <span>Prioridade: ${getPriorityText(ticket.priority)}</span>
                    <span>Criado em: ${formatDate(ticket.createdAt)}</span>
                </div>
            </div>
        </div>
        <p class="ticket__description">${ticket.description}</p>
        <div class="ticket__actions">
            <button class="btn btn--primary btn--small" onclick="viewTicketDetail(${ticket.id})">
                <i class="fas fa-eye"></i>
                Ver Detalhes
            </button>
            ${ticket.status === 'open' ? `
                <button class="btn btn--outline btn--small" onclick="addTicketMessage(${ticket.id})">
                    <i class="fas fa-reply"></i>
                    Responder
                </button>
            ` : ''}
        </div>
    `;
    
    return card;
}

function getStatusText(status) {
    const statusMap = {
        'open': 'Aberto',
        'in_progress': 'Em Andamento',
        'resolved': 'Resolvido',
        'closed': 'Fechado'
    };
    return statusMap[status] || status;
}

function getPriorityText(priority) {
    const priorityMap = {
        'low': 'Baixa',
        'medium': 'Média',
        'high': 'Alta',
        'urgent': 'Urgente'
    };
    return priorityMap[priority] || priority;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ===== MODAIS DE TICKET =====
function initializeTicketModals() {
    // Modal de criação de ticket
    const createTicketForm = document.getElementById('create-ticket-form');
    if (createTicketForm) {
        createTicketForm.addEventListener('submit', handleCreateTicket);
    }
    
    // Fechar modais
    const modalCloses = document.querySelectorAll('.modal__close');
    modalCloses.forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            const modal = closeBtn.closest('.modal');
            hideModal(modal.id);
        });
    });
}

async function handleCreateTicket(e) {
    e.preventDefault();
    
    if (!isAuthenticated()) {
        showModal('login-modal');
        showToast('Faça login para criar um ticket', 'warning');
        return;
    }
    
    const formData = new FormData(e.target);
    const data = {
        title: formData.get('title'),
        description: formData.get('description'),
        category: formData.get('category'),
        priority: formData.get('priority')
    };
    
    try {
        showLoading('Criando ticket...');
        
        const response = await API.contact.createSupportTicket(data);
        
        if (response.success) {
            showToast('Ticket criado com sucesso!', 'success');
            hideModal('create-ticket-modal');
            e.target.reset();
            
            // Recarregar tickets
            await loadSupportTickets();
        } else {
            throw new Error(response.message || 'Erro ao criar ticket');
        }
    } catch (error) {
        console.error('Erro ao criar ticket:', error);
        showToast(error.message || 'Erro ao criar ticket', 'error');
    } finally {
        hideLoading();
    }
}

async function viewTicketDetail(ticketId) {
    try {
        showLoading('Carregando detalhes...');
        
        const response = await API.contact.getSupportTicket(ticketId);
        
        if (response.success) {
            showTicketDetailModal(response.ticket);
        } else {
            throw new Error(response.message || 'Ticket não encontrado');
        }
    } catch (error) {
        console.error('Erro ao carregar ticket:', error);
        showToast('Erro ao carregar detalhes do ticket', 'error');
    } finally {
        hideLoading();
    }
}

function showTicketDetailModal(ticket) {
    const modal = document.getElementById('ticket-detail-modal');
    const title = document.getElementById('ticket-detail-title');
    const body = document.getElementById('ticket-detail-body');
    
    if (!modal || !title || !body) return;
    
    currentTicket = ticket;
    title.textContent = ticket.title;
    
    body.innerHTML = `
        <div class="ticket-detail">
            <div class="ticket-detail__header">
                <div>
                    <h2 class="ticket-detail__title">${ticket.title}</h2>
                    <div class="ticket-detail__meta">
                        <span>Status: <strong>${getStatusText(ticket.status)}</strong></span>
                        <span>Prioridade: <strong>${getPriorityText(ticket.priority)}</strong></span>
                        <span>Criado em: <strong>${formatDate(ticket.createdAt)}</strong></span>
                        ${ticket.updatedAt !== ticket.createdAt ? `<span>Atualizado em: <strong>${formatDate(ticket.updatedAt)}</strong></span>` : ''}
                    </div>
                </div>
            </div>
            
            <div class="ticket-detail__description">
                <h4>Descrição:</h4>
                <p>${ticket.description}</p>
            </div>
            
            <div class="ticket-detail__messages">
                <h4>Mensagens:</h4>
                ${ticket.messages && ticket.messages.length > 0 ? 
                    ticket.messages.map(message => `
                        <div class="ticket-message">
                            <div class="ticket-message__header">
                                <span class="ticket-message__author">${message.username}</span>
                                <span>${formatDate(message.createdAt)}</span>
                            </div>
                            <div class="ticket-message__content">${message.message}</div>
                        </div>
                    `).join('') : 
                    '<p>Nenhuma mensagem ainda.</p>'
                }
            </div>
            
            ${ticket.status === 'open' ? `
                <div class="ticket-detail__reply">
                    <h4>Responder:</h4>
                    <form id="ticket-reply-form">
                        <textarea name="message" placeholder="Digite sua resposta..." required></textarea>
                        <button type="submit" class="btn btn--primary">
                            <i class="fas fa-reply"></i>
                            Enviar Resposta
                        </button>
                    </form>
                </div>
            ` : ''}
        </div>
    `;
    
    // Adicionar handler para resposta
    const replyForm = document.getElementById('ticket-reply-form');
    if (replyForm) {
        replyForm.addEventListener('submit', handleTicketReply);
    }
    
    showModal('ticket-detail-modal');
}

async function handleTicketReply(e) {
    e.preventDefault();
    
    if (!currentTicket) return;
    
    const formData = new FormData(e.target);
    const message = formData.get('message');
    
    if (!message.trim()) {
        showToast('Digite uma mensagem', 'error');
        return;
    }
    
    try {
        showLoading('Enviando resposta...');
        
        const response = await API.contact.addTicketMessage(currentTicket.id, message);
        
        if (response.success) {
            showToast('Resposta enviada com sucesso!', 'success');
            e.target.reset();
            
            // Recarregar detalhes do ticket
            await viewTicketDetail(currentTicket.id);
        } else {
            throw new Error(response.message || 'Erro ao enviar resposta');
        }
    } catch (error) {
        console.error('Erro ao enviar resposta:', error);
        showToast(error.message || 'Erro ao enviar resposta', 'error');
    } finally {
        hideLoading();
    }
}

// ===== EVENT LISTENERS =====
function initializeEventListeners() {
    // Botões de login/registro
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            showModal('login-modal');
        });
    }
    
    if (registerBtn) {
        registerBtn.addEventListener('click', () => {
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
            e.preventDefault();
            showSupportTickets();
        });
    }
}

// ===== FUNÇÕES DE NAVEGAÇÃO =====
function showSupportTickets() {
    if (!isAuthenticated()) {
        showModal('login-modal');
        showToast('Faça login para acessar os tickets', 'warning');
        return;
    }
    
    const section = document.getElementById('support-tickets-section');
    if (section) {
        section.style.display = 'block';
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

function showCreateTicketModal() {
    if (!isAuthenticated()) {
        showModal('login-modal');
        showToast('Faça login para criar um ticket', 'warning');
        return;
    }
    
    showModal('create-ticket-modal');
}

// ===== FUNÇÕES GLOBAIS =====
window.viewTicketDetail = viewTicketDetail;
window.addTicketMessage = addTicketMessage;
window.showSupportTickets = showSupportTickets;
window.showCreateTicketModal = showCreateTicketModal;

