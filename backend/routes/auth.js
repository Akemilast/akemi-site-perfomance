/**
 * Rotas de autenticação
 * Login, registro e gerenciamento de usuários
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authenticateToken } = require('../middleware/auth');
const { validateRegister, validateLogin } = require('../middleware/validation');

const router = express.Router();

// Simulação de banco de dados em memória (em produção, usar banco real)
let users = [
    {
        id: 1,
        username: 'admin',
        email: 'admin@otimizacao.com',
        password: '$2a$10$/T6fPzxwZop0YnqCEjOvE.irc8EO8EzkRkC6Gv25ez.dQuN0gBxB.', // password
        role: 'admin',
        createdAt: new Date()
    },
    {
        id: 2,
        username: 'suporte',
        email: 'suporte@otimizacao.com',
        password: '$2a$10$3jdrcYQQjqQZASDWj7dLWOad8CakN9ODLE2Ks.NGdilCZQY9MxCtG', // suporte123
        role: 'support',
        createdAt: new Date()
    }
];

// Registro de novo usuário
router.post('/register', validateRegister, async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Verificar se usuário já existe
        const existingUser = users.find(u => 
            u.email.toLowerCase() === email.toLowerCase() || 
            u.username.toLowerCase() === username.toLowerCase()
        );
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Usuário ou email já cadastrado'
            });
        }

        // Hash da senha
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Criar novo usuário
        const newUser = {
            id: users.length + 1,
            username: username,
            email: email,
            password: hashedPassword,
            role: 'customer',
            createdAt: new Date()
        };

        users.push(newUser);

        // Gerar token JWT
        const token = jwt.sign(
            { 
                id: newUser.id, 
                username: newUser.username, 
                email: newUser.email,
                role: newUser.role 
            },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '24h' }
        );

        res.status(201).json({
            success: true,
            message: 'Usuário criado com sucesso',
            token,
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Erro no registro:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Login do usuário
router.post('/login', validateLogin, async (req, res) => {
    try {
        const { email, password } = req.body;

        // Buscar usuário
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Credenciais inválidas'
            });
        }

        // Verificar senha
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciais inválidas'
            });
        }

        // Gerar token JWT
        const token = jwt.sign(
            { 
                id: user.id, 
                username: user.username, 
                email: user.email,
                role: user.role 
            },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            message: 'Login realizado com sucesso',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Verificar token (rota protegida)
router.get('/verify', authenticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'Usuário não encontrado'
        });
    }

    res.json({
        success: true,
        message: 'Token válido',
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt
        }
    });
});

// Logout (opcional - em JWT, o logout é feito no frontend removendo o token)
router.post('/logout', (req, res) => {
    res.json({
        success: true,
        message: 'Logout realizado com sucesso'
    });
});

// Obter perfil do usuário
router.get('/profile', authenticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'Usuário não encontrado'
        });
    }

    res.json({
        success: true,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt
        }
    });
});

module.exports = router;
