let medicos = [];

// 1. CARREGAR CSV
fetch("dadosmedico.csv")
  .then(resposta => resposta.text())
  .then(texto => {

    const linhas = texto.split("\n");
    linhas.shift(); // remove o cabeçalho

    medicos = linhas
      .filter(l => l.trim() !== "")
      .map(linha => {
        const colunas = linha.split(";");

        return {
          local: colunas[0]?.trim(),
          medico: colunas[3]?.trim(),
          especialidade: colunas[4]?.trim(),
          dia: colunas[5]?.trim(),
          periodo: colunas[6]?.trim(),
          entrada: colunas[7]?.trim(),
          saida: colunas[8]?.trim(),
          status: colunas[9]?.trim() // LÊ A COLUNA DE STATUS DA ESCALA
        };
      });

    // mostra a tabela inicial com todos os dados
    mostrarTabela(medicos);

    // preenche as opções dos seletores de filtro
    preencherFiltros();
  })
  .catch(erro => console.error("Erro ao carregar CSV:", erro));


// 2. MOSTRAR TABELA COM SELO DE ATUALIZAÇÃO
function mostrarTabela(lista) {
  const tbody = document.querySelector("#resultado tbody");
  tbody.innerHTML = "";

  lista.forEach(item => {
    // Define a cor do selo (verde para Dezembro, laranja para Junho)
    const isAtualizado = item.status && item.status.includes("Dezembro");
    const badgeClass = isAtualizado ? "status-atualizado" : "status-desatualizado";

    tbody.innerHTML += `
      <tr>
        <td>${item.local}</td>
        <td>${item.medico}</td>
        <td>${item.especialidade}</td>
        <td>${item.dia}</td>
        <td>${item.periodo}</td>
        <td>${item.entrada} - ${item.saida}</td>
        <td><span class="${badgeClass}">${item.status || 'Junho 2026 (Desatualizado)'}</span></td>
      </tr>
    `;
  });
}


// 3. PREENCHER FILTROS (ORGANIZADOS E ORDENADOS CRONOLOGICAMENTE)
function preencherFiltros() {

  // Listas de ordem cronológica personalizada
  const ordemDias = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
  const ordemPeriodos = ["Manhã", "Tarde", "Noite"];

  // Locais e Especialidades em ordem alfabética
  const locais = [...new Set(medicos.map(m => m.local))].filter(Boolean).sort();
  const especialidades = [...new Set(medicos.map(m => m.especialidade))].filter(Boolean).sort();

  // Dias da Semana ordenados de Segunda a Domingo
  const dias = [...new Set(medicos.map(m => m.dia))]
    .filter(Boolean)
    .sort((a, b) => {
      const idxA = ordemDias.findIndex(d => d.toLowerCase() === a.trim().toLowerCase());
      const idxB = ordemDias.findIndex(d => d.toLowerCase() === b.trim().toLowerCase());
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

  // Períodos ordenados (Manhã, Tarde, Noite)
  const periodos = [...new Set(medicos.map(m => m.periodo))]
    .filter(Boolean)
    .sort((a, b) => {
      const idxA = ordemPeriodos.findIndex(p => p.toLowerCase() === a.trim().toLowerCase());
      const idxB = ordemPeriodos.findIndex(p => p.toLowerCase() === b.trim().toLowerCase());
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

  const selectLocal = document.getElementById("local");
  const selectEsp = document.getElementById("especialidade");
  const selectDia = document.getElementById("dia");
  const selectPer = document.getElementById("periodo");

  // Mantém a opção padrão inicial nos seletores
  selectLocal.innerHTML = '<option value="">Local</option>';
  selectEsp.innerHTML = '<option value="">Especialidade</option>';
  selectDia.innerHTML = '<option value="">Dia da semana</option>';
  selectPer.innerHTML = '<option value="">Período</option>';

  locais.forEach(l => {
    selectLocal.innerHTML += `<option value="${l}">${l}</option>`;
  });

  especialidades.forEach(e => {
    selectEsp.innerHTML += `<option value="${e}">${e}</option>`;
  });

  dias.forEach(d => {
    selectDia.innerHTML += `<option value="${d}">${d}</option>`;
  });

  periodos.forEach(p => {
    selectPer.innerHTML += `<option value="${p}">${p}</option>`;
  });
}


// 4. EVENTO DO BOTÃO DE BUSCA
document.getElementById("buscar").addEventListener("click", filtrar);


// 5. FILTRAGEM DOS DADOS
function filtrar() {

  const local = document.getElementById("local").value;
  const especialidade = document.getElementById("especialidade").value;
  const dia = document.getElementById("dia").value;
  const periodo = document.getElementById("periodo").value;

  let filtrados = medicos;

  if (local) {
    filtrados = filtrados.filter(m =>
      m.local?.trim().toLowerCase() === local.trim().toLowerCase()
    );
  }

  if (especialidade) {
    filtrados = filtrados.filter(m =>
      m.especialidade?.trim().toLowerCase() === especialidade.trim().toLowerCase()
    );
  }

  if (dia) {
    filtrados = filtrados.filter(m =>
      m.dia?.trim().toLowerCase() === dia.trim().toLowerCase()
    );
  }

  if (periodo) {
    filtrados = filtrados.filter(m =>
      m.periodo?.trim().toLowerCase() === periodo.trim().toLowerCase()
    );
  }

  mostrarTabela(filtrados);
}
