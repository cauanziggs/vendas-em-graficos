// Alguns dados para o gráfico já começar preenchido.
let vendas = [
    { nome: "Jan", valor: 12000 },
    { nome: "Fev", valor: 9500 },
    { nome: "Mar", valor: 15200 },
    { nome: "Abr", valor: 18400 },
    { nome: "Mai", valor: 14100 }
];

let graficoAtual;

// Cores usadas nos gráficos de pizza e rosca.
const cores = [
    "#3655e8", "#ff6384", "#ffcd56", "#36a2a0",
    "#9966ff", "#4bc0c0", "#ff9f40", "#7bc96f"
];

function buscarElemento(id) {
    return document.getElementById(id);
}

function formatarDinheiro(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Mostra uma linha para cada venda cadastrada.
function mostrarVendas() {
    const lista = buscarElemento("lista-vendas");
    lista.innerHTML = "";

    vendas.forEach(function (venda, indice) {
        const linha = document.createElement("div");
        linha.className = "linha-venda";

        const nome = document.createElement("input");
        nome.type = "text";
        nome.value = venda.nome;
        nome.setAttribute("aria-label", "Nome da venda");

        nome.addEventListener("input", function () {
            venda.nome = nome.value;
            atualizarGrafico();
        });

        const valor = document.createElement("input");
        valor.type = "number";
        valor.step = "any";
        valor.value = venda.valor;
        valor.setAttribute("aria-label", "Valor da venda");

        valor.addEventListener("input", function () {
            venda.valor = Number(valor.value) || 0;
            atualizarGrafico();
        });

        const remover = document.createElement("button");
        remover.className = "remover";
        remover.textContent = "X";
        remover.setAttribute("aria-label", "Remover venda");

        remover.addEventListener("click", function () {
            vendas.splice(indice, 1);
            mostrarVendas();
            atualizarGrafico();
        });

        linha.appendChild(nome);
        linha.appendChild(valor);
        linha.appendChild(remover);
        lista.appendChild(linha);
    });
}

// Atualiza os três números que aparecem acima do gráfico.
function atualizarResumo() {
    const resumo = buscarElemento("resumo");
    resumo.innerHTML = "";

    if (vendas.length === 0) {
        return;
    }

    const total = vendas.reduce(function (soma, venda) {
        return soma + venda.valor;
    }, 0);

    const media = total / vendas.length;

    const maiorVenda = vendas.reduce(function (maior, venda) {
        return venda.valor > maior.valor ? venda : maior;
    }, vendas[0]);

    const informacoes = [
        ["Total vendido", formatarDinheiro(total)],
        ["Média por venda", formatarDinheiro(media)],
        ["Maior venda", maiorVenda.nome + ": " + formatarDinheiro(maiorVenda.valor)]
    ];

    informacoes.forEach(function (info) {
        const item = document.createElement("div");
        item.className = "item-resumo";

        const titulo = document.createElement("small");
        titulo.textContent = info[0];

        const valor = document.createElement("strong");
        valor.textContent = info[1];

        item.appendChild(titulo);
        item.appendChild(valor);
        resumo.appendChild(item);
    });
}

// Cria o gráfico novamente sempre que os dados mudam.
function atualizarGrafico() {
    atualizarResumo();

    const tipo = buscarElemento("tipo").value;
    const estaVazio = vendas.length === 0;
    const areaGrafico = document.querySelector(".area-grafico");

    buscarElemento("aviso-vazio").hidden = !estaVazio;
    areaGrafico.hidden = estaVazio;

    if (graficoAtual) {
        graficoAtual.destroy();
        graficoAtual = null;
    }

    if (estaVazio) {
        return;
    }

    const ehPizza = tipo === "pie" || tipo === "doughnut";
    const coresDasVendas = vendas.map(function (venda, indice) {
        return cores[indice % cores.length];
    });

    const corTexto = getComputedStyle(document.documentElement)
        .getPropertyValue("--texto").trim();

    const corBorda = getComputedStyle(document.documentElement)
        .getPropertyValue("--borda").trim();

    Chart.defaults.color = corTexto;

    graficoAtual = new Chart(buscarElemento("grafico"), {
        type: tipo,
        data: {
            labels: vendas.map(function (venda) {
                return venda.nome;
            }),
            datasets: [{
                label: buscarElemento("titulo").value || "Vendas",
                data: vendas.map(function (venda) {
                    return venda.valor;
                }),
                backgroundColor: ehPizza ? coresDasVendas :
                    (tipo === "line" ? "rgba(54, 85, 232, 0.2)" : coresDasVendas),
                borderColor: ehPizza ? "#ffffff" : "#3655e8",
                borderWidth: 2,
                fill: tipo === "line",
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: buscarElemento("titulo").value,
                    font: { size: 16 }
                },
                legend: {
                    display: ehPizza
                },
                tooltip: {
                    callbacks: {
                        label: function (contexto) {
                            const valor = typeof contexto.parsed === "number"
                                ? contexto.parsed
                                : contexto.parsed.y;

                            return " " + formatarDinheiro(valor);
                        }
                    }
                }
            },
            scales: ehPizza ? {} : {
                x: {
                    grid: { color: corBorda }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: corBorda },
                    ticks: {
                        callback: function (valor) {
                            return formatarDinheiro(valor);
                        }
                    }
                }
            }
        }
    });
}

// Adiciona uma nova venda à lista.
function adicionarVenda() {
    const nome = buscarElemento("novo-nome").value.trim();
    const valor = Number(buscarElemento("novo-valor").value);
    const mensagem = buscarElemento("mensagem-erro");

    if (nome === "" || buscarElemento("novo-valor").value === "" || !Number.isFinite(valor)) {
        mensagem.textContent = "Digite o nome e o valor da venda.";
        return;
    }

    mensagem.textContent = "";
    vendas.push({ nome: nome, valor: valor });

    buscarElemento("novo-nome").value = "";
    buscarElemento("novo-valor").value = "";

    mostrarVendas();
    atualizarGrafico();
    buscarElemento("novo-nome").focus();
}

// Eventos dos botões e campos.
buscarElemento("adicionar").addEventListener("click", adicionarVenda);

buscarElemento("novo-valor").addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
        adicionarVenda();
    }
});

buscarElemento("novo-nome").addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
        buscarElemento("novo-valor").focus();
    }
});

buscarElemento("tipo").addEventListener("change", atualizarGrafico);
buscarElemento("titulo").addEventListener("input", atualizarGrafico);

buscarElemento("limpar").addEventListener("click", function () {
    vendas = [];
    mostrarVendas();
    atualizarGrafico();
});

buscarElemento("baixar").addEventListener("click", function () {
    if (!graficoAtual) {
        return;
    }

    const link = document.createElement("a");
    link.href = graficoAtual.toBase64Image();
    link.download = "vendas.png";
    link.click();
});

// Primeira exibição da página.
mostrarVendas();
atualizarGrafico();
