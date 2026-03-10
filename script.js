const loginForm = document.getElementById("loginForm");
const btnCadastrar = document.getElementById("btnCadastrar");
const mensagem = document.getElementById("mensagem");

const EMAIL_ADMIN_PADRAO = "joelsonsouzaamorim@gmail.com";
const SENHA_ADMIN_PADRAO = "admin1234";

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `message ${tipo}`;
}

function obterListaSolicitacoes() {
  return JSON.parse(localStorage.getItem("solicitacoesAcesso")) || [];
}

function salvarListaSolicitacoes(lista) {
  localStorage.setItem("solicitacoesAcesso", JSON.stringify(lista));
}

function garantirAdminPadrao() {
  const listaSolicitacoes = obterListaSolicitacoes();

  const adminExistente = listaSolicitacoes.find(function (item) {
    return item.email && item.email.trim().toLowerCase() === EMAIL_ADMIN_PADRAO;
  });

  if (adminExistente) {
    return;
  }

  const adminPadrao = {
    id: 1,
    nome: "Administrador do Sistema",
    email: EMAIL_ADMIN_PADRAO,
    funcao: "Administrador(a)",
    status: "Aprovado",
    senhaProvisoria: "",
    senhaDefinitiva: SENHA_ADMIN_PADRAO,
    primeiroAcesso: false,
    dataSolicitacao: new Date().toLocaleDateString("pt-BR")
  };

  listaSolicitacoes.push(adminPadrao);
  salvarListaSolicitacoes(listaSolicitacoes);
}

garantirAdminPadrao();

if (btnCadastrar) {
  btnCadastrar.addEventListener("click", function () {
    window.location.href = "cadastro.html";
  });
}

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const senha = document.getElementById("senha").value.trim();

  if (!email || !senha) {
    mostrarMensagem("Informe e-mail e senha.", "error");
    return;
  }

  const listaSolicitacoes = obterListaSolicitacoes();

  const usuarioEncontrado = listaSolicitacoes.find(function (item) {
    return item.email.trim().toLowerCase() === email;
  });

  if (!usuarioEncontrado) {
    mostrarMensagem("E-mail não encontrado.", "error");
    return;
  }

  if (usuarioEncontrado.status !== "Aprovado") {
    mostrarMensagem("Seu acesso ainda não foi autorizado pelo administrador.", "info");
    return;
  }

  if (usuarioEncontrado.primeiroAcesso === true) {
    if (senha !== (usuarioEncontrado.senhaProvisoria || "").trim()) {
      mostrarMensagem("Senha temporária inválida.", "error");
      return;
    }

    localStorage.setItem("usuarioTrocaSenha", JSON.stringify(usuarioEncontrado));
    window.location.href = "alterar-senha.html";
    return;
  }

  if (senha !== (usuarioEncontrado.senhaDefinitiva || "").trim()) {
    mostrarMensagem("Senha inválida.", "error");
    return;
  }

  localStorage.setItem("usuarioLogado", JSON.stringify(usuarioEncontrado));
  window.location.href = "painel-planilhas.html";
});