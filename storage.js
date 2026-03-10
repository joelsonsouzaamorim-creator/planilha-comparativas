const STORAGE_KEY_PLANILHA = "planilhaComparativaAtual";

function salvarPlanilhaNoStorage(dados) {
  localStorage.setItem(STORAGE_KEY_PLANILHA, JSON.stringify(dados));
}

function carregarPlanilhaDoStorage() {
  const dados = localStorage.getItem(STORAGE_KEY_PLANILHA);

  if (!dados) {
    return null;
  }

  try {
    return JSON.parse(dados);
  } catch (erro) {
    return null;
  }
}