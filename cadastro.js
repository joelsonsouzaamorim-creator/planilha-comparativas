const cadastroForm = document.getElementById("cadastroForm");
const mensagem = document.getElementById("mensagem");
const btnVoltar = document.getElementById("btnVoltar");

const EMAIL_ADMIN_PADRAO = "joelsonsouzaamorim@gmail.com";
const SENHA_ADMIN_PADRAO = "admin1234";

function exibirMensagem(texto, tipo) {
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

cadastroForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const funcao = document.getElementById("funcao").value;

  if (!nome || !email || !funcao) {
    exibirMensagem("Preencha todos os campos.", "error");
    return;
  }

  const listaSolicitacoes = obterListaSolicitacoes();

  const emailJaExiste = listaSolicitacoes.some(function (item) {
    return item.email.trim().toLowerCase() === email;
  });

  if (emailJaExiste) {
    exibirMensagem("Já existe uma solicitação com esse e-mail.", "error");
    return;
  }

  const novaSolicitacao = {
    id: Date.now(),
    nome: nome,
    email: email,
    funcao: funcao,
    status: "Pendente",
    senhaProvisoria: "",
    senhaDefinitiva: "",
    primeiroAcesso: true,
    dataSolicitacao: new Date().toLocaleDateString("pt-BR")
  };

  listaSolicitacoes.push(novaSolicitacao);
  salvarListaSolicitacoes(listaSolicitacoes);

  exibirMensagem("Solicitação enviada com sucesso. Aguarde a autorização do administrador.", "success");
  cadastroForm.reset();
});

btnVoltar.addEventListener("click", function () {
  window.location.href = "index.html";
});