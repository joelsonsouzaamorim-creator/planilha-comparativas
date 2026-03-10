const STORAGE_PLANILHAS = "listaPlanilhasComparativas";
const STORAGE_ATUAL = "planilhaAtualId";
const STORAGE_USUARIO = "usuarioLogado";

const corpoPlanilhas = document.getElementById("corpoPlanilhas");
const estadoVazio = document.getElementById("estadoVazio");
const blocoTabela = document.getElementById("blocoTabela");

const btnCadastrarTopo = document.getElementById("btnCadastrarTopo");
const btnCadastrarMenu = document.getElementById("btnCadastrarMenu");
const btnAtualizar = document.getElementById("btnAtualizar");

const nomeUsuarioLogado = document.getElementById("nomeUsuarioLogado");
const perfilAvatar = document.getElementById("perfilAvatar");

function obterPlanilhas() {
  const dados = localStorage.getItem(STORAGE_PLANILHAS);

  if (!dados) return [];

  try {
    const lista = JSON.parse(dados);
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    console.error("Erro ao ler planilhas:", erro);
    return [];
  }
}

function obterUsuarioLogado() {
  const dados = localStorage.getItem(STORAGE_USUARIO);

  if (!dados) {
    return null;
  }

  try {
    return JSON.parse(dados);
  } catch (erro) {
    console.error("Erro ao ler usuário logado:", erro);
    return null;
  }
}

function preencherUsuarioLogado() {
  const usuario = obterUsuarioLogado();

  if (!usuario) {
    nomeUsuarioLogado.textContent = "Usuário";
    perfilAvatar.textContent = "U";
    return;
  }

  const nome = (usuario.nome || usuario.email || "Usuário").trim();
  nomeUsuarioLogado.textContent = nome;
  perfilAvatar.textContent = nome.charAt(0).toUpperCase();
}

function formatarData(dataISO) {
  if (!dataISO) return "-";

  const data = new Date(dataISO);

  return data.toLocaleDateString("pt-BR");
}

function abrirPlanilha(id) {
  localStorage.setItem(STORAGE_ATUAL, String(id));
  window.location.href = "planilha.html";
}

function renderizarTabela(lista) {
  corpoPlanilhas.innerHTML = "";

  lista.forEach(function (planilha) {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td class="col-nome">${planilha.nomePlanilha || "-"}</td>
      <td>${planilha.processo || "-"}</td>
      <td>${planilha.orgao || "-"}</td>
      <td>${planilha.modalidade || "-"}</td>
      <td class="col-data">${formatarData(planilha.dataCriacao)}</td>
      <td class="acoes">
        <button class="btn-success" onclick="abrirPlanilha(${planilha.id})">
          Abrir
        </button>
      </td>
    `;

    corpoPlanilhas.appendChild(tr);
  });
}

function carregarPlanilhas() {
  const lista = obterPlanilhas();

  if (lista.length === 0) {
    estadoVazio.style.display = "block";
    blocoTabela.style.display = "none";
    return;
  }

  estadoVazio.style.display = "none";
  blocoTabela.style.display = "block";

  renderizarTabela(lista);
}

function irParaCadastroPlanilha() {
  window.location.href = "cadastro-planilha.html";
}

btnCadastrarTopo.addEventListener("click", irParaCadastroPlanilha);
btnCadastrarMenu.addEventListener("click", irParaCadastroPlanilha);
btnAtualizar.addEventListener("click", carregarPlanilhas);

window.abrirPlanilha = abrirPlanilha;

preencherUsuarioLogado();
carregarPlanilhas();