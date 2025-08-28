/**
 * Sistema de autenticação
 * Login, registro e gerenciamento de usuários
 * Desenvolvido por akemi.gg
 */

// ===== FORMULÁRIO DE LOGIN =====
document.addEventListener('DOMContentLoaded', function() {
    initializeAuthForms();
});

function initializeAuthForms() {
    // Formulário de login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Formulário de registro
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Validação de confirmação de senha
    const confirmPasswordInput = document.getElementById('register-confirm-password');
    const passwordInput = document.getElementById('register-password');
    
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', validatePasswordMatch);
        passwordInput.addEventListener('input', validatePasswordMatch);
    }
}

// ===== HANDLERS DE FORMULÁRIO =====
async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    // Validação básica
    if (!loginData.email || !loginData.password) {
        showToast('Por favor, preencha todos os campos', 'error');
        return;
    }
    
    try {
        showLoading();
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Salvar token e dados do usuário
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('token', data.token); // Compatibilidade com my-tickets.js
            currentUser = data.user;
            
            // Atualizar UI
            updateAuthUI(true);
            
            // Fechar modal
            hideModal('login-modal');
            
            // Mostrar mensagem de sucesso
            showToast(`Bem-vindo, ${data.user.username}!`, 'success');
            
            // Limpar formulário
            e.target.reset();
            
            // Redirecionar para tickets se estiver na página de tickets
            if (window.location.pathname === '/my-tickets.html') {
                window.location.reload();
            }
            
        } else {
            throw new Error(data.message || 'Erro no login');
        }
        
    } catch (error) {
        console.error('Erro no login:', error);
        showToast(error.message || 'Erro ao fazer login', 'error');
    } finally {
        hideLoading();
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const registerData = {
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword')
    };
    
    // Validação básica
    if (!registerData.username || !registerData.email || !registerData.password) {
        showToast('Por favor, preencha todos os campos', 'error');
        return;
    }
    
    if (registerData.password !== registerData.confirmPassword) {
        showToast('As senhas não coincidem', 'error');
        return;
    }
    
    if (registerData.password.length < 6) {
        showToast('A senha deve ter pelo menos 6 caracteres', 'error');
        return;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerData.email)) {
        showToast('Por favor, insira um email válido', 'error');
        return;
    }
    
    // Verificar se aceitou os termos
    const termsCheckbox = document.getElementById('terms');
    if (!termsCheckbox.checked) {
        showToast('Você deve aceitar os termos de uso', 'error');
        return;
    }
    
    try {
        showLoading();
        
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: registerData.username,
                email: registerData.email,
                password: registerData.password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Salvar token e dados do usuário
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('token', data.token); // Compatibilidade com my-tickets.js
            currentUser = data.user;
            
            // Atualizar UI
            updateAuthUI(true);
            
            // Fechar modal
            hideModal('register-modal');
            
            // Mostrar mensagem de sucesso
            showToast(`Conta criada com sucesso! Bem-vindo, ${data.user.username}!`, 'success');
            
            // Limpar formulário
            e.target.reset();
            
            // Redirecionar para tickets se estiver na página de tickets
            if (window.location.pathname === '/my-tickets.html') {
                window.location.reload();
            }
            
        } else {
            throw new Error(data.message || 'Erro no registro');
        }
        
    } catch (error) {
        console.error('Erro no registro:', error);
        showToast(error.message || 'Erro ao criar conta', 'error');
    } finally {
        hideLoading();
    }
}

// ===== VALIDAÇÕES =====
function validatePasswordMatch() {
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const confirmPasswordInput = document.getElementById('register-confirm-password');
    
    if (confirmPassword && password !== confirmPassword) {
        confirmPasswordInput.setCustomValidity('As senhas não coincidem');
        confirmPasswordInput.style.borderColor = 'var(--error-color)';
    } else {
        confirmPasswordInput.setCustomValidity('');
        confirmPasswordInput.style.borderColor = '';
    }
}

// ===== FUNÇÕES DE AUTENTICAÇÃO =====
async function login(email, password) {
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            localStorage.setItem('authToken', data.token);
            currentUser = data.user;
            updateAuthUI(true);
            return { success: true, user: data.user };
        } else {
            return { success: false, message: data.message };
        }
        
    } catch (error) {
        console.error('Erro no login:', error);
        return { success: false, message: 'Erro de conexão' };
    }
}

async function register(username, email, password) {
    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            localStorage.setItem('authToken', data.token);
            currentUser = data.user;
            updateAuthUI(true);
            return { success: true, user: data.user };
        } else {
            return { success: false, message: data.message };
        }
        
    } catch (error) {
        console.error('Erro no registro:', error);
        return { success: false, message: 'Erro de conexão' };
    }
}

async function logout() {
    try {
        // Chamar endpoint de logout (opcional)
        const token = localStorage.getItem('authToken');
        if (token) {
            await fetch('/api/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        }
    } catch (error) {
        console.error('Erro no logout:', error);
    } finally {
        // Limpar dados locais
        localStorage.removeItem('authToken');
        localStorage.removeItem('token'); // Compatibilidade com my-tickets.js
        currentUser = null;
        updateAuthUI(false);
    }
}

async function getCurrentUser() {
    const token = localStorage.getItem('authToken');
    if (!token) return null;
    
    try {
        const response = await fetch('/api/auth/profile', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            return data.user;
        } else {
            localStorage.removeItem('authToken');
            return null;
        }
        
    } catch (error) {
        console.error('Erro ao obter usuário atual:', error);
        localStorage.removeItem('authToken');
        return null;
    }
}

// ===== FUNÇÕES DE UTILIDADE =====
function isAuthenticated() {
    return !!localStorage.getItem('authToken') && !!currentUser;
}

function getAuthToken() {
    return localStorage.getItem('authToken');
}

function requireAuth(callback) {
    if (isAuthenticated()) {
        callback();
    } else {
        showModal('login-modal');
        showToast('Faça login para continuar', 'warning');
    }
}

// ===== FUNÇÕES DE UI =====
function updateAuthUI(isAuthenticated) {
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (isAuthenticated) {
        // Usuário logado
        if (loginBtn) loginBtn.style.display = 'none';
        if (registerBtn) registerBtn.style.display = 'none';
        if (userMenu) userMenu.style.display = 'block';
        if (userName && currentUser) {
            userName.textContent = currentUser.username;
        }
    } else {
        // Usuário não logado
        if (loginBtn) loginBtn.style.display = 'block';
        if (registerBtn) registerBtn.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
    }
}

// ===== FUNÇÕES GLOBAIS =====
window.login = login;
window.register = register;
window.logout = logout;
window.isAuthenticated = isAuthenticated;
window.getAuthToken = getAuthToken;
window.requireAuth = requireAuth;
window.getCurrentUser = getCurrentUser;

