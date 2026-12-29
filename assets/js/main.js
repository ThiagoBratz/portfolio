// ===== 1. Botão copiar e-mail =====
const botaoCopiar = document.querySelector("#botao-copiar");
const emailTexto = document.querySelector("#email-texto");
const avisoCopiado = document.querySelector("#aviso-copiado");

if (botaoCopiar && emailTexto && avisoCopiado) {
  botaoCopiar.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(emailTexto.textContent.trim());
      avisoCopiado.textContent = "E-mail copiado!";
    } catch {
      avisoCopiado.textContent = "Não consegui copiar. Selecione o e-mail e copie manualmente.";
    }

    setTimeout(() => {
      avisoCopiado.textContent = "";
    }, 2500);
  });
}

// ===== 2. Item ativo do menu =====
const secoes = Array.from(document.querySelectorAll("main > section[id]"));
const linksMenu = document.querySelectorAll('header nav a[href^="#"]');

function marcarItemAtivo(id) {
  linksMenu.forEach((link) => {
    const ativo = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("ativo", ativo);

    if (ativo) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

// A seção atual é a última cujo topo já passou de 1/3 da altura da tela.
// No fim da página vale a última seção, mesmo que o topo dela não chegue até lá.
function atualizarMenu() {
  if (secoes.length === 0) return;

  const noFim = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const visiveis = secoes.filter((s) => s.getBoundingClientRect().top <= window.innerHeight / 3);
  const atual = noFim ? secoes[secoes.length - 1] : visiveis[visiveis.length - 1] || secoes[0];

  marcarItemAtivo(atual.id);
}

window.addEventListener("scroll", atualizarMenu, { passive: true });
window.addEventListener("resize", atualizarMenu);
atualizarMenu();

// ===== 3. Entrada com fade ao rolar =====
const observadorRevelar = new IntersectionObserver(
  (entradas, obs) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        obs.unobserve(entrada.target);
      }
    });
  },
  { threshold: 0.15 }
);

function observarRevelar(raiz = document) {
  raiz.querySelectorAll(".revelar:not(.visivel)").forEach((el) => observadorRevelar.observe(el));
}

observarRevelar();

// ===== 4. Cards de projetos a partir de data/projetos.json =====
// As funções que desenham o card (criarCardProjeto...)
// ficam no projetos.js, compartilhado com a página projetos.html.

// filtrar: decide quais itens aparecem (ex.: só os destaques)
async function montarCards(seletor, caminho, criarCard, { filtrar } = {}) {
  const lista = document.querySelector(seletor);
  if (!lista) return;

  try {
    const resposta = await fetch(caminho);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

    const dados = await resposta.json();
    if (!Array.isArray(dados)) throw new Error("o JSON não é uma lista");

    const exibidos = filtrar ? dados.filter(filtrar) : dados;
    if (exibidos.length === 0) throw new Error("nenhum item para exibir");

    lista.replaceChildren(...exibidos.map((item) => criarCard(item)));
    observarRevelar(lista); // os cards novos também precisam do fade
  } catch (erro) {
    console.warn(`[portfólio] Não consegui ler ${caminho}; mantendo os cards do HTML.`, erro);
  }
}

montarCards("#lista-projetos", "data/projetos.json", criarCardProjeto, {
  filtrar: (p) => p.destaque === true, // só os 3 em destaque
});
