/**
 * JavaScript para o Dashboard de Suporte
 * Desenvolvido por akemi.gg
 */

class SupportDashboard {
    constructor() {
        this.socket = null;
        this.currentTickets = [];
        this.currentFilters = {
            status: '',
            priority: '',
            category: '',
            search: '',
            page: 1,
            limit: 20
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
        await this.loadStats();
        await this.loadTickets();
        
        // Configurar event listeners
        this.setupEventListeners();
        
        console.log('✅ Dashboard de suporte inicializado');
    }

    async checkAuth() {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = '/';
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

            const user = await response.json();
            if (user.data.role !== 'support' && user.data.role !== 'admin') {
                alert('Acesso negado. Apenas suporte pode acessar esta página.');
                window.location.href = '/';
                return;
            }

            // Mostrar informações do usuário
            document.getElementById('user-name').textContent = user.data.username;
            document.getElementById('user-info').style.display = 'flex';
            
        } catch (error) {
            console.error('Erro na autenticação:', error);
            localStorage.removeItem('token');
            window.location.href = '/';
        }
    }

    initSocket() {
        const token = localStorage.getItem('token');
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
        // Botões de ação
        document.getElementById('refresh-btn').addEventListener('click', () => {
            this.loadTickets();
            this.loadStats();
        });

        document.getElementById('new-ticket-btn').addEventListener('click', () => {
            this.openNewTicketModal();
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });

        // Filtros
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.currentFilters.search = e.target.value;
            this.debounce(() => this.loadTickets(), 500)();
        });

        document.getElementById('status-filter').addEventListener('change', (e) => {
            this.currentFilters.status = e.target.value;
            this.loadTickets();
        });

        document.getElementById('priority-filter').addEventListener('change', (e) => {
            this.currentFilters.priority = e.target.value;
            this.loadTickets();
        });

        document.getElementById('category-filter').addEventListener('change', (e) => {
            this.currentFilters.category = e.target.value;
            this.loadTickets();
        });

        // Modais
        document.getElementById('ticket-modal-close').addEventListener('click', () => {
            this.closeTicketModal();
        });

        document.getElementById('new-ticket-modal-close').addEventListener('click', () => {
            this.closeNewTicketModal();
        });

        document.getElementById('new-ticket-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createNewTicket();
        });

        // Fechar modais ao clicar fora
        document.getElementById('ticket-modal').addEventListener('click', (e) => {
            if (e.target.id === 'ticket-modal') {
                this.closeTicketModal();
            }
        });

        document.getElementById('new-ticket-modal').addEventListener('click', (e) => {
            if (e.target.id === 'new-ticket-modal') {
                this.closeNewTicketModal();
            }
        });
    }

    async loadStats() {
        try {
            const response = await fetch('/api/tickets/stats/overview', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao carregar estatísticas');
            }

            const data = await response.json();
            this.renderStats(data.data);
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
            this.showNotification('Erro ao carregar estatísticas', 'error');
        }
    }

    renderStats(stats) {
        const statsGrid = document.getElementById('stats-grid');
        
        const statsData = [
            {
                title: 'Total de Tickets',
                value: stats.total,
                icon: 'fas fa-ticket-alt',
                color: 'primary',
                change: '+12%'
            },
            {
                title: 'Tickets Abertos',
                value: stats.abertos,
                icon: 'fas fa-folder-open',
                color: 'success',
                change: '+5%'
            },
            {
                title: 'Em Andamento',
                value: stats.emAndamento,
                icon: 'fas fa-clock',
                color: 'warning',
                change: '+8%'
            },
            {
                title: 'Fechados',
                value: stats.fechados,
                icon: 'fas fa-check-circle',
                color: 'error',
                change: '+15%'
            }
        ];

        statsGrid.innerHTML = statsData.map(stat => `
            <div class="stat-card">
                <div class="stat-card__header">
                    <div class="stat-card__title">${stat.title}</div>
                    <div class="stat-card__icon stat-card__icon--${stat.color}">
                        <i class="${stat.icon}"></i>
                    </div>
                </div>
                <div class="stat-card__value">${stat.value}</div>
                <div class="stat-card__change stat-card__change--positive">
                    <i class="fas fa-arrow-up"></i>
                    ${stat.change}
                </div>
            </div>
        `).join('');
    }

    async loadTickets() {
        try {
            this.showLoading();
            
            const params = new URLSearchParams();
            Object.keys(this.currentFilters).forEach(key => {
                if (this.currentFilters[key]) {
                    params.append(key, this.currentFilters[key]);
                }
            });

            const response = await fetch(`/api/tickets?${params}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao carregar tickets');
            }

            const data = await response.json();
            this.currentTickets = data.data;
            this.renderTickets(data.data);
            this.renderPagination(data.pagination);
        } catch (error) {
            console.error('Erro ao carregar tickets:', error);
            this.showNotification('Erro ao carregar tickets', 'error');
        } finally {
            this.hideLoading();
        }
    }

    renderTickets(tickets) {
        const ticketsList = document.getElementById('tickets-list');
        
        if (tickets.length === 0) {
            ticketsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>Nenhum ticket encontrado</h3>
                    <p>Tente ajustar os filtros ou criar um novo ticket.</p>
                </div>
            `;
            return;
        }

        ticketsList.innerHTML = tickets.map(ticket => `
            <div class="ticket-item" data-ticket-id="${ticket.id}">
                <div class="ticket-item__header">
                    <div class="ticket-item__info">
                        <h3 class="ticket-item__title">${ticket.title}</h3>
                        <div class="ticket-item__meta">
                            <div class="ticket-item__meta-item">
                                <i class="fas fa-user"></i>
                                ${ticket.userName}
                            </div>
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
                        <button class="btn btn--primary btn--sm" onclick="supportDashboard.openTicket('${ticket.id}')">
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

    renderPagination(pagination) {
        const paginationContainer = document.getElementById('tickets-pagination');
        
        if (pagination.totalPages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let paginationHTML = '';
        
        // Botão anterior
        paginationHTML += `
            <button class="pagination-btn" ${pagination.currentPage === 1 ? 'disabled' : ''} 
                    onclick="supportDashboard.changePage(${pagination.currentPage - 1})">
                <i class="fas fa-chevron-left"></i>
            </button>
        `;

        // Páginas
        for (let i = 1; i <= pagination.totalPages; i++) {
            if (i === pagination.currentPage || 
                i === 1 || 
                i === pagination.totalPages || 
                (i >= pagination.currentPage - 2 && i <= pagination.currentPage + 2)) {
                
                paginationHTML += `
                    <button class="pagination-btn ${i === pagination.currentPage ? 'pagination-btn--active' : ''}" 
                            onclick="supportDashboard.changePage(${i})">
                        ${i}
                    </button>
                `;
            } else if (i === pagination.currentPage - 3 || i === pagination.currentPage + 3) {
                paginationHTML += `<span class="pagination-info">...</span>`;
            }
        }

        // Botão próximo
        paginationHTML += `
            <button class="pagination-btn" ${pagination.currentPage === pagination.totalPages ? 'disabled' : ''} 
                    onclick="supportDashboard.changePage(${pagination.currentPage + 1})">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;

        // Informações
        paginationHTML += `
            <div class="pagination-info">
                ${pagination.currentPage} de ${pagination.totalPages} páginas
            </div>
        `;

        paginationContainer.innerHTML = paginationHTML;
    }

    changePage(page) {
        this.currentFilters.page = page;
        this.loadTickets();
    }

    async openTicket(ticketId) {
        try {
            this.showLoading();
            
            const response = await fetch(`/api/tickets/${ticketId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao carregar ticket');
            }

            const data = await response.json();
            this.currentTicket = data.data;
            this.renderTicketDetail(data.data);
            this.openTicketModal();
            
            // Entrar na sala do ticket
            this.socket.emit('join-ticket', ticketId);
            
        } catch (error) {
            console.error('Erro ao abrir ticket:', error);
            this.showNotification('Erro ao abrir ticket', 'error');
        } finally {
            this.hideLoading();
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
                            <span class="ticket-detail__sidebar-label">Cliente:</span>
                            <span class="ticket-detail__sidebar-value">${ticket.userName}</span>
                        </div>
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
                <div class="ticket-detail__actions">
                    <select id="status-select" class="filter-select">
                        <option value="aberto" ${ticket.status === 'aberto' ? 'selected' : ''}>Aberto</option>
                        <option value="em_andamento" ${ticket.status === 'em_andamento' ? 'selected' : ''}>Em Andamento</option>
                        <option value="aguardando_cliente" ${ticket.status === 'aguardando_cliente' ? 'selected' : ''}>Aguardando Cliente</option>
                        <option value="fechado" ${ticket.status === 'fechado' ? 'selected' : ''}>Fechado</option>
                    </select>
                    <button class="btn btn--primary btn--sm" onclick="supportDashboard.updateTicketStatus()">
                        <i class="fas fa-save"></i>
                        Atualizar
                    </button>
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
                    <div class="ticket-detail__message-form">
                        <textarea id="message-input" class="ticket-detail__message-input" 
                                  placeholder="Digite sua mensagem..." rows="3"></textarea>
                        <button class="btn btn--primary" onclick="supportDashboard.sendMessage()">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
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
        if (this.currentTicket) {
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
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(ticketData)
            });

            if (!response.ok) {
                throw new Error('Erro ao criar ticket');
            }

            this.showNotification('Ticket criado com sucesso!', 'success');
            this.closeNewTicketModal();
            this.loadTickets();
            this.loadStats();
            
        } catch (error) {
            console.error('Erro ao criar ticket:', error);
            this.showNotification('Erro ao criar ticket', 'error');
        }
    }

    async sendMessage() {
        const messageInput = document.getElementById('message-input');
        const content = messageInput.value.trim();
        
        if (!content || !this.currentTicket) return;

        try {
            this.socket.emit('send-message', {
                ticketId: this.currentTicket.id,
                content: content
            });

            messageInput.value = '';
            this.stopTyping();
            
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
            this.showNotification('Erro ao enviar mensagem', 'error');
        }
    }

    async updateTicketStatus() {
        const statusSelect = document.getElementById('status-select');
        const status = statusSelect.value;
        
        if (!this.currentTicket) return;

        try {
            this.socket.emit('update-ticket-status', {
                ticketId: this.currentTicket.id,
                status: status
            });

            this.showNotification('Status atualizado com sucesso!', 'success');
            
        } catch (error) {
            console.error('Erro ao atualizar status:', error);
            this.showNotification('Erro ao atualizar status', 'error');
        }
    }

    handleTyping() {
        if (!this.isTyping) {
            this.isTyping = true;
            this.socket.emit('typing', {
                ticketId: this.currentTicket.id,
                isTyping: true
            });
        }

        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
            this.stopTyping();
        }, 1000);
    }

    stopTyping() {
        if (this.isTyping) {
            this.isTyping = false;
            this.socket.emit('typing', {
                ticketId: this.currentTicket.id,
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
        }
    }

    handleTicketUpdate(data) {
        // Atualizar lista de tickets se necessário
        this.loadTickets();
    }

    handleTicketStatusUpdate(data) {
        if (this.currentTicket && data.ticketId === this.currentTicket.id) {
            this.currentTicket.status = data.status;
            this.currentTicket.statusText = data.ticket.statusText;
            
            // Atualizar select de status
            const statusSelect = document.getElementById('status-select');
            if (statusSelect) {
                statusSelect.value = data.status;
            }
        }
        
        // Atualizar lista de tickets
        this.loadTickets();
    }

    handleUserTyping(data) {
        const typingIndicator = document.getElementById('typing-indicator');
        const typingUser = document.getElementById('typing-user');
        
        if (data.isTyping) {
            typingUser.textContent = data.username;
            typingIndicator.style.display = 'flex';
        } else {
            typingIndicator.style.display = 'none';
        }
    }

    logout() {
        localStorage.removeItem('token');
        window.location.href = '/';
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

// Inicializar dashboard quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.supportDashboard = new SupportDashboard();
});

