/**
 * Serviço de gerenciamento de tickets
 * Desenvolvido por akemi.gg
 */

const Ticket = require('../models/Ticket');
const fs = require('fs').promises;
const path = require('path');

class TicketService {
  constructor() {
    this.tickets = new Map();
    this.dataFile = path.join(__dirname, '../data/tickets.json');
    this.initializeData();
  }

  async initializeData() {
    try {
      await fs.mkdir(path.dirname(this.dataFile), { recursive: true });
      const data = await fs.readFile(this.dataFile, 'utf8');
      const ticketsData = JSON.parse(data);
      
      ticketsData.forEach(ticketData => {
        const ticket = new Ticket(ticketData);
        this.tickets.set(ticket.id, ticket);
      });
      
      console.log(`✅ ${this.tickets.size} tickets carregados`);
    } catch (error) {
      console.log('📝 Criando arquivo de tickets...');
      // Criar arquivo vazio se não existir
      await this.saveTickets();
    }
  }

  async saveTickets() {
    try {
      const ticketsData = Array.from(this.tickets.values()).map(ticket => ticket.toJSON());
      await fs.writeFile(this.dataFile, JSON.stringify(ticketsData, null, 2));
    } catch (error) {
      console.error('❌ Erro ao salvar tickets:', error);
    }
  }

  // Criar novo ticket
  async createTicket(ticketData) {
    const ticket = new Ticket(ticketData);
    
    // Adicionar mensagem inicial
    ticket.addMessage({
      userId: ticket.userId,
      userName: ticket.userName,
      userType: 'customer',
      content: ticket.description,
      isInternal: false
    });
    
    this.tickets.set(ticket.id, ticket);
    await this.saveTickets();
    return ticket;
  }

  // Buscar ticket por ID
  getTicket(ticketId) {
    return this.tickets.get(ticketId);
  }

  // Buscar tickets por usuário
  getTicketsByUser(userId) {
    return Array.from(this.tickets.values())
      .filter(ticket => ticket.userId === userId)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  // Buscar todos os tickets (para suporte)
  getAllTickets(filters = {}) {
    let tickets = Array.from(this.tickets.values());

    // Aplicar filtros
    if (filters.status) {
      tickets = tickets.filter(ticket => ticket.status === filters.status);
    }
    
    if (filters.priority) {
      tickets = tickets.filter(ticket => ticket.priority === filters.priority);
    }
    
    if (filters.category) {
      tickets = tickets.filter(ticket => ticket.category === filters.category);
    }
    
    if (filters.assignedTo) {
      tickets = tickets.filter(ticket => ticket.assignedTo === filters.assignedTo);
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      tickets = tickets.filter(ticket => 
        ticket.title.toLowerCase().includes(searchTerm) ||
        ticket.description.toLowerCase().includes(searchTerm) ||
        ticket.userName.toLowerCase().includes(searchTerm) ||
        ticket.userEmail.toLowerCase().includes(searchTerm)
      );
    }

    // Ordenar por data de atualização
    return tickets.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  // Adicionar mensagem ao ticket
  async addMessage(ticketId, message) {
    const ticket = this.getTicket(ticketId);
    if (!ticket) {
      throw new Error('Ticket não encontrado');
    }

    ticket.addMessage(message);
    await this.saveTickets();
    return ticket;
  }

  // Atualizar status do ticket
  async updateTicketStatus(ticketId, status, userId = null) {
    const ticket = this.getTicket(ticketId);
    if (!ticket) {
      throw new Error('Ticket não encontrado');
    }

    ticket.updateStatus(status, userId);
    await this.saveTickets();
    return ticket;
  }

  // Atribuir ticket
  async assignTicket(ticketId, agentId, agentName) {
    const ticket = this.getTicket(ticketId);
    if (!ticket) {
      throw new Error('Ticket não encontrado');
    }

    ticket.assignTo(agentId, agentName);
    await this.saveTickets();
    return ticket;
  }

  // Fechar ticket
  async closeTicket(ticketId, userId = null) {
    return this.updateTicketStatus(ticketId, 'fechado', userId);
  }

  // Reabrir ticket
  async reopenTicket(ticketId, userId = null) {
    return this.updateTicketStatus(ticketId, 'aberto', userId);
  }

  // Estatísticas
  getStats() {
    const tickets = Array.from(this.tickets.values());
    
    return {
      total: tickets.length,
      abertos: tickets.filter(t => t.status === 'aberto').length,
      emAndamento: tickets.filter(t => t.status === 'em_andamento').length,
      aguardandoCliente: tickets.filter(t => t.status === 'aguardando_cliente').length,
      fechados: tickets.filter(t => t.status === 'fechado').length,
      porPrioridade: {
        baixa: tickets.filter(t => t.priority === 'baixa').length,
        media: tickets.filter(t => t.priority === 'media').length,
        alta: tickets.filter(t => t.priority === 'alta').length,
        urgente: tickets.filter(t => t.priority === 'urgente').length
      },
      porCategoria: {
        geral: tickets.filter(t => t.category === 'geral').length,
        tecnico: tickets.filter(t => t.category === 'tecnico').length,
        vendas: tickets.filter(t => t.category === 'vendas').length,
        financeiro: tickets.filter(t => t.category === 'financeiro').length,
        reclamacao: tickets.filter(t => t.category === 'reclamacao').length,
        sugestao: tickets.filter(t => t.category === 'sugestao').length
      }
    };
  }

  // Buscar tickets recentes
  getRecentTickets(limit = 10) {
    return Array.from(this.tickets.values())
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, limit);
  }

  // Buscar tickets por período
  getTicketsByPeriod(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return Array.from(this.tickets.values())
      .filter(ticket => {
        const ticketDate = new Date(ticket.createdAt);
        return ticketDate >= start && ticketDate <= end;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
}

module.exports = new TicketService();

