/* ==========================================================================
   interface.js: camada visual. Ícones SVG locais, navegação no celular,
   estrelas da avaliação e visualização ampliada das fotos. Sem dependências.
   ========================================================================== */
'use strict';


/* ==========================================================================
   1. ÍCONES
   Cada valor é o miolo de um <svg viewBox="0 0 24 24">. Veja icon() abaixo.
   ========================================================================== */

const icons = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  users: '<path d="M16 21v-2a6 6 0 0 0-6-6H8a6 6 0 0 0-6 6v2m20 0v-2a6 6 0 0 0-4-5.7M16 3.2a4 4 0 0 1 0 7.6"/><circle cx="9" cy="7" r="4"/>',
  hardhat: '<path d="M3 17v-3a9 9 0 0 1 6-8.5V4h6v1.5a9 9 0 0 1 6 8.5v3M2 17h20v3H2zM9 5v7m6-7v7"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2m4 0h2m-8 5h2m4 0h2"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6m-6 5h6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  login: '<path d="M14 4h6v16h-6M3 12h12m-5-5 5 5-5 5"/>',
  logout: '<path d="M10 4H4v16h6m1-8h10m-4-5 5 5-5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  edit: '<path d="m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-6 5 5 3-3 4 4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
  phone: '<path d="M6 3H3c0 10 8 18 18 18v-3l-5-3-2 2c-3-1-6-4-7-7l2-2z"/>',
  chat: '<path d="M20 11a8 8 0 0 1-8 8H4l1.5-4A8 8 0 1 1 20 11z"/><path d="M8 11h8"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  file: '<path d="M13 3H5v18h14V9zM13 3v6h6M8 13h8m-8 4h8"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  map: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  paint: '<rect x="3" y="3" width="15" height="6" rx="2"/><path d="M18 6h3v6h-9v4m-2 0h4v5h-4z"/>',
  tiles: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M12 3v18M3 12h18"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M21 10h-6v5h6M17 12.5h.01"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-5"/>',
  zoom: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>'
};

// Devolve o <svg> completo de um ícone (se o nome não existir, usa a seta)
function icon(name) {
  return `<svg class="ui-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name] || icons.arrow}</svg>`;
}

// Qual ícone aparece em cada botão (chave = parte antes do ":" no data-action)
const actionIcons = {
  home: 'home', welcome: 'home',
  login: 'login', loginSubmit: 'login', logout: 'logout',
  registerClient: 'user', registerPro: 'hardhat', registerSubmit: 'check',
  recover: 'shield', recoverSubmit: 'shield', toggleActive: 'shield',
  plan: 'calculator', calculate: 'calculator',
  estimate: 'wallet',
  search: 'search',
  projects: 'clipboard',
  proDashboard: 'hardhat', proRegister: 'user', profile: 'user',
  choice: 'users', chooseProfile: 'check', choiceNext: 'arrow',
  reviewNext: 'check',
  whatsapp: 'chat', openContact: 'chat', contact: 'chat',
  copy: 'copy',
  newProject: 'plus',
  report: 'file',
  evaluate: 'star', submitReview: 'star',
  clientConfirm: 'check', proConfirm: 'check',
  editPro: 'edit',
  proBack: 'back', proNext: 'arrow',
  applyFilters: 'filter', sort: 'filter',
  clearFilters: 'x'
};

// Ícone dos botões de escolher serviço (data-action="toggle:<id>")
const toggleIcons = { pintura: 'paint', piso: 'tiles', eletrica: 'bolt' };

// Para onde o botão "voltar" do celular leva em cada tela
const backTargets = {
  login: 'welcome',
  register: 'welcome',
  recover: 'login',
  plan: 'home',
  estimate: 'plan',
  search: 'home',
  profile: 'search',
  choice: 'search',
  review: 'choice',
  contact: 'projects',
  evaluate: 'projects',
  proRegister: 'proDashboard'
};

// Quais telas deixam cada item do menu marcado como "ativo"
const navAliases = {
  home: ['home'],
  plan: ['plan', 'estimate', 'choice', 'review', 'contact'],
  search: ['search', 'profile'],
  projects: ['projects', 'evaluate'],
  proDashboard: ['proDashboard', 'proRegister'],
  welcome: ['welcome'],
  login: ['login', 'recover'],
  registerClient: ['register']
};


/* ==========================================================================
   2. MELHORIAS VISUAIS (rodam depois de cada render)
   ========================================================================== */

function enhanceUI() {
  const main = $('mainContent');
  const header = document.querySelector('header');

  addIconsToButtons();
  swapBrandIcon(header);
  addMobileBackButton(header);

  const menu = $('menuToggle');
  if (menu) menu.innerHTML = icon('menu') + '<span>Menu</span>';

  markActiveNavLink();
  if (user() && !isPro()) document.querySelector('.shell').classList.add('client-shell');
  decorateContent(main);
  setupRatingStars(main);

  // A pequena transição ocorre após a renderização, sem bloquear cliques nem formulários.
  main.classList.add('enter-view');
}

// Põe um ícone no começo de todos os botões com data-action
function addIconsToButtons() {
  document.querySelectorAll('button[data-action]:not(.logo)').forEach(button => {
    const [act, arg] = button.dataset.action.split(':');
    const text = button.textContent;

    let symbol = act === 'toggle' ? toggleIcons[arg] : actionIcons[act] || 'arrow';
    if (/^Voltar|^Editar serviços|^Editar atendimento/.test(text)) symbol = text.startsWith('Voltar') ? 'back' : 'edit';
    if (button.dataset.action.endsWith(':no')) symbol = 'x';

    button.insertAdjacentHTML('afterbegin', icon(symbol));
    if (button.classList.contains('pill')) button.setAttribute('aria-pressed', String(button.classList.contains('on')));
  });
}

// O <img> do logo vira um ícone SVG (que herda a cor do texto)
function swapBrandIcon(header) {
  const brand = header.querySelector('.brand-icon');
  if (brand) brand.outerHTML = icon('hardhat');
}

// Botão "voltar" que aparece no topo, no celular
function addMobileBackButton(header) {
  const target = backTargets[db.view];
  if (!target) return;

  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'mobile-back';
  back.setAttribute('aria-label', 'Voltar');
  back.innerHTML = icon('back');
  back.addEventListener('click', () => go(target));
  header.prepend(back);
}

function markActiveNavLink() {
  document.querySelectorAll('.navlinks button').forEach(button => {
    const active = (navAliases[button.dataset.action] || []).includes(db.view);
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
  });
}

// Ícones dentro de avisos, cartões de perfil, fotos vazias e etiquetas
function decorateContent(main) {
  main.querySelectorAll('.notice').forEach(n => n.insertAdjacentHTML('afterbegin', `<div class="notice-icon">${icon('info')}</div>`));
  main.querySelectorAll('.role-card h3').forEach((h, i) => h.insertAdjacentHTML('beforebegin', `<div class="role-icon">${icon(i ? 'hardhat' : 'home')}</div>`));
  main.querySelectorAll('.photo-empty').forEach(e => e.insertAdjacentHTML('afterbegin', icon('image')));
  main.querySelectorAll('.zoom-hint').forEach(e => { e.innerHTML = icon('zoom') + ' Ampliar'; });
  main.querySelectorAll('.badge').forEach(e => {
    const symbol = e.classList.contains('no') ? 'x' : e.classList.contains('pending') ? 'info' : 'check';
    e.insertAdjacentHTML('afterbegin', icon(symbol));
  });
}

// Estrelas da avaliação: acompanham a nota escolhida e atualizam o texto
function setupRatingStars(main) {
  const radios = main.querySelectorAll('[name="ratingStar"]');
  if (!radios.length) return;

  function syncStars(value) {
    $('reviewRating').value = value;
    $('ratingLabel').textContent = `${value} de 5 estrelas`;
    main.querySelectorAll('[data-star]').forEach(star => {
      star.classList.toggle('filled', Number(star.dataset.star) <= Number(value));
    });
  }

  syncStars(5);
  radios.forEach(radio => radio.addEventListener('change', () => syncStars(radio.value)));
}


/* ==========================================================================
   3. VISUALIZAÇÃO AMPLIADA DAS FOTOS
   Não altera as imagens salvas no cadastro.
   ========================================================================== */

function openPhotoModal(src, caption) {
  let modal = document.getElementById('photoModal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'photoModal';
    modal.className = 'photo-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = '<button type="button" class="photo-modal-close" aria-label="Fechar imagem">✕ Fechar</button><div class="photo-modal-caption"></div><img alt="Imagem ampliada do portfólio">';
    document.body.appendChild(modal);

    modal.querySelector('button').addEventListener('click', closePhotoModal);
    modal.addEventListener('click', event => { if (event.target === modal) closePhotoModal(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closePhotoModal(); });
  }

  const image = modal.querySelector('img');
  image.src = src;
  image.alt = caption;
  modal.querySelector('.photo-modal-caption').textContent = caption;
  modal.hidden = false;
  modal.querySelector('button').focus();
}

function closePhotoModal() {
  const modal = document.getElementById('photoModal');
  if (!modal) return;
  modal.hidden = true;
  modal.querySelector('img').removeAttribute('src');
}
