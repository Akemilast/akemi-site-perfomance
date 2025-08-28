#!/usr/bin/env node

/**
 * Script de configuração inicial do projeto
 * Desenvolvido por akemi.gg
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🚀 Configurando o projeto Site de Otimização Softwares...\n');

// Verificar se o Node.js está na versão correta
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 14) {
    console.error('❌ Erro: Node.js versão 14 ou superior é necessária.');
    console.error(`   Versão atual: ${nodeVersion}`);
    console.error('   Por favor, atualize o Node.js em: https://nodejs.org/');
    process.exit(1);
}

console.log(`✅ Node.js ${nodeVersion} detectado`);

// Verificar se o package.json existe
if (!fs.existsSync('package.json')) {
    console.error('❌ Erro: package.json não encontrado.');
    console.error('   Certifique-se de estar no diretório raiz do projeto.');
    process.exit(1);
}

console.log('✅ package.json encontrado');

// Criar arquivo .env se não existir
if (!fs.existsSync('.env')) {
    console.log('📝 Criando arquivo .env...');
    
    const jwtSecret = crypto.randomBytes(64).toString('hex');
    
    const envContent = `# Configurações do servidor
PORT=3000
NODE_ENV=development

# JWT Secret para autenticação
JWT_SECRET=${jwtSecret}

# Configurações de banco de dados (se necessário no futuro)
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=otimizacao_softwares
# DB_USER=usuario
# DB_PASS=senha
`;

    fs.writeFileSync('.env', envContent);
    console.log('✅ Arquivo .env criado com JWT secret gerado automaticamente');
} else {
    console.log('✅ Arquivo .env já existe');
}

// Verificar se node_modules existe
if (!fs.existsSync('node_modules')) {
    console.log('📦 Instalando dependências...');
    console.log('   Execute: npm install');
    console.log('   Ou: yarn install');
} else {
    console.log('✅ Dependências já instaladas');
}

// Verificar estrutura de pastas
const requiredDirs = [
    'backend',
    'backend/middleware',
    'backend/routes',
    'frontend',
    'frontend/css',
    'frontend/js'
];

console.log('📁 Verificando estrutura de pastas...');
let allDirsExist = true;

requiredDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
        console.log(`   ✅ ${dir}/`);
    } else {
        console.log(`   ❌ ${dir}/ (não encontrado)`);
        allDirsExist = false;
    }
});

if (!allDirsExist) {
    console.log('\n⚠️  Algumas pastas estão faltando. Verifique se todos os arquivos foram copiados corretamente.');
}

// Verificar arquivos principais
const requiredFiles = [
    'backend/server.js',
    'frontend/index.html',
    'frontend/catalog.html',
    'frontend/contact.html'
];

console.log('\n📄 Verificando arquivos principais...');
let allFilesExist = true;

requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`   ✅ ${file}`);
    } else {
        console.log(`   ❌ ${file} (não encontrado)`);
        allFilesExist = false;
    }
});

if (!allFilesExist) {
    console.log('\n⚠️  Alguns arquivos estão faltando. Verifique se todos os arquivos foram copiados corretamente.');
}

// Mostrar instruções finais
console.log('\n🎉 Configuração concluída!');
console.log('\n📋 Próximos passos:');
console.log('   1. Instale as dependências: npm install');
console.log('   2. Inicie o servidor: npm start');
console.log('   3. Acesse: http://localhost:3000');
console.log('\n🔐 Credenciais padrão para teste:');
console.log('   Admin:');
console.log('     Email: admin@otimizacao.com');
console.log('     Senha: password');
console.log('   Suporte:');
console.log('     Email: suporte@otimizacao.com');
console.log('     Senha: suporte123');
console.log('\n📚 Documentação completa no README.md');
console.log('\n💬 Suporte: Discord akemi.gg');
console.log('\n✨ Desenvolvido por akemi.gg');
