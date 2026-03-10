const listaSolicitacoesEl = document.getElementById("listaSolicitacoes");
const menuItens = document.querySelectorAll(".menu-item");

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
          <p><strong>Função:</strong> ${item.funcao}</p>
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

garantirAdminPadrao();
carregarSolicitacoes();