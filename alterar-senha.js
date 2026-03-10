const alterarSenhaForm = document.getElementById("alterarSenhaForm");
const mensagem = document.getElementById("mensagem");
const novaSenhaInput = document.getElementById("novaSenha");
const textoForca = document.getElementById("textoForca");
const nivelForca = document.getElementById("nivelForca");

const usuarioTrocaSenha = JSON.parse(localStorage.getItem("usuarioTrocaSenha"));

if (!usuarioTrocaSenha) {
  window.location.href = "index.html";
}

function exibirMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `message ${tipo}`;
}

function avaliarForcaSenha(senha) {
  let pontos = 0;

  if (senha.length >= 6) pontos++;
  if (/[A-Z]/.test(senha)) pontos++;
  if (/[a-z]/.test(senha)) pontos++;
  if (/[0-9]/.test(senha)) pontos++;
  if (/[^A-Za-z0-9]/.test(senha)) pontos++;

  if (senha.length === 0) {
    return "";
  }

  if (pontos <= 2) {
    return "fraca";
  }

  if (pontos <= 4) {
    return "media";
  }

  return "forte";
}

novaSenhaInput.addEventListener("input", function () {
  const senha = novaSenhaInput.value;
  const nivel = avaliarForcaSenha(senha);

  nivelForca.className = "nivel";

  if (!nivel) {
    textoForca.textContent = "Força da senha: -";
    return;
  }

  nivelForca.classList.add(nivel);

  if (nivel === "fraca") {
    textoForca.textContent = "Força da senha: Fraca";
  } else if (nivel === "media") {
    textoForca.textContent = "Força da senha: Média";
  } else {
    textoForca.textContent = "Força da senha: Forte";
  }
});

alterarSenhaForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const novaSenha = document.getElementById("novaSenha").value.trim();
  const confirmarSenha = document.getElementById("confirmarSenha").value.trim();

  if (!email || !novaSenha || !confirmarSenha) {
    exibirMensagem("Preencha todos os campos.", "error");
    return;
  }

  if (email !== usuarioTrocaSenha.email.toLowerCase()) {
    exibirMensagem("O e-mail informado não corresponde ao cadastro aprovado.", "error");
    return;
  }

  if (novaSenha !== confirmarSenha) {
    exibirMensagem("As senhas não coincidem.", "error");
    return;
  }

  if (avaliarForcaSenha(novaSenha) === "fraca") {
    exibirMensagem("A senha está fraca. Escolha uma senha mais segura.", "error");
    return;
  }

  const listaSolicitacoes = JSON.parse(localStorage.getItem("solicitacoesAcesso")) || [];

  const listaAtualizada = listaSolicitacoes.map(function (item) {
    if (item.id === usuarioTrocaSenha.id) {
      return {
        ...item,
        senhaDefinitiva: novaSenha,
        senhaProvisoria: "",
        primeiroAcesso: false
      };
    }

    return item;
  });

  const usuarioAtualizado = listaAtualizada.find(function (item) {
    return item.id === usuarioTrocaSenha.id;
  });

  localStorage.setItem("solicitacoesAcesso", JSON.stringify(listaAtualizada));
  localStorage.setItem("usuarioLogado", JSON.stringify(usuarioAtualizado));
  localStorage.removeItem("usuarioTrocaSenha");

  exibirMensagem("Senha alterada com sucesso.", "success");

  setTimeout(function () {
    window.location.href = "painel-planilhas.html";
  }, 1200);
});