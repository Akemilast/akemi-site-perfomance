/**
 * JavaScript para a página Meus Tickets
 * Desenvolvido por akemi.gg
 */

class MyTickets {
    constructor() {
        this.socket = null;
        this.currentTickets = [];
        this.currentFilters = {
            status: '',
            category: '',
            search: '',
            page: 1,
            limit: 10
        };
        this.currentTicket = null;
        this.isTyping = false;
        this.typingTimeout = null;
        
        this.init();
    }

    async init() {
        // Verificar autenticação
        await this.checkAuth();
        
        // Inicializar WebSocket
        this.initSocket();
        
        // Carregar dados iniciais
        await this.loadTickets();
        
        // Configurar event listeners
        this.setupEventListeners();
        
        console.log('✅ Página de tickets inicializada');
    }

    async checkAuth() {
        const token = localStorage.getItem('token') || localStorage.getItem('authToken');
        if (!token) {
            // Mostrar botões de login/registro
            document.getElementById('header-auth').style.display = 'flex';
            return;
        }

        try {
            const response = await fetch('/api/auth/verify', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Token inválido');
            }

            const result = await response.json();
            
            if (result.success) {
                // Mostrar informações do usuário
                document.getElementById('user-name').textContent = result.user.username;
                document.getElementById('user-info').style.display = 'flex';
            } else {
                throw new Error('Token inválido');
            }
            
        } catch (error) {
            console.error('Erro na autenticação:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('authToken');
            document.getElementById('header-auth').style.display = 'flex';
        }
    }

    initSocket() {
        const token = localStorage.getItem('token') || localStorage.getItem('authToken');
        if (!token) return;

        this.socket = io({
            auth: { token }
        });

        this.socket.on('connect', () => {
            console.log('🔌 Conectado ao WebSocket');
        });

        this.socket.on('disconnect', () => {
            console.log('🔌 Desconectado do WebSocket');
        });

        this.socket.on('new-message', (data) => {
            this.handleNewMessage(data);
        });

        this.socket.on('ticket-updated', (data) => {
            this.handleTicketUpdate(data);
        });

        this.socket.on('ticket-status-updated', (data) => {
            this.handleTicketStatusUpdate(data);
        });

        this.socket.on('user-typing', (data) => {
            this.handleUserTyping(data);
        });

        this.socket.on('error', (error) => {
            this.showNotification(error.message, 'error');
        });
    }

    setupEventListeners() {
        // Botões de autenticação
        document.getElementById('login-btn').addEventListener('click', () => {
            this.openLoginModal();
        });

        document.getElementById('register-btn').addEventListener('click', () => {
            this.openRegisterModal();
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });

        // Botões de ação
        document.getElementById('new-ticket-btn').addEventListener('click', () => {
            const token = localStorage.getItem('token') || localStorage.getItem('authToken');
            if (!token) {
                this.showNotification('Faça login para criar um ticket', 'warning');
                this.openLoginModal();
                return;
            }
            this.openNewTicketModal();
        });

        // Filtros
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.currentFilters.search = e.target.value;
            this.debounce(() => this.applyFilters(), 300)();
        });

        document.getElementById('status-filter').addEventListener('change', (e) => {
            this.currentFilters.status = e.target.value;
            this.applyFilters();
        });

        document.getElementById('category-filter').addEventListener('change', (e) => {
            this.currentFilters.category = e.target.value;
            this.applyFilters();
        });

        // Modais
        document.getElementById('new-ticket-modal-close').addEventListener('click', () => {
            this.closeNewTicketModal();
        });

        document.getElementById('ticket-modal-close').addEventListener('click', () => {
            this.closeTicketModal();
        });

        document.getElementById('new-ticket-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createNewTicket();
        });

        // Fechar modais ao clicar fora
        document.getElementById('new-ticket-modal').addEventListener('click', (e) => {
            if (e.target.id === 'new-ticket-modal') {
                this.closeNewTicketModal();
            }
        });

        document.getElementById('ticket-modal').addEventListener('click', (e) => {
            if (e.target.id === 'ticket-modal') {
                this.closeTicketModal();
            }
        });
    }

    async loadTickets() {
        const token = localStorage.getItem('token') || localStorage.getItem('authToken');
        if (!token) {
            this.renderEmptyState('Faça login para ver seus tickets');
            return;
        }

        try {
            this.showLoading();

            const response = await fetch('/api/tickets/my-tickets', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao carregar tickets');
            }

            const data = await response.json();
            this.currentTickets = data.data;
            this.applyFilters();
        } catch (error) {
            console.error('Erro ao carregar tickets:', error);
            this.showNotification('Erro ao carregar tickets', 'error');
            
            if (error.message.includes('401') || error.message.includes('403')) {
                this.renderEmptyState('Sessão expirada. Faça login novamente para ver seus tickets.');
            } else if (error.message.includes('404')) {
                this.renderEmptyState('Nenhum ticket encontrado. Crie seu primeiro ticket de suporte!');
            } else {
                this.renderEmptyState('Erro ao carregar tickets. Verifique sua conexão e tente novamente.');
            }
        } finally {
            this.hideLoading();
        }
    }
    
    applyFilters() {
        if (!this.currentTickets) {
            return;
        }
        this.renderTickets(this.currentTickets);
    }

    renderTickets(tickets) {
        const ticketsList = document.getElementById('tickets-list');
        
        // Aplicar filtros locais
        let filteredTickets = [...tickets];
        
        // Filtro de busca
        if (this.currentFilters.search) {
            const searchTerm = this.currentFilters.search.toLowerCase();
            filteredTickets = filteredTickets.filter(ticket => 
                ticket.title.toLowerCase().includes(searchTerm) ||
                ticket.description.toLowerCase().includes(searchTerm) ||
                ticket.categoryText.toLowerCase().includes(searchTerm) ||
                ticket.statusText.toLowerCase().includes(searchTerm)
            );
        }
        
        // Filtro de status
        if (this.currentFilters.status) {
            filteredTickets = filteredTickets.filter(ticket => 
                ticket.status === this.currentFilters.status
            );
        }
        
        // Filtro de categoria
        if (this.currentFilters.category) {
            filteredTickets = filteredTickets.filter(ticket => 
                ticket.category === this.currentFilters.category
            );
        }
        
        if (filteredTickets.length === 0) {
            this.renderEmptyState('Nenhum ticket encontrado com os filtros aplicados');
            return;
        }

        ticketsList.innerHTML = filteredTickets.map(ticket => `
            <div class="ticket-item" data-ticket-id="${ticket.id}">
                <div class="ticket-item__header">
                    <div class="ticket-item__info">
                        <h3 class="ticket-item__title">${ticket.title}</h3>
                        <div class="ticket-item__meta">
                            <div class="ticket-item__meta-item">
                                <i class="fas fa-tag"></i>
                                ${ticket.categoryText}
                            </div>
                            <div class="ticket-item__meta-item">
                                <i class="fas fa-comments"></i>
                                ${ticket.messageCount} mensagens
                            </div>
                            <div class="ticket-item__meta-item">
                                <i class="fas fa-clock"></i>
                                ${this.formatDate(ticket.updatedAt)}
                            </div>
                        </div>
                    </div>
                    <div class="ticket-item__actions">
                        <button class="btn btn--primary btn--sm" onclick="myTickets.openTicket('${ticket.id}')">
                            <i class="fas fa-eye"></i>
                            Ver
                        </button>
                    </div>
                </div>
                <p class="ticket-item__description">${ticket.description}</p>
                <div class="ticket-item__footer">
                    <div class="ticket-item__status ticket-item__status--${ticket.status}">
                        <i class="fas fa-circle"></i>
                        ${ticket.statusText}
                    </div>
                    <div class="ticket-item__priority ticket-item__priority--${ticket.priority}">
                        <i class="fas fa-exclamation-triangle"></i>
                        ${ticket.priorityText}
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderEmptyState(message) {
        const ticketsList = document.getElementById('tickets-list');
        ticketsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>Nenhum ticket encontrado</h3>
                <p>${message}</p>
                ${!(localStorage.getItem('token') || localStorage.getItem('authToken')) ? `
                    <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1rem;">
                        <button class="btn btn--primary" onclick="myTickets.openLoginModal()">
                            <i class="fas fa-sign-in-alt"></i>
                            Entrar
                        </button>
                        <button class="btn btn--secondary" onclick="myTickets.openRegisterModal()">
                            <i class="fas fa-user-plus"></i>
                            Cadastrar
                        </button>
                    </div>
                ` : `
                    <button class="btn btn--primary" onclick="myTickets.openNewTicketModal()">
                        <i class="fas fa-plus"></i>
                        Criar Primeiro Ticket
                    </button>
                `}
            </div>
        `;
    }

    async openTicket(ticketId, skipLoading = false) {
        const token = localStorage.getItem('token') || localStorage.getItem('authToken');
        if (!token) {
            this.showNotification('Faça login para ver o ticket', 'warning');
            this.openLoginModal();
            return;
        }

        try {
            if (!skipLoading) {
                this.showLoading();
            }
            
            const response = await fetch(`/api/tickets/${ticketId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao carregar ticket');
            }

            const data = await response.json();
            this.currentTicket = data.data;
            this.renderTicketDetail(data.data);
            
            // Só abrir o modal se não estiver sendo recarregado
            if (!skipLoading) {
                this.openTicketModal();
            }
            
            // Entrar na sala do ticket
            if (this.socket) {
                this.socket.emit('join-ticket', ticketId);
            }
            
        } catch (error) {
            console.error('Erro ao abrir ticket:', error);
            this.showNotification('Erro ao abrir ticket', 'error');
        } finally {
            if (!skipLoading) {
                this.hideLoading();
            }
        }
    }

    renderTicketDetail(ticket) {
        const ticketDetail = document.getElementById('ticket-detail');
        
        document.getElementById('ticket-modal-title').textContent = `Ticket #${ticket.id}`;
        
        ticketDetail.innerHTML = `
            <div class="ticket-detail__header">
                <div class="ticket-detail__info">
                    <h2 class="ticket-detail__title">${ticket.title}</h2>
                    <div class="ticket-detail__meta">
                        <div class="ticket-detail__sidebar-item">
                            <span class="ticket-detail__sidebar-label">Categoria:</span>
                            <span class="ticket-detail__sidebar-value">${ticket.categoryText}</span>
                        </div>
                        <div class="ticket-detail__sidebar-item">
                            <span class="ticket-detail__sidebar-label">Prioridade:</span>
                            <span class="ticket-detail__sidebar-value">${ticket.priorityText}</span>
                        </div>
                        <div class="ticket-detail__sidebar-item">
                            <span class="ticket-detail__sidebar-label">Status:</span>
                            <span class="ticket-detail__sidebar-value">${ticket.statusText}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="ticket-detail__content">
                <div class="ticket-detail__messages">
                    <div class="ticket-detail__messages-header">
                        <h3>Conversa</h3>
                        <div id="typing-indicator" style="display: none;">
                            <i class="fas fa-circle"></i>
                            <span id="typing-user"></span> está digitando...
                        </div>
                    </div>
                    <div class="ticket-detail__messages-list" id="messages-list">
                        ${this.renderMessages(ticket.messages)}
                    </div>
                    ${ticket.status !== 'fechado' ? `
                        <div class="ticket-detail__message-form">
                            <textarea id="message-input" class="ticket-detail__message-input" 
                                      placeholder="Digite sua mensagem..." rows="3"></textarea>
                            <button class="btn btn--primary" onclick="myTickets.sendMessage()">
                                <i class="fas fa-paper-plane"></i>
                            </button>
                        </div>
                    ` : `
                        <div class="ticket-closed-notice">
                            <i class="fas fa-lock"></i>
                            <p>Este ticket foi fechado. Você não pode mais enviar mensagens.</p>
                        </div>
                    `}
                </div>
                
                <div class="ticket-detail__sidebar">
                    <div class="ticket-detail__sidebar-section">
                        <h3 class="ticket-detail__sidebar-title">
                            <i class="fas fa-info-circle"></i>
                            Informações
                        </h3>
                        <div class="ticket-detail__sidebar-item">
                            <span class="ticket-detail__sidebar-label">ID:</span>
                            <span class="ticket-detail__sidebar-value">${ticket.id}</span>
                        </div>
                        <div class="ticket-detail__sidebar-item">
                            <span class="ticket-detail__sidebar-label">Criado em:</span>
                            <span class="ticket-detail__sidebar-value">${this.formatDate(ticket.createdAt)}</span>
                        </div>
                        <div class="ticket-detail__sidebar-item">
                            <span class="ticket-detail__sidebar-label">Atualizado em:</span>
                            <span class="ticket-detail__sidebar-value">${this.formatDate(ticket.updatedAt)}</span>
                        </div>
                        <div class="ticket-detail__sidebar-item">
                            <span class="ticket-detail__sidebar-label">Mensagens:</span>
                            <span class="ticket-detail__sidebar-value">${ticket.messageCount}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Configurar event listeners para o chat
        const messageInput = document.getElementById('message-input');
        if (messageInput) {
            messageInput.addEventListener('input', () => {
                this.handleTyping();
            });

            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
    }

    renderMessages(messages) {
        return messages.map(message => `
            <div class="message message--${message.userType}">
                <div class="message__header">
                    <span class="message__user">${message.userName}</span>
                    <span class="message__timestamp">${this.formatDate(message.timestamp)}</span>
                </div>
                <div class="message__content">${message.content}</div>
            </div>
        `).join('');
    }

    openTicketModal() {
        document.getElementById('ticket-modal').classList.add('modal--active');
        document.body.style.overflow = 'hidden';
    }

    closeTicketModal() {
        if (this.currentTicket && this.socket) {
            this.socket.emit('leave-ticket', this.currentTicket.id);
        }
        document.getElementById('ticket-modal').classList.remove('modal--active');
        document.body.style.overflow = '';
        this.currentTicket = null;
    }

    openNewTicketModal() {
        document.getElementById('new-ticket-modal').classList.add('modal--active');
        document.body.style.overflow = 'hidden';
    }

    closeNewTicketModal() {
        document.getElementById('new-ticket-modal').classList.remove('modal--active');
        document.body.style.overflow = '';
        document.getElementById('new-ticket-form').reset();
    }

    async createNewTicket() {
        const token = localStorage.getItem('token') || localStorage.getItem('authToken');
        if (!token) {
            this.showNotification('Faça login para criar um ticket', 'warning');
            this.openLoginModal();
            return;
        }

        try {
            const formData = new FormData(document.getElementById('new-ticket-form'));
            const ticketData = {
                title: formData.get('title'),
                description: formData.get('description'),
                category: formData.get('category'),
                priority: formData.get('priority')
            };

            const response = await fetch('/api/tickets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(ticketData)
            });

            if (!response.ok) {
                throw new Error('Erro ao criar ticket');
            }

            this.showNotification('Ticket criado com sucesso!', 'success');
            this.closeNewTicketModal();
            this.loadTickets();
            
        } catch (error) {
            console.error('Erro ao criar ticket:', error);
            
            if (error.message.includes('401') || error.message.includes('403')) {
                this.showNotification('Sessão expirada. Faça login novamente.', 'error');
            } else if (error.message.includes('400')) {
                this.showNotification('Dados inválidos. Verifique os campos e tente novamente.', 'error');
            } else {
                this.showNotification('Erro ao criar ticket. Tente novamente.', 'error');
            }
        }
    }

    async sendMessage() {
        const messageInput = document.getElementById('message-input');
        const content = messageInput.value.trim();
        
        if (!content || !this.currentTicket || !this.socket) return;

        try {
            // Primeiro, adicionar mensagem via API
            const token = localStorage.getItem('token') || localStorage.getItem('authToken');
            const response = await fetch(`/api/tickets/${this.currentTicket.id}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    content: content
                })
            });

            if (!response.ok) {
                throw new Error('Erro ao enviar mensagem');
            }

            // Depois emitir via WebSocket para notificação em tempo real
            if (this.socket) {
                this.socket.emit('new-message', {
                    ticketId: this.currentTicket.id,
                    message: content,
                    user: {
                        id: this.currentTicket.userId,
                        username: this.currentTicket.userName,
                        role: 'customer'
                    }
                });
            }

            messageInput.value = '';
            this.stopTyping();
            
            // Recarregar detalhes do ticket para mostrar a nova mensagem
            await this.openTicket(this.currentTicket.id, true);
            
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
            this.showNotification('Erro ao enviar mensagem', 'error');
        }
    }

    handleTyping() {
        if (!this.isTyping && this.socket && this.currentTicket) {
            this.isTyping = true;
            this.socket.emit('typing', {
                ticketId: this.currentTicket.id,
                userId: this.currentTicket.userId,
                userName: this.currentTicket.userName,
                isTyping: true
            });
        }

        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            this.stopTyping();
        }, 1000);
    }

    stopTyping() {
        if (this.isTyping && this.socket && this.currentTicket) {
            this.isTyping = false;
            this.socket.emit('typing', {
                ticketId: this.currentTicket.id,
                userId: this.currentTicket.userId,
                userName: this.currentTicket.userName,
                isTyping: false
            });
        }
    }

    handleNewMessage(data) {
        if (this.currentTicket && data.ticketId === this.currentTicket.id) {
            const messagesList = document.getElementById('messages-list');
            const messageHTML = this.renderMessages([data.message]);
            messagesList.insertAdjacentHTML('beforeend', messageHTML);
            messagesList.scrollTop = messagesList.scrollHeight;
            
            // Atualizar contador de mensagens
            this.currentTicket.messageCount = this.currentTicket.messages.length + 1;
        }
    }

    handleTicketUpdate(data) {
        // Recarregar tickets para obter dados atualizados
        this.loadTickets();
    }

    handleTicketStatusUpdate(data) {
        if (this.currentTicket && data.ticketId === this.currentTicket.id) {
            this.currentTicket.status = data.status;
            this.currentTicket.statusText = data.ticket.statusText;
        }
        
        // Recarregar tickets para obter dados atualizados
        this.loadTickets();
    }

    handleUserTyping(data) {
        const typingIndicator = document.getElementById('typing-indicator');
        const typingUser = document.getElementById('typing-user');
        
        if (data.isTyping) {
            typingUser.textContent = data.userName;
            typingIndicator.style.display = 'flex';
        } else {
            typingIndicator.style.display = 'none';
        }
    }

    openLoginModal() {
        // Usar o sistema de modais existente
        if (window.openLoginModal) {
            window.openLoginModal();
        } else {
            this.showNotification('Sistema de login não disponível', 'error');
        }
    }

    openRegisterModal() {
        // Usar o sistema de modais existente
        if (window.openRegisterModal) {
            window.openRegisterModal();
        } else {
            this.showNotification('Sistema de registro não disponível', 'error');
        }
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('authToken');
        if (this.socket) {
            this.socket.disconnect();
        }
        window.location.reload();
    }

    showLoading() {
        document.getElementById('loading-overlay').classList.add('loading-overlay--active');
    }

    hideLoading() {
        document.getElementById('loading-overlay').classList.remove('loading-overlay--active');
    }

    showNotification(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastIcon = toast.querySelector('.toast__icon');
        const toastMessage = toast.querySelector('.toast__message');
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        toastIcon.className = `toast__icon ${icons[type] || icons.info}`;
        toastMessage.textContent = message;
        toast.classList.add('toast--active', `toast--${type}`);
        
        setTimeout(() => {
            toast.classList.remove('toast--active', `toast--${type}`);
        }, 5000);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Inicializar página quando carregar
document.addEventListener('DOMContentLoaded', () => {
    window.myTickets = new MyTickets();
});

