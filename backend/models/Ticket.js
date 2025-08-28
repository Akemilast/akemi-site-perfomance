/**
 * Modelo de dados para tickets de suporte
 * Desenvolvido por akemi.gg
 */

class Ticket {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.userId = data.userId;
    this.userName = data.userName;
    this.userEmail = data.userEmail;
    this.title = data.title;
    this.description = data.description;
    this.category = data.category || 'geral';
    this.priority = data.priority || 'media';
    this.status = data.status || 'aberto';
    this.assignedTo = data.assignedTo || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    this.closedAt = data.closedAt || null;
    this.messages = data.messages || [];
    this.attachments = data.attachments || [];
    this.tags = data.tags || [];
  }

  generateId() {
    return 'TKT-' + Date.now() + '-' + Math.random().toString(36).substring(2, 11);
  }

  addMessage(message) {
    this.messages.push({
      id: this.generateMessageId(),
      userId: message.userId,
      userName: message.userName,
      userType: message.userType || 'customer',
      content: message.content,
      timestamp: new Date().toISOString(),
      isInternal: message.isInternal || false,
      attachments: message.attachments || []
    });
    this.updatedAt = new Date().toISOString();
  }

  generateMessageId() {
    return 'MSG-' + Date.now() + '-' + Math.random().toString(36).substring(2, 11);
  }

  updateStatus(status, userId = null) {
    this.status = status;
    this.updatedAt = new Date().toISOString();
    
    if (status === 'fechado') {
      this.closedAt = new Date().toISOString();
    } else if (status === 'aberto' && this.closedAt) {
      this.closedAt = null;
    }

    // Adicionar mensagem de sistema
    this.addMessage({
      userId: userId || 'system',
      userName: userId ? 'Sistema' : 'Sistema',
      userType: 'system',
      content: `Status do ticket alterado para: ${this.getStatusText()}`,
      isInternal: false
    });
  }

  assignTo(agentId, agentName) {
    this.assignedTo = agentId;
    this.updatedAt = new Date().toISOString();
    
    this.addMessage({
      userId: 'system',
      userName: 'Sistema',
      userType: 'system',
      content: `Ticket atribuído para: ${agentName}`,
      isInternal: false
    });
  }

  getStatusText() {
    const statusMap = {
      'aberto': 'Aberto',
      'em_andamento': 'Em Andamento',
      'aguardando_cliente': 'Aguardando Cliente',
      'fechado': 'Fechado',
      'cancelado': 'Cancelado'
    };
    return statusMap[this.status] || this.status;
  }

  getPriorityText() {
    const priorityMap = {
      'baixa': 'Baixa',
      'media': 'Média',
      'alta': 'Alta',
      'urgente': 'Urgente'
    };
    return priorityMap[this.priority] || this.priority;
  }

  getCategoryText() {
    const categoryMap = {
      'geral': 'Geral',
      'tecnico': 'Suporte Técnico',
      'vendas': 'Vendas',
      'financeiro': 'Financeiro',
      'reclamacao': 'Reclamação',
      'sugestao': 'Sugestão'
    };
    return categoryMap[this.category] || this.category;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      userName: this.userName,
      userEmail: this.userEmail,
      title: this.title,
      description: this.description,
      category: this.category,
      categoryText: this.getCategoryText(),
      priority: this.priority,
      priorityText: this.getPriorityText(),
      status: this.status,
      statusText: this.getStatusText(),
      assignedTo: this.assignedTo,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      closedAt: this.closedAt,
      messages: this.messages,
      attachments: this.attachments,
      tags: this.tags,
      messageCount: this.messages.length,
      lastMessage: this.messages.length > 0 ? this.messages[this.messages.length - 1] : null
    };
  }
}

module.exports = Ticket;

