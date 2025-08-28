# 🚀 Site de Vendas - Softwares de Otimização

Um site completo de vendas focado em softwares de otimização, desenvolvido com tecnologias modernas e design responsivo.

## ✨ Características

- **Tema Dark**: Design moderno com cores preta e roxa
- **Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **Sistema de Autenticação**: Login e registro de usuários com JWT
- **Catálogo de Produtos**: Página completa com filtros e busca
- **Sistema de Contato**: Formulários e tickets de suporte
- **Sistema de Tickets**: Chat em tempo real entre clientes e suporte
- **Dashboard de Suporte**: Interface completa para gerenciar tickets
- **API RESTful**: Backend robusto com Node.js e Express
- **WebSocket**: Comunicação em tempo real com Socket.IO
- **Segurança**: Middleware de segurança e validações
- **Animações**: Efeitos visuais modernos e interativos

## 🛠️ Tecnologias Utilizadas

### Frontend
- HTML5 semântico
- CSS3 com variáveis customizadas
- JavaScript ES6+ (Vanilla)
- Design responsivo com CSS Grid e Flexbox

### Backend
- Node.js
- Express.js
- Socket.IO para WebSocket
- JWT para autenticação
- bcryptjs para hash de senhas
- CORS e Helmet para segurança
- Sistema de tickets com chat em tempo real

## 📁 Estrutura do Projeto

```
Projeto site/
├── backend/
│   ├── middleware/
│   │   └── auth.js          # Middleware de autenticação
│   ├── models/
│   │   └── Ticket.js        # Modelo de dados para tickets
│   ├── routes/
│   │   ├── auth.js          # Rotas de autenticação
│   │   ├── products.js      # Rotas de produtos
│   │   ├── contact.js       # Rotas de contato
│   │   └── tickets.js       # Rotas do sistema de tickets
│   ├── services/
│   │   └── TicketService.js # Serviço de gerenciamento de tickets
│   └── server.js            # Servidor principal com WebSocket
├── frontend/
│   ├── css/
│   │   ├── styles.css           # Estilos principais
│   │   ├── components.css       # Componentes reutilizáveis
│   │   ├── catalog.css          # Estilos do catálogo
│   │   ├── contact.css          # Estilos de contato
│   │   ├── support-dashboard.css # Estilos do dashboard de suporte
│   │   └── my-tickets.css       # Estilos da página de tickets
│   ├── js/
│   │   ├── main.js              # JavaScript principal
│   │   ├── auth.js              # Sistema de autenticação
│   │   ├── api.js               # Cliente API
│   │   ├── components.js        # Componentes JavaScript
│   │   ├── catalog.js           # Funcionalidades do catálogo
│   │   ├── contact.js           # Funcionalidades de contato
│   │   ├── support-dashboard.js # Dashboard de suporte
│   │   └── my-tickets.js        # Página de tickets do cliente
│   ├── index.html               # Página inicial
│   ├── catalog.html             # Página do catálogo
│   ├── contact.html             # Página de contato
│   ├── support-dashboard.html   # Dashboard de suporte
│   └── my-tickets.html          # Página de tickets do cliente
├── package.json             # Dependências do projeto
├── env.example              # Exemplo de variáveis de ambiente
└── README.md               # Este arquivo
```

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js (versão 14 ou superior)
- npm ou yarn

### Passos para instalação

1. **Clone o repositório**
   ```bash
   git clone <url-do-repositorio>
   cd "Projeto site"
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp env.example .env
   ```
   
   Edite o arquivo `.env` com suas configurações:
   ```env
   PORT=3000
   NODE_ENV=development
   JWT_SECRET=seu_jwt_secret_super_seguro_aqui
   ```

4. **Inicie o servidor**
   ```bash
   npm start
   ```
   
   Para desenvolvimento com auto-reload:
   ```bash
   npm run dev
   ```

5. **Acesse o site**
   Abra seu navegador e acesse: `http://localhost:3000`

## 📱 Páginas Disponíveis

### 🏠 Página Inicial (`/`)
- Hero section com apresentação dos softwares
- Seção de recursos e benefícios
- Preview dos produtos
- Seção sobre a empresa
- Formulário de contato

### 📦 Catálogo (`/catalog.html`)
- Lista completa de produtos
- Sistema de busca e filtros
- Visualização em grade ou lista
- Paginação
- Modal de detalhes do produto

### 📞 Contato (`/contact.html`)
- Informações de contato
- Formulário de mensagem
- Sistema de tickets de suporte (para usuários logados)
- FAQ (Perguntas Frequentes)

## 🔐 Sistema de Autenticação

### Funcionalidades
- Registro de novos usuários
- Login com email e senha
- Autenticação JWT
- Middleware de proteção de rotas
- Gerenciamento de sessão

### Usuários Padrão (para testes)
- **Admin**:
  - Email: admin@otimizacao.com
  - Senha: password
- **Suporte**:
  - Email: suporte@otimizacao.com
  - Senha: suporte123

## 🛡️ Segurança

- **Helmet**: Headers de segurança
- **CORS**: Configuração de origem cruzada
- **Rate Limiting**: Proteção contra spam
- **Validação**: Validação de dados de entrada
- **JWT**: Tokens seguros para autenticação
- **bcrypt**: Hash seguro de senhas

## 🎨 Design System

### Cores Principais
- **Primária**: #8B5CF6 (Roxo)
- **Secundária**: #EC4899 (Rosa)
- **Fundo**: #0F0F0F (Preto)
- **Cards**: #1F1F1F (Cinza escuro)

### Tipografia
- **Fonte**: Inter (Google Fonts)
- **Tamanhos**: Sistema de escala responsiva

### Componentes
- Botões com estados hover e focus
- Modais responsivos
- Formulários com validação
- Notificações toast
- Loading states

## 📊 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registro de usuário
- `POST /api/auth/login` - Login
- `GET /api/auth/verify` - Verificar token
- `GET /api/auth/profile` - Perfil do usuário

### Produtos
- `GET /api/products` - Listar produtos
- `GET /api/products/:id` - Produto específico
- `GET /api/products/categories/list` - Categorias
- `GET /api/products/featured/popular` - Produtos populares

### Contato
- `POST /api/contact/message` - Enviar mensagem
- `POST /api/contact/support/ticket` - Criar ticket
- `GET /api/contact/support/tickets` - Listar tickets
- `GET /api/contact/support/ticket/:id` - Ticket específico

### Sistema de Tickets
- `POST /api/tickets` - Criar novo ticket
- `GET /api/tickets/my-tickets` - Tickets do usuário logado
- `GET /api/tickets/:id` - Detalhes do ticket
- `POST /api/tickets/:id/messages` - Adicionar mensagem
- `PATCH /api/tickets/:id/status` - Atualizar status (suporte)
- `PATCH /api/tickets/:id/assign` - Atribuir ticket (suporte)
- `GET /api/tickets/stats/overview` - Estatísticas (suporte)
- `GET /api/tickets/recent/list` - Tickets recentes (suporte)

## 🧪 Testando o Sistema

### Teste de Autenticação
1. Acesse a página inicial
2. Clique em "Cadastrar" para criar uma conta
3. Ou use as credenciais padrão para login

### Teste de Produtos
1. Navegue para o catálogo
2. Use os filtros e busca
3. Visualize detalhes dos produtos

### Teste de Contato
1. Preencha o formulário de contato
2. Se logado, teste o sistema de tickets

### Teste do Sistema de Tickets
1. **Como Cliente**:
   - Faça login com uma conta de cliente
   - Acesse "Meus Tickets" no menu
   - Crie um novo ticket
   - Envie mensagens no chat

2. **Como Suporte**:
   - Faça login com: suporte@otimizacao.com / suporte123
   - Acesse: http://localhost:3000/support-dashboard.html
   - Visualize e gerencie tickets
   - Responda mensagens em tempo real

## 🔧 Desenvolvimento

### Estrutura de Arquivos
- **Modular**: Código organizado em módulos
- **Reutilizável**: Componentes e funções reutilizáveis
- **Comentado**: Código bem documentado
- **Responsivo**: Design mobile-first

### Padrões de Código
- **CSS**: BEM methodology para classes
- **JavaScript**: ES6+ com async/await
- **HTML**: Semântico e acessível
- **API**: RESTful com status codes apropriados

## 📈 Próximas Funcionalidades

- [x] Sistema de tickets com chat em tempo real
- [x] Dashboard de suporte
- [x] Animações e efeitos visuais
- [ ] Sistema de carrinho de compras
- [ ] Processamento de pagamentos
- [ ] Dashboard administrativo
- [ ] Sistema de avaliações
- [ ] Notificações push
- [ ] PWA (Progressive Web App)
- [ ] Upload de arquivos nos tickets
- [ ] Sistema de notificações em tempo real

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Desenvolvedor

**Desenvolvido por (Discord) akemi.gg**

---

## 🆘 Suporte

Se você encontrar algum problema ou tiver dúvidas:

1. Verifique se todas as dependências estão instaladas
2. Confirme se as variáveis de ambiente estão configuradas
3. Verifique os logs do servidor para erros
4. Entre em contato através do Discord: akemi.gg

---

**Obrigado por usar nosso sistema! 🚀**
