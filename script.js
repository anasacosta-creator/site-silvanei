const form = document.querySelector("#form-tarefa");
const entrada = document.querySelector("#entrada-tarefa");
const lista = document.querySelector("#lista-tarefas");
const vazio = document.querySelector("#vazio");
const mensagem = document.querySelector("#mensagem");

let tarefas = carregarTarefas();
let filtroAtual = "todas";

// Mostrar a data atual
document.querySelector("#data-atual").textContent =
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full"
  }).format(new Date());

// Carregar tarefas salvas
function carregarTarefas() {
  try {
    return JSON.parse(
      localStorage.getItem("minhasTarefas")
    ) || [];
  } catch {
    return [];
  }
}

// Salvar tarefas no navegador
function salvarTarefas() {
  localStorage.setItem(
    "minhasTarefas",
    JSON.stringify(tarefas)
  );
}

// Adicionar tarefa
function adicionarTarefa(texto) {
  tarefas.unshift({
    id: Date.now(),
    texto: texto,
    concluida: false
  });

  salvarTarefas();
  renderizar();
}

// Marcar tarefa como concluída
function alternarTarefa(id) {
  tarefas = tarefas.map(tarefa =>
    tarefa.id === id
      ? { ...tarefa, concluida: !tarefa.concluida }
      : tarefa
  );

  salvarTarefas();
  renderizar();
}

// Excluir tarefa
function excluirTarefa(id) {
  tarefas = tarefas.filter(
    tarefa => tarefa.id !== id
  );

  salvarTarefas();
  renderizar();
}

// Mostrar tarefas na tela
function renderizar() {
  lista.innerHTML = "";

  const tarefasFiltradas = tarefas.filter(tarefa => {
    if (filtroAtual === "pendentes") {
      return !tarefa.concluida;
    }

    if (filtroAtual === "concluidas") {
      return tarefa.concluida;
    }

    return true;
  });

  tarefasFiltradas.forEach(tarefa => {
    const item = document.createElement("li");
    item.className = `item${tarefa.concluida ? " feita" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = tarefa.concluida;
    checkbox.setAttribute(
      "aria-label",
      `Marcar ${tarefa.texto} como concluída`
    );

    checkbox.addEventListener("change", () => {
      alternarTarefa(tarefa.id);
    });

    const texto = document.createElement("span");
    texto.className = "texto-tarefa";
    texto.textContent = tarefa.texto;

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.className = "excluir";
    botaoExcluir.textContent = "Excluir";

    botaoExcluir.setAttribute(
      "aria-label",
      `Excluir tarefa ${tarefa.texto}`
    );

    botaoExcluir.addEventListener("click", () => {
      excluirTarefa(tarefa.id);
    });

    item.append(checkbox, texto, botaoExcluir);
    lista.appendChild(item);
  });

  vazio.hidden = tarefasFiltradas.length > 0;

  vazio.textContent = tarefas.length === 0
    ? "Nenhuma tarefa por aqui. Adicione a primeira!"
    : "Nenhuma tarefa encontrada neste filtro.";

  atualizarResumo();
}

// Atualizar números e progresso
function atualizarResumo() {
  const total = tarefas.length;

  const concluidas = tarefas.filter(
    tarefa => tarefa.concluida
  ).length;

  const pendentes = total - concluidas;

  const porcentagem = total
    ? Math.round((concluidas / total) * 100)
    : 0;

  document.querySelector("#total-tarefas").textContent = total;
  document.querySelector("#pendentes").textContent = pendentes;
  document.querySelector("#concluidas").textContent = concluidas;

  document.querySelector("#progresso").style.width =
    `${porcentagem}%`;

  document.querySelector("#texto-progresso").textContent =
    `${porcentagem}% concluído`;
}

// Evento para adicionar tarefa
form.addEventListener("submit", evento => {
  evento.preventDefault();

  const texto = entrada.value.trim();

  if (!texto) {
    mensagem.textContent =
      "Digite uma tarefa antes de adicionar.";
    entrada.focus();
    return;
  }

  adicionarTarefa(texto);

  entrada.value = "";
  mensagem.textContent = "Tarefa adicionada!";
  entrada.focus();
});

// Filtros
document.querySelectorAll(".filtro").forEach(botao => {
  botao.addEventListener("click", () => {
    filtroAtual = botao.dataset.filtro;

    document.querySelectorAll(".filtro").forEach(filtro => {
      const ativo = filtro === botao;

      filtro.classList.toggle("ativo", ativo);
      filtro.setAttribute(
        "aria-pressed",
        String(ativo)
      );
    });

    renderizar();
  });
});

// Limpar tarefas concluídas
document.querySelector("#limpar-concluidas")
  .addEventListener("click", () => {
    tarefas = tarefas.filter(
      tarefa => !tarefa.concluida
    );

    salvarTarefas();
    renderizar();

    mensagem.textContent =
      "Tarefas concluídas removidas.";
  });

// Inicializar aplicação
renderizar();