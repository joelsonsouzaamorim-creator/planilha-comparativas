const STORAGE_PLANILHAS = "listaPlanilhasComparativas";
const STORAGE_ATUAL = "planilhaAtualId";

const elementos = {
  nomePlanilha: document.getElementById("nomePlanilha"),
  orgao: document.getElementById("orgao"),
  processo: document.getElementById("processo"),
  modalidade: document.getElementById("modalidade"),
  srp: document.getElementById("srp"),
  plPercentual: document.getElementById("plPercentual"),
  pregoeiro: document.getElementById("pregoeiro"),
  objeto: document.getElementById("objeto"),
  btnSalvar: document.getElementById("btnSalvar"),
  btnLimpar: document.getElementById("btnLimpar"),
  btnVoltar: document.getElementById("btnVoltar")
};

function obterPlanilhas() {
  const dados = localStorage.getItem(STORAGE_PLANILHAS);
  if (!dados) return [];

  try {
    const lista = JSON.parse(dados);
    return Array.isArray(lista) ? lista : [];
  } catch (error) {
    console.error("Erro ao ler planilhas:", error);
    return [];
  }
}

function salvarPlanilhas(lista) {
  localStorage.setItem(STORAGE_PLANILHAS, JSON.stringify(lista));
}

function limparFormulario() {
  elementos.nomePlanilha.value = "";
  elementos.orgao.value = "";
  elementos.processo.value = "";
  elementos.modalidade.value = "";
  elementos.srp.value = "NÃO";
  elementos.plPercentual.value = "5";
  elementos.pregoeiro.value = "";
  elementos.objeto.value = "";
}

function salvarPlanilha() {
  const nomePlanilha = elementos.nomePlanilha.value.trim();

  if (!nomePlanilha) {
    alert("Informe o nome da planilha.");
    elementos.nomePlanilha.focus();
    return;
  }

  const lista = obterPlanilhas();

  const novaPlanilha = {
    id: Date.now(),
    nomePlanilha,
    orgao: elementos.orgao.value.trim(),
    processo: elementos.processo.value.trim(),
    modalidade: elementos.modalidade.value.trim(),
    srp: elementos.srp.value,
    plPercentual: elementos.plPercentual.value.trim() || "5",
    pregoeiro: elementos.pregoeiro.value.trim(),
    objeto: elementos.objeto.value.trim(),
    itens: [],
    plManual: {},
    dataCriacao: new Date().toISOString()
  };

  lista.push(novaPlanilha);
  salvarPlanilhas(lista);
  localStorage.setItem(STORAGE_ATUAL, String(novaPlanilha.id));

  window.location.href = "planilha.html";
}

function voltarPainel() {
  window.location.href = "painel-planilhas.html";
}

elementos.btnSalvar.addEventListener("click", salvarPlanilha);
elementos.btnLimpar.addEventListener("click", limparFormulario);

if (elementos.btnVoltar) {
  elementos.btnVoltar.addEventListener("click", voltarPainel);
}