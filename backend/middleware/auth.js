/**
 * Middleware de autenticação JWT
 * Verifica se o usuário está autenticado
 */

const jwt = require('jsonwebtoken');

// Middleware para verificar token JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Token de acesso necessário' 
        });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, user) => {
        if (err) {
            console.error('Erro na verificação do token:', err.message);
            return res.status(403).json({ 
                success: false, 
                message: 'Token inválido ou expirado' 
            });
        }
        
        // Validar estrutura do token
        if (!user.id || !user.email || !user.role) {
            return res.status(403).json({
                success: false,
                message: 'Token malformado'
            });
        }
        
        req.user = user;
        next();
    });
};

// Middleware opcional para verificar autenticação (não bloqueia se não autenticado)
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }
    
    next();
};

// Middleware para verificar se é suporte/admin
const requireSupport = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Token de acesso necessário'
        });
    }
    
    if (req.user.role !== 'support' && req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acesso negado. Apenas suporte pode acessar esta funcionalidade.'
        });
    }
    
    next();
};

// Middleware para verificar se é admin
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Token de acesso necessário'
        });
    }
    
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acesso negado. Apenas administradores podem acessar esta funcionalidade.'
        });
    }
    
    next();
};

module.exports = {
    authenticateToken,
    optionalAuth,
    requireSupport,
    requireAdmin
};
