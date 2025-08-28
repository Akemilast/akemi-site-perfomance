/**
 * Middleware de validação de entrada
 * Proteção contra ataques comuns
 * Desenvolvido por akemi.gg
 */

const validator = require('validator');

// Sanitizar entrada de texto
const sanitizeText = (text) => {
    if (typeof text !== 'string') return '';
    return validator.escape(text.trim());
};

// Sanitizar email
const sanitizeEmail = (email) => {
    if (typeof email !== 'string') return '';
    return validator.normalizeEmail(email.trim().toLowerCase());
};

// Validar email
const validateEmail = (email) => {
    return validator.isEmail(email);
};

// Validar senha
const validatePassword = (password) => {
    if (typeof password !== 'string') return false;
    if (password.length < 6) return false;
    if (password.length > 128) return false;
    return true;
};

// Validar username
const validateUsername = (username) => {
    if (typeof username !== 'string') return false;
    if (username.length < 3 || username.length > 20) return false;
    // Permitir apenas letras, números, underscore e hífen
    return /^[a-zA-Z0-9_-]+$/.test(username);
};

// Middleware para validar dados de registro
const validateRegister = (req, res, next) => {
    const { username, email, password } = req.body;

    // Verificar se todos os campos estão presentes
    if (!username || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Todos os campos são obrigatórios'
        });
    }

    // Validar email
    if (!validateEmail(email)) {
        return res.status(400).json({
            success: false,
            message: 'Email inválido'
        });
    }

    // Validar username
    if (!validateUsername(username)) {
        return res.status(400).json({
            success: false,
            message: 'Nome de usuário deve ter entre 3 e 20 caracteres e conter apenas letras, números, underscore e hífen'
        });
    }

    // Validar senha
    if (!validatePassword(password)) {
        return res.status(400).json({
            success: false,
            message: 'Senha deve ter entre 6 e 128 caracteres'
        });
    }

    // Sanitizar dados
    req.body.username = sanitizeText(username);
    req.body.email = sanitizeEmail(email);

    next();
};

// Middleware para validar dados de login
const validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    // Verificar se todos os campos estão presentes
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email e senha são obrigatórios'
        });
    }

    // Validar email
    if (!validateEmail(email)) {
        return res.status(400).json({
            success: false,
            message: 'Email inválido'
        });
    }

    // Validar senha
    if (!validatePassword(password)) {
        return res.status(400).json({
            success: false,
            message: 'Senha inválida'
        });
    }

    // Sanitizar dados
    req.body.email = sanitizeEmail(email);

    next();
};

// Middleware para validar dados de contato
const validateContact = (req, res, next) => {
    const { name, email, subject, message } = req.body;

    // Verificar campos obrigatórios
    if (!name || !email || !subject || !message) {
        return res.status(400).json({
            success: false,
            message: 'Nome, email, assunto e mensagem são obrigatórios'
        });
    }

    // Validar email
    if (!validateEmail(email)) {
        return res.status(400).json({
            success: false,
            message: 'Email inválido'
        });
    }

    // Validar tamanhos
    if (name.length > 100) {
        return res.status(400).json({
            success: false,
            message: 'Nome muito longo (máximo 100 caracteres)'
        });
    }

    if (subject.length > 200) {
        return res.status(400).json({
            success: false,
            message: 'Assunto muito longo (máximo 200 caracteres)'
        });
    }

    if (message.length > 2000) {
        return res.status(400).json({
            success: false,
            message: 'Mensagem muito longa (máximo 2000 caracteres)'
        });
    }

    // Sanitizar dados
    req.body.name = sanitizeText(name);
    req.body.email = sanitizeEmail(email);
    req.body.subject = sanitizeText(subject);
    req.body.message = sanitizeText(message);

    next();
};

// Middleware para validar dados de ticket
const validateTicket = (req, res, next) => {
    const { title, description, category, priority } = req.body;

    // Verificar campos obrigatórios
    if (!title || !description) {
        return res.status(400).json({
            success: false,
            message: 'Título e descrição são obrigatórios'
        });
    }

    // Validar tamanhos
    if (title.length > 200) {
        return res.status(400).json({
            success: false,
            message: 'Título muito longo (máximo 200 caracteres)'
        });
    }

    if (description.length > 5000) {
        return res.status(400).json({
            success: false,
            message: 'Descrição muito longa (máximo 5000 caracteres)'
        });
    }

    // Validar categoria
    const validCategories = ['geral', 'tecnico', 'vendas', 'financeiro', 'reclamacao', 'sugestao'];
    if (category && !validCategories.includes(category)) {
        return res.status(400).json({
            success: false,
            message: 'Categoria inválida'
        });
    }

    // Validar prioridade
    const validPriorities = ['baixa', 'media', 'alta', 'urgente'];
    if (priority && !validPriorities.includes(priority)) {
        return res.status(400).json({
            success: false,
            message: 'Prioridade inválida'
        });
    }

    // Sanitizar dados
    req.body.title = sanitizeText(title);
    req.body.description = sanitizeText(description);
    req.body.category = category || 'geral';
    req.body.priority = priority || 'media';

    next();
};

// Middleware para validar mensagem de ticket
const validateTicketMessage = (req, res, next) => {
    const { content } = req.body;

    if (!content) {
        return res.status(400).json({
            success: false,
            message: 'Conteúdo da mensagem é obrigatório'
        });
    }

    if (content.length > 2000) {
        return res.status(400).json({
            success: false,
            message: 'Mensagem muito longa (máximo 2000 caracteres)'
        });
    }

    // Sanitizar dados
    req.body.content = sanitizeText(content);

    next();
};

// Middleware para limitar tamanho do corpo da requisição
const limitRequestBody = (maxSize = 1024 * 1024) => { // 1MB por padrão
    return (req, res, next) => {
        const contentLength = parseInt(req.get('content-length') || '0');
        
        if (contentLength > maxSize) {
            return res.status(413).json({
                success: false,
                message: 'Requisição muito grande'
            });
        }
        
        next();
    };
};

// Middleware para validar parâmetros de URL
const validateParams = (paramName, validator) => {
    return (req, res, next) => {
        const value = req.params[paramName];
        
        if (!validator(value)) {
            return res.status(400).json({
                success: false,
                message: `Parâmetro ${paramName} inválido`
            });
        }
        
        next();
    };
};

module.exports = {
    sanitizeText,
    sanitizeEmail,
    validateEmail,
    validatePassword,
    validateUsername,
    validateRegister,
    validateLogin,
    validateContact,
    validateTicket,
    validateTicketMessage,
    limitRequestBody,
    validateParams
};
