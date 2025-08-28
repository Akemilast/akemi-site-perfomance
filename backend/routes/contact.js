/**
 * Rotas de contato e suporte
 * Formulários de contato e sistema de tickets
 */

const express = require('express');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { validateContact, validateTicket, validateTicketMessage } = require('../middleware/validation');

const router = express.Router();

// Simulação de banco de dados para mensagens de contato
let contactMessages = [];
let supportTickets = [];

// Enviar mensagem de contato
router.post('/message', validateContact, (req, res) => {
    try {
        const { name, email, subject, message, phone } = req.body;

        // Criar nova mensagem
        const newMessage = {
            id: contactMessages.length + 1,
            name,
            email,
            phone: phone || null,
            subject,
            message,
            status: 'pending', // pending, read, replied
            createdAt: new Date(),
            isRead: false
        };

        contactMessages.push(newMessage);

        // Simular envio de email (em produção, integrar com serviço de email)
        console.log('Nova mensagem de contato recebida:', {
            id: newMessage.id,
            name,
            email,
            subject
        });

        res.status(201).json({
            success: true,
            message: 'Mensagem enviada com sucesso! Entraremos em contato em breve.',
            messageId: newMessage.id
        });

    } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Criar ticket de suporte (requer autenticação)
router.post('/support/ticket', authenticateToken, validateTicket, (req, res) => {
    try {
        const { title, description, priority, category } = req.body;

        // Criar novo ticket
        const newTicket = {
            id: supportTickets.length + 1,
            userId: req.user.id,
            username: req.user.username,
            email: req.user.email,
            title,
            description,
            priority: priority || 'medium', // low, medium, high, urgent
            category: category || 'general', // general, technical, billing, feature
            status: 'open', // open, in_progress, resolved, closed
            createdAt: new Date(),
            updatedAt: new Date(),
            messages: []
        };

        supportTickets.push(newTicket);

        res.status(201).json({
            success: true,
            message: 'Ticket de suporte criado com sucesso',
            ticket: {
                id: newTicket.id,
                title: newTicket.title,
                status: newTicket.status,
                priority: newTicket.priority,
                createdAt: newTicket.createdAt
            }
        });

    } catch (error) {
        console.error('Erro ao criar ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Obter tickets do usuário (requer autenticação)
router.get('/support/tickets', authenticateToken, (req, res) => {
    try {
        const userTickets = supportTickets.filter(t => t.userId === req.user.id);
        
        res.json({
            success: true,
            tickets: userTickets
        });

    } catch (error) {
        console.error('Erro ao buscar tickets:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Obter ticket específico (requer autenticação)
router.get('/support/ticket/:id', authenticateToken, (req, res) => {
    try {
        const ticketId = parseInt(req.params.id);
        const ticket = supportTickets.find(t => t.id === ticketId && t.userId === req.user.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket não encontrado'
            });
        }

        res.json({
            success: true,
            ticket
        });

    } catch (error) {
        console.error('Erro ao buscar ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Adicionar mensagem ao ticket (requer autenticação)
router.post('/support/ticket/:id/message', authenticateToken, validateTicketMessage, (req, res) => {
    try {
        const ticketId = parseInt(req.params.id);
        const { message } = req.body;

        const ticket = supportTickets.find(t => t.id === ticketId && t.userId === req.user.id);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket não encontrado'
            });
        }

        // Adicionar mensagem ao ticket
        const newMessage = {
            id: ticket.messages.length + 1,
            userId: req.user.id,
            username: req.user.username,
            message,
            isFromSupport: false,
            createdAt: new Date()
        };

        ticket.messages.push(newMessage);
        ticket.updatedAt = new Date();

        res.json({
            success: true,
            message: 'Mensagem adicionada ao ticket',
            messageId: newMessage.id
        });

    } catch (error) {
        console.error('Erro ao adicionar mensagem:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Obter informações de contato
router.get('/info', (req, res) => {
    try {
        const contactInfo = {
            email: 'contato@otimizacao.com',
            phone: '+55 (11) 99999-9999',
            address: 'São Paulo, SP - Brasil',
            businessHours: {
                weekdays: '09:00 - 18:00',
                saturday: '09:00 - 14:00',
                sunday: 'Fechado'
            },
            socialMedia: {
                discord: 'https://discord.gg/akemi',
                twitter: 'https://twitter.com/otimizacao',
                linkedin: 'https://linkedin.com/company/otimizacao'
            }
        };

        res.json({
            success: true,
            contactInfo
        });

    } catch (error) {
        console.error('Erro ao buscar informações de contato:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

module.exports = router;
