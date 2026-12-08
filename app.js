import { montarPedido, linkWhatsApp } from './orcamento.js';

import { preview, whatsapp } from './site-config.js';
const $ = (selector) => document.querySelector(selector);
const modal = $('#modal');
const body = $('#modalBody');
const categories = [...document.querySelectorAll('.category')].map((button) => button.dataset.category);
let lastTrigger;

function openModal(title, markup, trigger) {
  if (!modal.open) lastTrigger = trigger;
  $('#modalTitle').textContent = title;
  body.innerHTML = markup;
  if (!modal.open) modal.showModal();
}

function quote(category, trigger) {
  openModal(preview ? 'Simular orçamento' : 'Solicitar orçamento', [
    '<form id="quoteForm" class="fields">',
    '<label>Seu nome <input name="nome" required maxlength="80" autocomplete="name"></label>',
    '<label>Categoria <select name="categoria"><option value="">Selecione (opcional)</option></select></label>',
    '<label>Quantidade (opcional) <input name="quantidade" type="number" min="1" max="9999" inputmode="numeric"></label>',
    '<label>Conte a sua ideia <textarea name="ideia" rows="4" required maxlength="600" placeholder="Ex.: um organizador com 20 cm de largura, na cor lavanda."></textarea></label>',
    preview ? '<p class="notice hint">Demonstração. Use dados fictícios. Nenhuma mensagem será enviada.</p>' : '<p class="notice hint">O site só prepara o texto. Você poderá revisar e enviar pelo WhatsApp. Pode anexar fotos, medidas ou arquivos na conversa.</p>',
    '<button class="btn" type="submit">' + (preview ? 'Simular orçamento' : 'Preparar orçamento') + '</button>',
    '</form>',
    '<section id="quoteResult" class="quote-result" hidden>',
    '<label for="quoteMessage">Mensagem do orçamento</label><textarea id="quoteMessage" readonly></textarea>',
    '<div class="quote-actions" hidden><a id="whatsappLink" hidden></a>',
    '<button id="copyQuote" type="button" class="plain copy">Copiar mensagem</button></div>',
    '<p id="copyStatus" role="status" class="notice"></p>',
    '</section>'
  ].join(''), trigger);
  const form = $('#quoteForm');
  const select = form.elements.namedItem('categoria');
  for (const name of categories) select.add(new Option(name, name));
  select.value = categories.includes(category) ? category : '';
  const result = $('#quoteResult');
  const messageBox = $('#quoteMessage');
  const link = $('#whatsappLink');
  form.addEventListener('input', (event) => {
    event.target.setCustomValidity('');
    result.hidden = true;
    link.removeAttribute('href');
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    for (const key of ['nome', 'ideia']) {
      if (!String(data.get(key)).trim()) {
        const field = form.elements.namedItem(key);
        field.setCustomValidity('Preencha este campo para continuar.');
        field.reportValidity();
        return;
      }
    }
    messageBox.value = montarPedido(Object.fromEntries(data));
    if (!preview) link.href = linkWhatsApp(whatsapp, messageBox.value);
    $('#copyStatus').textContent = '';
    result.hidden = false;
    (preview ? messageBox : link).focus();
  });
  $('#copyQuote').onclick = async () => {
    try {
      await navigator.clipboard.writeText(messageBox.value);
      $('#copyStatus').textContent = 'Mensagem copiada.';
    } catch {
      messageBox.focus();
      messageBox.select();
      $('#copyStatus').textContent = 'O texto foi selecionado. Copie usando o seu dispositivo.';
    }
  };
  form.elements.namedItem('nome').focus();
}

document.querySelectorAll('.category').forEach(button => {
  button.addEventListener('click', () => quote(button.dataset.category, button));
});
for (const id of ['quoteBtn', 'contactBtn']) {
  const button = $('#' + id);
  button.addEventListener('click', () => quote('', button));
}
$('.close').onclick = () => modal.close();
modal.addEventListener('close', () => lastTrigger?.focus());
const search = $('#searchBtn');
const normalize = (text) => text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
search.onclick = () => {
  openModal('Buscar categorias', '<div class="fields"><label>Categoria <input id="searchInput" type="search" placeholder="Ex.: decoração"></label><div id="searchResults"></div></div>', search);
  const field = $('#searchInput');
  const results = $('#searchResults');
  const render = () => {
    const matches = categories.filter((name) => normalize(name).includes(normalize(field.value.trim())));
    results.replaceChildren(...matches.map((name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'plain';
      button.textContent = name;
      button.onclick = () => quote(name, search);
      return button;
    }));
    if (!matches.length) results.textContent = 'Nenhuma categoria encontrada.';
  };
  field.addEventListener('input', render);
  render();
  field.focus();
};

const menu = $('#menu');
const nav = $('#nav');
function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.onclick = () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
for (const link of nav.querySelectorAll('a')) link.onclick = () => {
  nav.querySelector('.active')?.classList.remove('active');
  link.classList.add('active');
  closeMenu();
};
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
