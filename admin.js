const listaSolicitacoesEl = document.getElementById("listaSolicitacoes");
const menuItens = document.querySelectorAll(".menu-item");

const perfilBotao = document.getElementById("perfilBotao");
const perfilMenu = document.getElementById("perfilMenu");
const nomeUsuarioLogado = document.getElementById("nomeUsuarioLogado");
const funcaoUsuarioLogado = document.getElementById("funcaoUsuarioLogado");
const perfilAvatar = document.getElementById("perfilAvatar");
const menuNomeUsuario = document.getElementById("menuNomeUsuario");
const menuFuncaoAtual = document.getElementById("menuFuncaoAtual");
const blocoTrocarPerfil = document.getElementById("blocoTrocarPerfil");
const btnSair = document.getElementById("btnSair");

let filtroAtual = "todos";

const SENHA_ADM = "admin1234";
const EMAIL_ADMIN_PADRAO = "joelsonsouzaamorim@gmail.com";
const SENHA_ADMIN_PADRAO = "admin1234";

function obterListaSolicitacoes() {
  return JSON.parse(localStorage.getItem("solicitacoesAcesso")) || [];
}

function salvarListaSolicitacoes(lista) {
  localStorage.setItem("solicitacoesAcesso", JSON.stringify(lista));
}

function obterUsuarioLogado() {
  return JSON.parse(localStorage.getItem("usuarioLogado")) || null;
}

function salvarUsuarioLogado(usuario) {
  localStorage.setItem("usuarioLogado", JSON.stringify(usuario));
}

function obterFuncoesUsuario(usuario) {
  if (Array.isArray(usuario.funcoes) && usuario.funcoes.length > 0) {
    return usuario.funcoes;
  }

  if (usuario.funcao) {
    return [usuario.funcao];
  }

  return [];
}

function garantirAdminPadrao() {
  const listaSolicitacoes = obterListaSolicitacoes();

  const adminExistente = listaSolicitacoes.find(function (item) {
    return item.email && item.email.trim().toLowerCase() === EMAIL_ADMIN_PADRAO;
  });

  if (adminExistente) {
    const listaAtualizada = listaSolicitacoes.map(function (item) {
      if (item.email.trim().toLowerCase() === EMAIL_ADMIN_PADRAO) {
        return {
          ...item,
          nome: item.nome || "Joelson Souza",
          funcao: "Administrador(a)",
          funcoes: ["Pregoeiro(a)", "Administrador(a)"],
          status: "Aprovado",
          senhaDefinitiva: item.senhaDefinitiva || SENHA_ADMIN_PADRAO,
          primeiroAcesso: false
        };
      }

      return item;
    });

    salvarListaSolicitacoes(listaAtualizada);
    return;
  }

  const adminPadrao = {
    id: 1,
    nome: "Joelson Souza",
    email: EMAIL_ADMIN_PADRAO,
    funcao: "Administrador(a)",
    funcoes: ["Pregoeiro(a)", "Administrador(a)"],
    status: "Aprovado",
    senhaProvisoria: "",
    senhaDefinitiva: SENHA_ADMIN_PADRAO,
    primeiroAcesso: false,
    dataSolicitacao: new Date().toLocaleDateString("pt-BR")
  };

  listaSolicitacoes.push(adminPadrao);
  salvarListaSolicitacoes(listaSolicitacoes);
}

function preencherPerfil() {
  const usuario = obterUsuarioLogado();

  if (!usuario) {
    window.location.href = "index.html";
    return;
  }

  const nome = String(usuario.nome || usuario.email || "Usuário").trim();
  const perfilAtual = usuario.perfilAtual || "Administrador(a)";
  const funcoes = obterFuncoesUsuario(usuario);

  nomeUsuarioLogado.textContent = nome;
  funcaoUsuarioLogado.textContent = perfilAtual;
  menuNomeUsuario.textContent = nome;
  menuFuncaoAtual.textContent = perfilAtual;
  perfilAvatar.textContent = nome.charAt(0).toUpperCase();

  blocoTrocarPerfil.innerHTML = "";

  if (funcoes.length > 1) {
    const titulo = document.createElement("div");
    titulo.className = "perfil-menu-titulo";
    titulo.textContent = "Trocar perfil";
    blocoTrocarPerfil.appendChild(titulo);

    funcoes.forEach(function (funcao) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "perfil-menu-item";

      if (funcao === perfilAtual) {
        botao.classList.add("ativo");
      }

      botao.textContent = funcao;

      botao.addEventListener("click", function () {
        trocarPerfil(funcao);
      });

      blocoTrocarPerfil.appendChild(botao);
    });
  }
}

function trocarPerfil(funcao) {
  const usuario = obterUsuarioLogado();

  if (!usuario) {
    window.location.href = "index.html";
    return;
  }

  usuario.perfilAtual = funcao;
  salvarUsuarioLogado(usuario);

  if (funcao === "Pregoeiro(a)") {
    window.location.href = "painel-planilhas.html";
    return;
  }

  window.location.href = "admin.html";
}

function sairSistema() {
  localStorage.removeItem("usuarioLogado");
  window.location.href = "index.html";
}

function gerarSenhaProvisoria() {
  const numero = Math.floor(1000 + Math.random() * 9000);
  return `NOVA${numero}`;
}

function obterClasseStatus(status) {
  if (status === "Aprovado") return "aprovado";
  if (status === "Rejeitado") return "rejeitado";
  return "pendente";
}

function filtrarLista(lista, filtro) {
  if (filtro === "pendente") {
    return lista.filter(function (item) {
      return item.status === "Pendente";
    });
  }

  if (filtro === "aprovado") {
    return lista.filter(function (item) {
      return item.status === "Aprovado";
    });
  }

  if (filtro === "rejeitado") {
    return lista.filter(function (item) {
      return item.status === "Rejeitado";
    });
  }

  return lista;
}

function solicitarSenhaAdm() {
  const senhaInformada = prompt("Informe a senha do administrador:");

  if (senhaInformada === null) {
    return false;
  }

  if (senhaInformada.trim() !== SENHA_ADM) {
    alert("Senha do administrador inválida.");
    return false;
  }

  return true;
}

function montarBotoesAcao(item) {
  if (item.status === "Pendente") {
    return `
      <button class="btn btn-aprovar" onclick="aprovarSolicitacao(${item.id})">Aprovar</button>
      <button class="btn btn-rejeitar" onclick="rejeitarSolicitacao(${item.id})">Reprovar</button>
    `;
  }

  if (item.status === "Aprovado") {
    return `
      <button class="btn btn-redefinir" onclick="redefinirSenha(${item.id})">Redefinir senha</button>
    `;
  }

  return "";
}

function carregarSolicitacoes() {
  const listaSolicitacoes = obterListaSolicitacoes();
  const listaFiltrada = filtrarLista(listaSolicitacoes, filtroAtual);

  listaSolicitacoesEl.innerHTML = "";

  if (listaFiltrada.length === 0) {
    listaSolicitacoesEl.innerHTML = `
      <div class="vazio">Nenhum usuário encontrado nesta categoria.</div>
    `;
    return;
  }

  listaFiltrada.forEach(function (item) {
    const card = document.createElement("div");
    card.className = "card";

    const classeStatus = obterClasseStatus(item.status);

    card.innerHTML = `
      <div class="card-topo">
        <div>
          <h2>${item.nome}</h2>
          <p><strong>E-mail:</strong> ${item.email}</p>
          <p><strong>Função:</strong> ${Array.isArray(item.funcoes) ? item.funcoes.join(" / ") : item.funcao}</p>
          <p><strong>Solicitado em:</strong> ${item.dataSolicitacao}</p>
        </div>
        <span class="status ${classeStatus}">${item.status}</span>
      </div>

      ${
        item.senhaProvisoria
          ? `<div class="senha-box">Senha temporária atual: ${item.senhaProvisoria}</div>`
          : ""
      }

      <div class="actions">
        ${montarBotoesAcao(item)}
      </div>
    `;

    listaSolicitacoesEl.appendChild(card);
  });
}

function aprovarSolicitacao(id) {
  if (!solicitarSenhaAdm()) {
    return;
  }

  const listaSolicitacoes = obterListaSolicitacoes();

  const listaAtualizada = listaSolicitacoes.map(function (item) {
    if (item.id === id) {
      return {
        ...item,
        status: "Aprovado",
        senhaProvisoria: item.senhaProvisoria || gerarSenhaProvisoria(),
        senhaDefinitiva: "",
        primeiroAcesso: true
      };
    }

    return item;
  });

  salvarListaSolicitacoes(listaAtualizada);
  carregarSolicitacoes();

  const usuarioAprovado = listaAtualizada.find(function (item) {
    return item.id === id;
  });

  if (usuarioAprovado) {
    alert(
      `Usuário aprovado com sucesso.\n\nSenha temporária encaminhada: ${usuarioAprovado.senhaProvisoria}`
    );
  }
}

function rejeitarSolicitacao(id) {
  if (!solicitarSenhaAdm()) {
    return;
  }

  const listaSolicitacoes = obterListaSolicitacoes();

  const listaAtualizada = listaSolicitacoes.map(function (item) {
    if (item.id === id) {
      return {
        ...item,
        status: "Rejeitado"
      };
    }

    return item;
  });

  salvarListaSolicitacoes(listaAtualizada);
  carregarSolicitacoes();

  alert("Solicitação reprovada com sucesso.");
}

function redefinirSenha(id) {
  if (!solicitarSenhaAdm()) {
    return;
  }

  const listaSolicitacoes = obterListaSolicitacoes();

  const listaAtualizada = listaSolicitacoes.map(function (item) {
    if (item.id === id) {
      return {
        ...item,
        status: "Aprovado",
        senhaProvisoria: gerarSenhaProvisoria(),
        senhaDefinitiva: "",
        primeiroAcesso: true
      };
    }

    return item;
  });

  salvarListaSolicitacoes(listaAtualizada);
  carregarSolicitacoes();

  const usuarioAtualizado = listaAtualizada.find(function (item) {
    return item.id === id;
  });

  if (usuarioAtualizado) {
    alert(
      `Senha redefinida com sucesso.\n\nNova senha temporária encaminhada: ${usuarioAtualizado.senhaProvisoria}`
    );
  }
}

menuItens.forEach(function (item) {
  item.addEventListener("click", function () {
    menuItens.forEach(function (botao) {
      botao.classList.remove("active");
    });

    item.classList.add("active");
    filtroAtual = item.dataset.filtro;
    carregarSolicitacoes();
  });
});

if (perfilBotao) {
  perfilBotao.addEventListener("click", function () {
    perfilMenu.classList.toggle("ativo");
  });
}

document.addEventListener("click", function (event) {
  if (!perfilBotao.contains(event.target) && !perfilMenu.contains(event.target)) {
    perfilMenu.classList.remove("ativo");
  }
});

if (btnSair) {
  btnSair.addEventListener("click", sairSistema);
}

garantirAdminPadrao();
preencherPerfil();
carregarSolicitacoes();