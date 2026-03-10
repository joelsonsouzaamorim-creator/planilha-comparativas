const STORAGE_PLANILHAS = "listaPlanilhasComparativas";
const STORAGE_ATUAL = "planilhaAtualId";

const btnAdicionar = document.getElementById("btnAdicionar");
const btnExemplo = document.getElementById("btnExemplo");
const btnExportarCsv = document.getElementById("btnExportar");
const btnExportarPdf = document.getElementById("btnExportarPdf");
const btnLimpar = document.getElementById("btnLimpar");

const orgao = document.getElementById("orgao");
const processo = document.getElementById("processo");
const srp = document.getElementById("srp");
const modalidade = document.getElementById("modalidade");
const plPercentual = document.getElementById("plPercentual");
const pregoeiro = document.getElementById("pregoeiro");
const objeto = document.getElementById("objeto");

const modoCadastro = document.getElementById("modoCadastro");
const grupoNome = document.getElementById("grupoNome");
const quantidadeItens = document.getElementById("quantidadeItens");

const corpoTabela = document.getElementById("corpoTabela");
const corpoSintetico = document.getElementById("corpoSintetico");

const metaItens = document.getElementById("metaItens");
const metaLicitado = document.getElementById("metaLicitado");
const metaClassificado = document.getElementById("metaClassificado");
const metaDiferenca = document.getElementById("metaDiferenca");

const totalLicitado = document.getElementById("totalLicitado");
const totalClassificado = document.getElementById("totalClassificado");

const sintTotalGanho = document.getElementById("sintTotalGanho");
const sintTotalPL = document.getElementById("sintTotalPL");
const sintTotalPLLimite = document.getElementById("sintTotalPLLimite");
const sintTotalLimiteCompras = document.getElementById("sintTotalLimiteCompras");

let linhas = [];
let planilhaAtual = null;

function formatarMoeda(valor) {
  const numero = Number(valor || 0);
  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function numeroSeguro(valor) {
  const numero = parseFloat(String(valor || 0).replace(",", "."));
  return isNaN(numero) ? 0 : numero;
}

function percentualDiferenca(totalCotado, totalMenor) {
  if (!totalMenor || totalMenor <= 0) {
    return 0;
  }

  return ((totalCotado - totalMenor) / totalMenor) * 100;
}

function obterPlanilhas() {
  const dados = localStorage.getItem(STORAGE_PLANILHAS);

  if (!dados) {
    return [];
  }

  try {
    const lista = JSON.parse(dados);
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    console.error("Erro ao ler planilhas:", erro);
    return [];
  }
}

function salvarPlanilhas(lista) {
  localStorage.setItem(STORAGE_PLANILHAS, JSON.stringify(lista));
}

function obterPlanilhaAtualId() {
  return localStorage.getItem(STORAGE_ATUAL);
}

function buscarPlanilhaPorId(id) {
  const lista = obterPlanilhas();

  return lista.find(function (item) {
    return String(item.id) === String(id);
  }) || null;
}

function preencherCabecalho(planilha) {
  if (!planilha) {
    return;
  }

  orgao.value = planilha.orgao || "";
  processo.value = planilha.processo || "";
  modalidade.value = planilha.modalidade || "";
  srp.value = planilha.srp || "NÃO";
  plPercentual.value = planilha.plPercentual || "5";
  pregoeiro.value = planilha.pregoeiro || "";
  objeto.value = planilha.objeto || "";
}

function carregarPlanilhaAtual() {
  const id = obterPlanilhaAtualId();

  if (!id) {
    return;
  }

  const planilha = buscarPlanilhaPorId(id);

  if (!planilha) {
    return;
  }

  planilhaAtual = planilha;
  preencherCabecalho(planilha);

  linhas = Array.isArray(planilha.itens) ? planilha.itens : [];
}

function salvarPlanilhaAtual() {
  const id = obterPlanilhaAtualId();

  if (!id) {
    return;
  }

  const lista = obterPlanilhas();

  const listaAtualizada = lista.map(function (item) {
    if (String(item.id) !== String(id)) {
      return item;
    }

    return {
      ...item,
      orgao: orgao.value.trim(),
      processo: processo.value.trim(),
      modalidade: modalidade.value.trim(),
      srp: srp.value,
      plPercentual: plPercentual.value.trim() || "5",
      pregoeiro: pregoeiro.value.trim(),
      objeto: objeto.value.trim(),
      itens: linhas
    };
  });

  salvarPlanilhas(listaAtualizada);
}

function adicionarItens() {
  const qtd = Math.max(1, parseInt(quantidadeItens.value, 10) || 1);
  const modo = modoCadastro.value;
  const grupo = grupoNome.value.trim();
  const proximoNumeroBase = linhas.length + 1;

  for (let i = 0; i < qtd; i++) {
    const numeroItem = proximoNumeroBase + i;

    linhas.push({
      id: Date.now() + i + Math.floor(Math.random() * 1000),
      modoCadastro: modo,
      grupo: modo === "grupo" ? (grupo || `Grupo ${numeroItem}`) : "",
      item: numeroItem,
      discriminacao: "",
      empresaVencedora: "",
      und: "",
      qtd: 0,
      unitCotado: 0,
      totalCotado: 0,
      unitMenorPreco: 0,
      totalMenorPreco: 0,
      percentual: 0
    });
  }

  salvarPlanilhaAtual();
  renderizarTabela();
  renderizarMapaSintetico();
  atualizarResumo();
}

function excluirLinha(id) {
  linhas = linhas.filter(function (linha) {
    return linha.id !== id;
  });

  salvarPlanilhaAtual();
  renderizarTabela();
  renderizarMapaSintetico();
  atualizarResumo();
}

function atualizarCampo(id, campo, valor) {
  linhas = linhas.map(function (linha) {
    if (linha.id !== id) {
      return linha;
    }

    const linhaAtualizada = { ...linha };

    if (["qtd", "unitCotado", "totalCotado", "unitMenorPreco", "totalMenorPreco"].includes(campo)) {
      linhaAtualizada[campo] = numeroSeguro(valor);
    } else {
      linhaAtualizada[campo] = valor;
    }

    if (campo === "qtd" || campo === "unitCotado") {
      linhaAtualizada.totalCotado = numeroSeguro(linhaAtualizada.qtd) * numeroSeguro(linhaAtualizada.unitCotado);
    }

    if (campo === "qtd" || campo === "unitMenorPreco") {
      linhaAtualizada.totalMenorPreco = numeroSeguro(linhaAtualizada.qtd) * numeroSeguro(linhaAtualizada.unitMenorPreco);
    }

    linhaAtualizada.percentual = percentualDiferenca(
      linhaAtualizada.totalCotado,
      linhaAtualizada.totalMenorPreco
    );

    return linhaAtualizada;
  });

  salvarPlanilhaAtual();
  renderizarTabela();
  renderizarMapaSintetico();
  atualizarResumo();
}

function renderizarTabela() {
  if (linhas.length === 0) {
    corpoTabela.innerHTML = `
      <tr>
        <td colspan="11" class="empty">Nenhum item cadastrado.</td>
      </tr>
    `;
    return;
  }

  corpoTabela.innerHTML = "";

  linhas.forEach(function (linha) {
    const destaqueLinha = linha.percentual <= numeroSeguro(plPercentual.value) ? "highlight" : "";
    const unitMenorMaior = numeroSeguro(linha.unitMenorPreco) > numeroSeguro(linha.unitCotado);

    const tr = document.createElement("tr");
    tr.className = destaqueLinha;

    tr.innerHTML = `
      <td>
        <input class="input-small" value="${linha.item}" onchange="atualizarCampo(${linha.id}, 'item', this.value)" />
      </td>
      <td class="quebra-texto">
        <input class="campo-quebra" value="${linha.discriminacao}" onchange="atualizarCampo(${linha.id}, 'discriminacao', this.value)" />
      </td>
      <td class="quebra-texto">
        <input class="campo-quebra" value="${linha.empresaVencedora}" onchange="atualizarCampo(${linha.id}, 'empresaVencedora', this.value)" />
      </td>
      <td>
        <input class="input-small" value="${linha.und}" onchange="atualizarCampo(${linha.id}, 'und', this.value)" />
      </td>
      <td>
        <input class="input-small" type="number" value="${linha.qtd}" onchange="atualizarCampo(${linha.id}, 'qtd', this.value)" />
      </td>
      <td>
        <input type="number" step="0.01" value="${linha.unitCotado}" onchange="atualizarCampo(${linha.id}, 'unitCotado', this.value)" />
      </td>
      <td>${formatarMoeda(linha.totalCotado)}</td>
      <td>
        <input
          class="${unitMenorMaior ? "campo-alerta" : ""}"
          type="number"
          step="0.01"
          value="${linha.unitMenorPreco}"
          onchange="atualizarCampo(${linha.id}, 'unitMenorPreco', this.value)"
        />
      </td>
      <td>${formatarMoeda(linha.totalMenorPreco)}</td>
      <td>${linha.percentual.toFixed(2)}%</td>
      <td>
        <button class="btn-danger" type="button" onclick="excluirLinha(${linha.id})">Excluir</button>
      </td>
    `;

    corpoTabela.appendChild(tr);
  });
}

function renderizarMapaSintetico() {
  const percentualLimite = numeroSeguro(plPercentual.value);
  const agrupado = {};

  linhas.forEach(function (linha) {
    const empresa = String(linha.empresaVencedora || "").trim();

    if (!empresa) {
      return;
    }

    if (!agrupado[empresa]) {
      agrupado[empresa] = {
        empresa: empresa,
        valorTotalGanho: 0
      };
    }

    agrupado[empresa].valorTotalGanho += numeroSeguro(linha.totalCotado);
  });

  const empresas = Object.values(agrupado);

  if (empresas.length === 0) {
    corpoSintetico.innerHTML = `
      <tr>
        <td colspan="6" class="empty"></td>
      </tr>
    `;
    return;
  }

  corpoSintetico.innerHTML = "";

  empresas.forEach(function (item) {
    const plManual = item.valorTotalGanho * (percentualLimite / 100);
    const limiteCompras = item.valorTotalGanho + plManual;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.empresa}</td>
      <td class="right">${formatarMoeda(item.valorTotalGanho)}</td>
      <td class="right">${formatarMoeda(plManual)}</td>
      <td class="right">${percentualLimite.toFixed(2)}%</td>
      <td class="center"><span class="badge-ok">OK</span></td>
      <td class="right">${formatarMoeda(limiteCompras)}</td>
    `;

    corpoSintetico.appendChild(tr);
  });
}

function atualizarResumo() {
  const totalCotadoGeral = linhas.reduce(function (total, linha) {
    return total + numeroSeguro(linha.totalCotado);
  }, 0);

  const totalMenorGeral = linhas.reduce(function (total, linha) {
    return total + numeroSeguro(linha.totalMenorPreco);
  }, 0);

  const diferenca = totalCotadoGeral - totalMenorGeral;
  const percentualLimite = numeroSeguro(plPercentual.value);

  const agrupado = {};

  linhas.forEach(function (linha) {
    const empresa = String(linha.empresaVencedora || "").trim();

    if (!empresa) {
      return;
    }

    if (!agrupado[empresa]) {
      agrupado[empresa] = 0;
    }

    agrupado[empresa] += numeroSeguro(linha.totalCotado);
  });

  const empresas = Object.values(agrupado);

  const totalPL = empresas.reduce(function (total, valor) {
    return total + (valor * (percentualLimite / 100));
  }, 0);

  const totalLimiteCompras = empresas.reduce(function (total, valor) {
    return total + valor + (valor * (percentualLimite / 100));
  }, 0);

  if (metaItens) metaItens.textContent = String(linhas.length);
  if (metaLicitado) metaLicitado.textContent = formatarMoeda(totalCotadoGeral);
  if (metaClassificado) metaClassificado.textContent = formatarMoeda(totalMenorGeral);
  if (metaDiferenca) metaDiferenca.textContent = formatarMoeda(diferenca);

  if (totalLicitado) totalLicitado.textContent = formatarMoeda(totalCotadoGeral);
  if (totalClassificado) totalClassificado.textContent = formatarMoeda(totalMenorGeral);

  if (sintTotalGanho) sintTotalGanho.textContent = formatarMoeda(empresas.reduce(function (a, b) { return a + b; }, 0));
  if (sintTotalPL) sintTotalPL.textContent = formatarMoeda(totalPL);
  if (sintTotalPLLimite) sintTotalPLLimite.textContent = `${percentualLimite.toFixed(2)}%`;
  if (sintTotalLimiteCompras) sintTotalLimiteCompras.textContent = formatarMoeda(totalLimiteCompras);
}

function carregarExemplo() {
  orgao.value = "Secretaria Exemplo";
  processo.value = "000123/2026";
  srp.value = "SIM";
  modalidade.value = "Pregão Eletrônico";
  plPercentual.value = 5;
  pregoeiro.value = "Joelson Souza";
  objeto.value = "Aquisição de materiais para atendimento das demandas administrativas.";

  linhas = [
    {
      id: 1,
      modoCadastro: "item",
      grupo: "",
      item: 1,
      discriminacao: "Papel A4 para expediente administrativo e uso interno em setores diversos",
      empresaVencedora: "EMPRESA ALFA LTDA",
      und: "CX",
      qtd: 10,
      unitCotado: 240,
      totalCotado: 2400,
      unitMenorPreco: 230,
      totalMenorPreco: 2300,
      percentual: percentualDiferenca(2400, 2300)
    },
    {
      id: 2,
      modoCadastro: "item",
      grupo: "",
      item: 2,
      discriminacao: "Caneta azul esferográfica para uso administrativo contínuo",
      empresaVencedora: "",
      und: "UND",
      qtd: 100,
      unitCotado: 2.1,
      totalCotado: 210,
      unitMenorPreco: 2.5,
      totalMenorPreco: 250,
      percentual: percentualDiferenca(210, 250)
    }
  ];

  salvarPlanilhaAtual();
  renderizarTabela();
  renderizarMapaSintetico();
  atualizarResumo();
}

function exportarCsv() {
  if (linhas.length === 0) {
    alert("Não há dados para exportar.");
    return;
  }

  const cabecalho = [
    "ITEM",
    "DISCRIMINAÇÃO",
    "EMPRESA VENCEDORA",
    "UND",
    "QTD",
    "UNIT COTADO",
    "TOTAL COTADO",
    "UNIT MENOR PREÇO",
    "TOTAL MENOR PREÇO",
    "%"
  ];

  const linhasCsv = linhas.map(function (linha) {
    return [
      linha.item,
      linha.discriminacao,
      linha.empresaVencedora,
      linha.und,
      linha.qtd,
      linha.unitCotado,
      linha.totalCotado,
      linha.unitMenorPreco,
      linha.totalMenorPreco,
      linha.percentual.toFixed(2) + "%"
    ].join(";");
  });

  const conteudo = [cabecalho.join(";"), ...linhasCsv].join("\n");
  const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "planilha-comparativa.csv";
  link.click();

  URL.revokeObjectURL(url);
}

function exportarPdf() {
  window.print();
}

function limparTudo() {
  const confirmar = confirm("Deseja realmente limpar todos os itens da planilha?");

  if (!confirmar) {
    return;
  }

  linhas = [];
  salvarPlanilhaAtual();
  renderizarTabela();
  renderizarMapaSintetico();
  atualizarResumo();
}

btnAdicionar.addEventListener("click", adicionarItens);
btnExemplo.addEventListener("click", carregarExemplo);
btnExportarCsv.addEventListener("click", exportarCsv);
btnExportarPdf.addEventListener("click", exportarPdf);
btnLimpar.addEventListener("click", limparTudo);

orgao.addEventListener("change", salvarPlanilhaAtual);
processo.addEventListener("change", salvarPlanilhaAtual);
modalidade.addEventListener("change", salvarPlanilhaAtual);
srp.addEventListener("change", salvarPlanilhaAtual);
plPercentual.addEventListener("change", function () {
  salvarPlanilhaAtual();
  renderizarTabela();
  renderizarMapaSintetico();
  atualizarResumo();
});
pregoeeiro.addEventListener("change", salvarPlanilhaAtual);
objeto.addEventListener("change", salvarPlanilhaAtual);

window.atualizarCampo = atualizarCampo;
window.excluirLinha = excluirLinha;

carregarPlanilhaAtual();
renderizarTabela();
renderizarMapaSintetico();
atualizarResumo();