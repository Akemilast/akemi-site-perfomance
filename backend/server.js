/**
 * Servidor principal da aplicação
 * Site de Otimização Softwares
 * Desenvolvido por akemi.gg
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

// Importar rotas
const authRoutes = require('./routes/auth');
const productsRoutes = require('./routes/products');
const contactRoutes = require('./routes/contact');
const ticketsRoutes = require('./routes/tickets');

// Importar middleware
const { authenticateToken } = require('./middleware/auth');

// Importar serviços
const ticketService = require('./services/TicketService');

// ===== CONFIGURAÇÃO DO SERVIDOR =====
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: process.env.NODE_ENV === 'production' ? false : ["http://localhost:3000"],
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// ===== MIDDLEWARE DE SEGURANÇA =====
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "ws:", "wss:"]
        }
    }
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // máximo 100 requests por IP por janela
    message: {
        success: false,
        message: 'Muitas tentativas. Tente novamente em 15 minutos.'
    },
    standardHeaders: true,
    legacyHeaders: false
});

app.use('/api/', limiter);

// Rate limiting mais restritivo para autenticação
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5, // máximo 5 tentativas de login por IP
    message: {
        success: false,
        message: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
    },
    skipSuccessfulRequests: true
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ===== MIDDLEWARE GERAIS =====
app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? false : true,
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ===== SERVIÇO DE ARQUIVOS ESTÁTICOS =====
app.use(express.static(path.join(__dirname, '../frontend'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0
}));

// ===== ROTAS DA API =====
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/tickets', ticketsRoutes);

// ===== ROTAS ESPECIAIS =====
// Rota para verificar status do servidor
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Servidor funcionando',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Rota para obter informações do sistema
app.get('/api/info', (req, res) => {
    res.json({
        success: true,
        data: {
            name: 'Site de Otimização Softwares',
            version: '1.0.0',
            environment: process.env.NODE_ENV || 'development',
            author: 'akemi.gg'
        }
    });
});

// ===== WEBSOCKET PARA TICKETS =====
io.on('connection', (socket) => {
    console.log(`🔌 Cliente conectado: ${socket.id}`);

    // Entrar em sala de ticket específico
    socket.on('join-ticket', (ticketId) => {
        socket.join(`ticket-${ticketId}`);
        console.log(`📋 Cliente ${socket.id} entrou no ticket ${ticketId}`);
    });

    // Sair de sala de ticket
    socket.on('leave-ticket', (ticketId) => {
        socket.leave(`ticket-${ticketId}`);
        console.log(`📋 Cliente ${socket.id} saiu do ticket ${ticketId}`);
    });

    // Nova mensagem em ticket
    socket.on('new-message', async (data) => {
        try {
            const { ticketId, message, user } = data;
            
            // Validar dados
            if (!ticketId || !message || !user) {
                socket.emit('error', { message: 'Dados inválidos' });
                return;
            }

            // Verificar se o ticket existe
            const ticket = ticketService.getTicket(ticketId);
            if (!ticket) {
                socket.emit('error', { message: 'Ticket não encontrado' });
                return;
            }

            // Adicionar mensagem
            const messageData = {
                userId: user.id,
                userName: user.username,
                userType: user.role === 'support' || user.role === 'admin' ? 'support' : 'customer',
                content: message,
                isInternal: false,
                timestamp: new Date().toISOString()
            };

            await ticketService.addMessage(ticketId, messageData);

            // Emitir para todos na sala do ticket
            io.to(`ticket-${ticketId}`).emit('message-received', {
                ticketId,
                message: messageData,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('Erro ao processar mensagem:', error);
            socket.emit('error', { message: 'Erro interno do servidor' });
        }
    });

    // Status de digitação
    socket.on('typing', (data) => {
        socket.to(`ticket-${data.ticketId}`).emit('user-typing', {
            userId: data.userId,
            userName: data.userName,
            isTyping: data.isTyping
        });
    });

    // Desconexão
    socket.on('disconnect', () => {
        console.log(`🔌 Cliente desconectado: ${socket.id}`);
    });
});

// ===== ROTAS DO FRONTEND =====
// Servir páginas HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/catalog.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/catalog.html'));
});

app.get('/contact.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/contact.html'));
});

app.get('/my-tickets.html', authenticateToken, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/my-tickets.html'));
});

app.get('/support-dashboard.html', authenticateToken, (req, res) => {
    // Verificar se é suporte ou admin
    if (req.user.role !== 'support' && req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acesso negado. Apenas suporte pode acessar esta página.'
        });
    }
    res.sendFile(path.join(__dirname, '../frontend/support-dashboard.html'));
});

// ===== MIDDLEWARE DE ERRO =====
app.use((err, req, res, next) => {
    console.error('Erro no servidor:', err);
    
    res.status(err.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' 
            ? 'Erro interno do servidor' 
            : err.message
    });
});

// ===== ROTA 404 =====
app.use('*', (req, res) => {
    if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({
            success: false,
            message: 'Endpoint não encontrado'
        });
    } else {
        res.status(404).sendFile(path.join(__dirname, '../frontend/index.html'));
    }
});

// ===== INICIALIZAÇÃO DO SERVIDOR =====
server.listen(PORT, () => {
    console.log('🚀 Servidor iniciado com sucesso!');
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? 'Configurado' : 'Não configurado'}`);
    console.log('📋 Rotas disponíveis:');
    console.log('   - GET  / (Página inicial)');
    console.log('   - GET  /catalog.html (Catálogo)');
    console.log('   - GET  /contact.html (Contato)');
    console.log('   - GET  /my-tickets.html (Meus Tickets)');
    console.log('   - GET  /support-dashboard.html (Dashboard Suporte)');
    console.log('   - POST /api/auth/login (Login)');
    console.log('   - POST /api/auth/register (Registro)');
    console.log('   - GET  /api/products (Produtos)');
    console.log('   - POST /api/contact/message (Mensagem)');
    console.log('   - POST /api/tickets (Criar Ticket)');
    console.log('   - GET  /api/health (Status)');
    console.log('');
    console.log('🔐 Credenciais padrão:');
    console.log('   Admin: admin@otimizacao.com / password');
    console.log('   Suporte: suporte@otimizacao.com / suporte123');
    console.log('');
    console.log('💬 Desenvolvido por akemi.gg');
});

// ===== TRATAMENTO DE SINAIS =====
process.on('SIGTERM', () => {
    console.log('🛑 Recebido SIGTERM, encerrando servidor...');
    server.close(() => {
        console.log('✅ Servidor encerrado');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('🛑 Recebido SIGINT, encerrando servidor...');
    server.close(() => {
        console.log('✅ Servidor encerrado');
        process.exit(0);
    });
});

// ===== TRATAMENTO DE ERROS NÃO CAPTURADOS =====
process.on('uncaughtException', (err) => {
    console.error('❌ Erro não capturado:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Promise rejeitada não tratada:', reason);
    process.exit(1);
});

module.exports = { app, server, io };
