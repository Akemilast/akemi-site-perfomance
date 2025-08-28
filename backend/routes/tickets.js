/**
 * Rotas da API para sistema de tickets
 * Desenvolvido por akemi.gg
 */

const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { validateTicket, validateTicketMessage } = require('../middleware/validation');
const ticketService = require('../services/TicketService');

// Middleware para verificar se é suporte/admin
const isSupport = (req, res, next) => {
  if (req.user.role !== 'support' && req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Acesso negado. Apenas suporte pode acessar esta funcionalidade.' 
    });
  }
  next();
};

// Criar novo ticket
router.post('/', authenticateToken, validateTicket, async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    const ticketData = {
      userId: req.user.id,
      userName: req.user.username,
      userEmail: req.user.email,
      title,
      description,
      category: category || 'geral',
      priority: priority || 'media'
    };

    const ticket = await ticketService.createTicket(ticketData);

    res.status(201).json({
      success: true,
      message: 'Ticket criado com sucesso',
      data: ticket.toJSON()
    });
  } catch (error) {
    console.error('Erro ao criar ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Buscar tickets do usuário
router.get('/my-tickets', authenticateToken, async (req, res) => {
  try {
    const tickets = ticketService.getTicketsByUser(req.user.id);
    
    res.json({
      success: true,
      data: tickets.map(ticket => ticket.toJSON())
    });
  } catch (error) {
    console.error('Erro ao buscar tickets:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Buscar ticket específico
router.get('/:ticketId', authenticateToken, async (req, res) => {
  try {
    const ticket = ticketService.getTicket(req.params.ticketId);
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket não encontrado'
      });
    }

    // Verificar se o usuário pode acessar este ticket
    if (ticket.userId !== req.user.id && req.user.role !== 'support' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }

    res.json({
      success: true,
      data: ticket.toJSON()
    });
  } catch (error) {
    console.error('Erro ao buscar ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Adicionar mensagem ao ticket
router.post('/:ticketId/messages', authenticateToken, validateTicketMessage, async (req, res) => {
  try {
    const { content, isInternal } = req.body;

    const ticket = ticketService.getTicket(req.params.ticketId);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket não encontrado'
      });
    }

    // Verificar se o usuário pode enviar mensagem
    if (ticket.userId !== req.user.id && req.user.role !== 'support' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado'
      });
    }

    const message = {
      userId: req.user.id,
      userName: req.user.username,
      userType: req.user.role === 'support' || req.user.role === 'admin' ? 'support' : 'customer',
      content,
      isInternal: isInternal || false
    };

    const updatedTicket = await ticketService.addMessage(req.params.ticketId, message);

    res.json({
      success: true,
      message: 'Mensagem enviada com sucesso',
      data: updatedTicket.toJSON()
    });
  } catch (error) {
    console.error('Erro ao enviar mensagem:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// ===== ROTAS PARA SUPORTE =====

// Buscar todos os tickets (suporte)
router.get('/', authenticateToken, isSupport, async (req, res) => {
  try {
    const { status, priority, category, assignedTo, search, page = 1, limit = 20 } = req.query;
    
    const filters = {
      status,
      priority,
      category,
      assignedTo,
      search
    };

    const tickets = ticketService.getAllTickets(filters);
    
    // Paginação
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedTickets = tickets.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedTickets.map(ticket => ticket.toJSON()),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(tickets.length / limit),
        totalItems: tickets.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Erro ao buscar tickets:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Atualizar status do ticket
router.patch('/:ticketId/status', authenticateToken, isSupport, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status é obrigatório'
      });
    }

    const validStatuses = ['aberto', 'em_andamento', 'aguardando_cliente', 'fechado', 'cancelado'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status inválido'
      });
    }

    const ticket = await ticketService.updateTicketStatus(req.params.ticketId, status, req.user.id);

    res.json({
      success: true,
      message: 'Status atualizado com sucesso',
      data: ticket.toJSON()
    });
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Atribuir ticket
router.patch('/:ticketId/assign', authenticateToken, isSupport, async (req, res) => {
  try {
    const { agentId, agentName } = req.body;
    
    if (!agentId || !agentName) {
      return res.status(400).json({
        success: false,
        message: 'ID e nome do agente são obrigatórios'
      });
    }

    const ticket = await ticketService.assignTicket(req.params.ticketId, agentId, agentName);

    res.json({
      success: true,
      message: 'Ticket atribuído com sucesso',
      data: ticket.toJSON()
    });
  } catch (error) {
    console.error('Erro ao atribuir ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Estatísticas dos tickets
router.get('/stats/overview', authenticateToken, isSupport, async (req, res) => {
  try {
    const stats = ticketService.getStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Tickets recentes
router.get('/recent/list', authenticateToken, isSupport, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const tickets = ticketService.getRecentTickets(parseInt(limit));
    
    res.json({
      success: true,
      data: tickets.map(ticket => ticket.toJSON())
    });
  } catch (error) {
    console.error('Erro ao buscar tickets recentes:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Buscar tickets por período
router.get('/period/:startDate/:endDate', authenticateToken, isSupport, async (req, res) => {
  try {
    const { startDate, endDate } = req.params;
    const tickets = ticketService.getTicketsByPeriod(startDate, endDate);
    
    res.json({
      success: true,
      data: tickets.map(ticket => ticket.toJSON())
    });
  } catch (error) {
    console.error('Erro ao buscar tickets por período:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

module.exports = router;
