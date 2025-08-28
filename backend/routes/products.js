/**
 * Rotas de produtos/serviços
 * Catálogo de softwares de otimização
 */

const express = require('express');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Base de dados simulada de produtos
const products = [
    {
        id: 1,
        name: 'Optimizer Pro',
        description: 'Software completo de otimização de sistema para Windows. Aumenta performance, limpa arquivos desnecessários e otimiza configurações.',
        price: 99.90,
        category: 'Sistema',
        features: [
            'Limpeza automática de arquivos temporários',
            'Otimização de registro do Windows',
            'Gerenciamento de inicialização',
            'Monitoramento de performance em tempo real',
            'Suporte 24/7'
        ],
        image: '/images/optimizer-pro.jpg',
        rating: 4.8,
        downloads: 15420,
        isPopular: true
    },
    {
        id: 2,
        name: 'Memory Booster',
        description: 'Ferramenta avançada para otimização de memória RAM. Libera memória automaticamente e melhora a responsividade do sistema.',
        price: 49.90,
        category: 'Memória',
        features: [
            'Liberação automática de memória RAM',
            'Monitoramento de uso de memória',
            'Otimização de processos em segundo plano',
            'Interface intuitiva e fácil de usar',
            'Compatível com Windows 10/11'
        ],
        image: '/images/memory-booster.jpg',
        rating: 4.6,
        downloads: 8930,
        isPopular: false
    },
    {
        id: 3,
        name: 'Disk Cleaner Ultimate',
        description: 'Solução completa para limpeza e otimização de discos rígidos. Remove arquivos desnecessários e otimiza o espaço em disco.',
        price: 79.90,
        category: 'Disco',
        features: [
            'Limpeza profunda de arquivos desnecessários',
            'Análise de espaço em disco',
            'Remoção segura de arquivos duplicados',
            'Otimização de fragmentação',
            'Relatórios detalhados de limpeza'
        ],
        image: '/images/disk-cleaner.jpg',
        rating: 4.7,
        downloads: 12350,
        isPopular: true
    },
    {
        id: 4,
        name: 'Network Optimizer',
        description: 'Ferramenta especializada em otimização de conexões de rede. Melhora velocidade de internet e estabilidade da conexão.',
        price: 69.90,
        category: 'Rede',
        features: [
            'Otimização de configurações TCP/IP',
            'Análise de velocidade de internet',
            'Correção de problemas de conectividade',
            'Monitoramento de latência',
            'Configurações automáticas de DNS'
        ],
        image: '/images/network-optimizer.jpg',
        rating: 4.5,
        downloads: 6780,
        isPopular: false
    },
    {
        id: 5,
        name: 'Gaming Performance Suite',
        description: 'Pacote completo para otimização de jogos. Aumenta FPS, reduz lag e otimiza configurações para melhor experiência gaming.',
        price: 129.90,
        category: 'Gaming',
        features: [
            'Otimização automática para jogos',
            'Aumento de FPS e redução de lag',
            'Gerenciamento de recursos do sistema',
            'Modo gaming dedicado',
            'Suporte para mais de 1000 jogos'
        ],
        image: '/images/gaming-suite.jpg',
        rating: 4.9,
        downloads: 22100,
        isPopular: true
    },
    {
        id: 6,
        name: 'Privacy Shield',
        description: 'Proteção avançada de privacidade e limpeza de dados pessoais. Remove rastros de navegação e protege informações sensíveis.',
        price: 89.90,
        category: 'Privacidade',
        features: [
            'Limpeza de histórico de navegação',
            'Remoção de cookies e dados temporários',
            'Proteção contra rastreamento',
            'Criptografia de arquivos sensíveis',
            'Relatórios de privacidade'
        ],
        image: '/images/privacy-shield.jpg',
        rating: 4.4,
        downloads: 9450,
        isPopular: false
    }
];

// Obter todos os produtos
router.get('/', optionalAuth, (req, res) => {
    try {
        const { category, search, sort, limit } = req.query;
        let filteredProducts = [...products];

        // Filtro por categoria
        if (category) {
            filteredProducts = filteredProducts.filter(p => 
                p.category.toLowerCase() === category.toLowerCase()
            );
        }

        // Filtro por busca
        if (search) {
            const searchTerm = search.toLowerCase();
            filteredProducts = filteredProducts.filter(p => 
                p.name.toLowerCase().includes(searchTerm) ||
                p.description.toLowerCase().includes(searchTerm)
            );
        }

        // Ordenação
        if (sort) {
            switch (sort) {
                case 'price_asc':
                    filteredProducts.sort((a, b) => a.price - b.price);
                    break;
                case 'price_desc':
                    filteredProducts.sort((a, b) => b.price - a.price);
                    break;
                case 'rating':
                    filteredProducts.sort((a, b) => b.rating - a.rating);
                    break;
                case 'popular':
                    filteredProducts.sort((a, b) => b.downloads - a.downloads);
                    break;
                default:
                    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            }
        }

        // Limite de resultados
        if (limit) {
            filteredProducts = filteredProducts.slice(0, parseInt(limit));
        }

        res.json({
            success: true,
            products: filteredProducts,
            total: filteredProducts.length
        });

    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Obter produto por ID
router.get('/:id', optionalAuth, (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const product = products.find(p => p.id === productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produto não encontrado'
            });
        }

        res.json({
            success: true,
            product
        });

    } catch (error) {
        console.error('Erro ao buscar produto:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Obter categorias disponíveis
router.get('/categories/list', (req, res) => {
    try {
        const categories = [...new Set(products.map(p => p.category))];
        
        res.json({
            success: true,
            categories
        });

    } catch (error) {
        console.error('Erro ao buscar categorias:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

// Obter produtos populares
router.get('/featured/popular', (req, res) => {
    try {
        const popularProducts = products.filter(p => p.isPopular);
        
        res.json({
            success: true,
            products: popularProducts
        });

    } catch (error) {
        console.error('Erro ao buscar produtos populares:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});

module.exports = router;

