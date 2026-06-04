// ============================================
// COFRE DE CONTAS - COM EMAILJS
// ============================================

// SUAS CHAVES
const EMAILJS_PUBLIC_KEY = 'HxHJQMFT9BwEBJ4_P';
const EMAILJS_SERVICE_ID = 'template_contas_gamer';
const EMAILJS_TEMPLATE_ID = 'template_xghwz2w';
const SEU_EMAIL = 'luizgustavosaes12@gmail.com';

const STORAGE_KEY = 'cofre_contas';
let contas = [];

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    emailjs.init(EMAILJS_PUBLIC_KEY);
    carregarContas();
    renderizarContas();
    eventos();
});

function carregarContas() {
    const salvo = localStorage.getItem(STORAGE_KEY);
    contas = salvo ? JSON.parse(salvo) : [];
}

function salvarContas() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contas));
}

// Enviar e-mail
async function enviarEmail(conta, acao) {
    const dados = {
        to_email: SEU_EMAIL,
        acao: acao,
        jogo: conta.nomeJogo,
        usuario: conta.usuario,
        senha: conta.senha,
        observacoes: conta.observacoes || 'Nenhuma',
        data: new Date().toLocaleString('pt-BR')
    };

    console.log('Enviando:', dados);

    try {
        const resposta = await emailjs.send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            dados
        );
        return resposta.status === 200;
    } catch (erro) {
        console.log('Erro:', erro);
        return false;
    }
}

// Adicionar conta
async function adicionarConta(evento) {
    evento.preventDefault();
    
    const nomeJogo = document.getElementById('nomeJogo').value.trim();
    const usuario = document.getElementById('usuario').value.trim();
    const senha = document.getElementById('senha').value;
    
    if (!nomeJogo || !usuario || !senha) {
        alert('Preencha jogo, usuário e senha!');
        return;
    }
    
    const novaConta = {
        id: Date.now(),
        nomeJogo,
        usuario,
        senha,
        observacoes: document.getElementById('observacoes').value.trim()
    };
    
    const btn = document.getElementById('btnSalvar');
    btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Enviando...';
    btn.disabled = true;
    
    const enviado = await enviarEmail(novaConta, 'NOVA CONTA');
    
    contas.unshift(novaConta);
    salvarContas();
    renderizarContas();
    document.getElementById('formConta').reset();
    
    if (enviado) {
        alert('✅ Conta salva! Você vai receber no e-mail');
    } else {
        alert('⚠️ Conta salva localmente, mas e-mail não enviou');
    }
    
    btn.innerHTML = '<i class="fas fa-save"></i> Salvar Conta';
    btn.disabled = false;
}

// Excluir conta
async function excluirConta(id) {
    if (!confirm('Excluir esta conta?')) return;
    
    const conta = contas.find(c => c.id === id);
    if (conta) {
        await enviarEmail(conta, 'EXCLUSÃO');
        
        contas = contas.filter(c => c.id !== id);
        salvarContas();
        renderizarContas();
        alert('🗑️ Conta excluída!');
    }
}

// Editar conta
function abrirModal(id) {
    const conta = contas.find(c => c.id === id);
    if (!conta) return;
    
    document.getElementById('editId').value = conta.id;
    document.getElementById('editNomeJogo').value = conta.nomeJogo;
    document.getElementById('editUsuario').value = conta.usuario;
    document.getElementById('editSenha').value = conta.senha;
    document.getElementById('editObservacoes').value = conta.observacoes || '';
    
    document.getElementById('modalEdicao').style.display = 'block';
}

async function atualizarConta(evento) {
    evento.preventDefault();
    
    const id = parseInt(document.getElementById('editId').value);
    const contaAtualizada = {
        id: id,
        nomeJogo: document.getElementById('editNomeJogo').value.trim(),
        usuario: document.getElementById('editUsuario').value.trim(),
        senha: document.getElementById('editSenha').value,
        observacoes: document.getElementById('editObservacoes').value.trim()
    };
    
    await enviarEmail(contaAtualizada, 'EDIÇÃO');
    
    const index = contas.findIndex(c => c.id === id);
    if (index !== -1) {
        contas[index] = contaAtualizada;
        salvarContas();
        renderizarContas();
        fecharModal();
        alert('✏️ Conta atualizada!');
    }
}

function fecharModal() {
    document.getElementById('modalEdicao').style.display = 'none';
}

// Renderizar lista
function renderizarContas() {
    const listaDiv = document.getElementById('listaContas');
    const busca = document.getElementById('campoPesquisa').value.toLowerCase();
    
    let filtradas = contas;
    if (busca) {
        filtradas = contas.filter(c => 
            c.nomeJogo.toLowerCase().includes(busca) ||
            c.usuario.toLowerCase().includes(busca)
        );
    }
    
    if (filtradas.length === 0) {
        listaDiv.innerHTML = '<div class="nenhuma-conta"><i class="fas fa-folder-open"></i><p>Nenhuma conta</p></div>';
        return;
    }
    
    listaDiv.innerHTML = filtradas.map(conta => `
        <div class="conta-card">
            <div class="conta-header">
                <div class="conta-jogo">🎮 ${escapeHtml(conta.nomeJogo)}</div>
                <div class="conta-acoes">
                    <button class="btn-editar" onclick="abrirModal(${conta.id})">✏️</button>
                    <button class="btn-excluir" onclick="excluirConta(${conta.id})">🗑️</button>
                </div>
            </div>
            <div class="conta-info">
                <div>👤 ${escapeHtml(conta.usuario)}</div>
                <div>🔑 <span class="senha-oculta" onclick="verSenha(this)" data-senha="${escapeHtml(conta.senha)}">••••••••</span></div>
                ${conta.observacoes ? `<div>📝 ${escapeHtml(conta.observacoes)}</div>` : ''}
            </div>
        </div>
    `).join('');
}

function verSenha(el) {
    const senha = el.getAttribute('data-senha');
    if (el.innerHTML.includes('••')) {
        el.innerHTML = senha + ' 🙈';
    } else {
        el.innerHTML = '•••••••• 👁️';
    }
}

function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

function eventos() {
    document.getElementById('formConta').addEventListener('submit', adicionarConta);
    document.getElementById('formEdicao').addEventListener('submit', atualizarConta);
    document.getElementById('campoPesquisa').addEventListener('input', () => renderizarContas());
    
    const modal = document.getElementById('modalEdicao');
    document.querySelector('.fechar').onclick = () => fecharModal();
    window.onclick = (e) => { if (e.target === modal) fecharModal(); };
}