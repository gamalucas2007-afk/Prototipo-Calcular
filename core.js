/* ==========================================================================
   CalcuLAR — protótipo funcional local, sem servidor. Dados demonstrativos.

   core.js: dados fixos, estado, funções auxiliares, regras de negócio e
   "construtores" de HTML reutilizáveis (botão, campo, cartão de pessoa...).

   Ordem de carregamento no HTML:
     core.js → views.js → interface.js → app.js
   ========================================================================== */
'use strict';


/* ==========================================================================
   1. DADOS FIXOS
   ========================================================================== */

const SERVICES = [
  { id: 'pintura',  name: 'Pintura de paredes',       short: 'Pintura',      unit: 'm²',      rate: 25,  default: 40, desc: 'Pintura interna, duas demãos, branco.' },
  { id: 'piso',     name: 'Assentamento de piso',     short: 'Revestimento', unit: 'm²',      rate: 80,  default: 20, desc: 'Porcelanato 60 × 60 cm, base preparada.' },
  { id: 'eletrica', name: 'Instalação de luminárias', short: 'Elétrica',     unit: 'serviço', rate: 400, default: 1,  desc: 'Instalação de até quatro luminárias.' }
];

const DEMO_PROFESSIONALS = [
  {
    id: 'ana', name: 'Ana Souza', role: 'Pintora',
    city: 'Belo Horizonte, MG', districts: ['Santa Efigênia', 'Floresta', 'Savassi'],
    services: { pintura: 25 }, rating: 4.9, reviews: 18, phone: '',
    bio: 'Pintura residencial com atenção ao acabamento.'
  },
  {
    id: 'rafael', name: 'Rafael Lima', role: 'Pedreiro e eletricista',
    city: 'Belo Horizonte, MG', districts: ['Santa Efigênia', 'Floresta', 'Funcionários'],
    services: { piso: 80, eletrica: 400 }, rating: 4.8, reviews: 24, phone: '',
    bio: 'Faço assentamento de piso e instalações elétricas. Explico cada etapa antes de começar.'
  },
  {
    id: 'carlos', name: 'Carlos Mendes', role: 'Multidisciplinar',
    city: 'Belo Horizonte, MG', districts: ['Santa Efigênia', 'Floresta', 'Centro'],
    services: { pintura: 28, piso: 85, eletrica: 450 }, rating: 4.7, reviews: 12, phone: '',
    bio: 'Atendo diferentes etapas de obras residenciais.'
  }
];

// Cada profissional de demonstração tem as fotos assets/<id>-antes.webp e assets/<id>-depois.webp
DEMO_PROFESSIONALS.forEach(p => {
  p.before = `assets/${p.id}-antes.webp`;
  p.after = `assets/${p.id}-depois.webp`;
});

// Bairros oferecidos na etapa 3 do cadastro profissional
const DISTRICT_OPTIONS = ['Santa Efigênia', 'Floresta', 'Funcionários', 'Savassi', 'Centro'];


/* ==========================================================================
   2. ESTADO (guardado no localStorage do navegador)
   ========================================================================== */

const STORAGE_KEY = 'calcular_full_demo_v1';
const appRoot = document.querySelector('#app');

function defaultState() {
  return {
    accounts: [],
    session: null,
    projects: [],
    professionals: [],
    view: 'welcome',
    draft: {
      name: 'Sala renovada',
      city: 'Belo Horizonte, MG',
      district: 'Santa Efigênia',
      street: '',
      cep: '',
      selected: ['pintura', 'piso', 'eletrica'],
      qty: { pintura: 40, piso: 20, eletrica: 1 },
      notes: {}
    },
    choice: {
      mode: 'split',
      assign: { pintura: 'ana', piso: 'rafael', eletrica: 'rafael' }
    },
    currentProject: null,
    selectedProfile: 'rafael',
    registerRole: 'client',
    proDraft: { step: 1, services: {}, districts: [], before: '', after: '' },
    filter: { service: '', region: '', sort: 'rating' }
  };
}

let db;
try {
  db = Object.assign(defaultState(), JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
} catch {
  db = defaultState();
}


/* ==========================================================================
   3. FUNÇÕES AUXILIARES
   ========================================================================== */

const $ = id => document.getElementById(id);

const currencyFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const fmt = n => currencyFormat.format(Number(n) || 0);

// Escapa texto digitado pelo usuário antes de colocá-lo no HTML
function esc(value) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, c => map[c]);
}

const uid = () => Math.random().toString(36).slice(2, 11);

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    toast('Armazenamento cheio: reduza o tamanho das fotos.');
  }
}

let toastTimer;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, 3100);
}

// Troca a tela atual, salva o estado e desenha de novo
function go(view) {
  db.view = view;
  save();
  render();
  scrollTo(0, 0);
}


/* ==========================================================================
   4. CONSULTAS AO ESTADO (quem é o usuário, profissionais, serviços...)
   ========================================================================== */

const user = () => db.accounts.find(a => a.id === db.session);
const isPro = () => user()?.role === 'pro';

// Profissionais que aparecem nas buscas: os de demonstração + os cadastrados e ativos
const activePros = () => [...DEMO_PROFESSIONALS, ...db.professionals.filter(p => p.active)];
const findPro = id => [...DEMO_PROFESSIONALS, ...db.professionals].find(p => p.id === id);
const offers = (pro, serviceId) => Object.hasOwn(pro.services, serviceId);

const service = id => SERVICES.find(s => s.id === id);
const selected = () => SERVICES.filter(s => db.draft.selected.includes(s.id));
const project = () => db.projects.find(p => p.id === db.currentProject);

const initials = name => String(name).split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase();
const firstName = name => String(name).split(' ')[0];

// Estimativa do rascunho: soma (preço padrão × quantidade) dos serviços escolhidos
const total = () => selected().reduce((sum, s) => sum + s.rate * (Number(db.draft.qty[s.id]) || 0), 0);

// "Fulano: R$ 25 / m² · Ciclano: ..." — usado na busca e no painel profissional
const priceList = pro =>
  Object.entries(pro.services)
    .map(([id, rate]) => `${service(id).short}: ${fmt(rate)} / ${service(id).unit}`)
    .join(' · ');


/* ==========================================================================
   5. REGRAS DE NEGÓCIO
   ========================================================================== */

// Profissionais filtrados e ordenados conforme db.filter
function filteredPros() {
  const { service: serviceId, region, sort } = db.filter;
  const cheapest = p => Math.min(...Object.values(p.services));

  return activePros()
    .filter(p => !serviceId || offers(p, serviceId))
    .filter(p => !region || `${p.city} ${p.districts.join(' ')}`.toLowerCase().includes(region.toLowerCase()))
    .sort((a, b) => sort === 'rating' ? b.rating - a.rating : cheapest(a) - cheapest(b));
}

// Um acordo só vale quando cliente e profissional responderam "sim"
const isConfirmed = agreement => agreement.client === 'yes' && agreement.pro === 'yes';

// Avaliações visíveis no perfil público do profissional
function publicReviews(proId) {
  return db.projects.flatMap(p =>
    p.agreements
      .filter(a => a.proId === proId && isConfirmed(a) && a.review)
      .map(a => ({ review: a.review, project: p.name }))
  );
}

// Quem faz cada serviço: { idDoServiço: idDoProfissional }
function assignments() {
  const ids = selected().map(s => s.id);
  const assign = {};

  if (db.choice.mode === 'single') {
    const p = findPro(db.choice.single);
    if (p && ids.every(id => offers(p, id))) ids.forEach(id => { assign[id] = p.id; });
  } else {
    ids.forEach(id => {
      const chosen = findPro(db.choice.assign[id]);
      if (chosen && offers(chosen, id)) assign[id] = chosen.id;
    });
  }
  return assign;
}

function assignmentTotal(assign) {
  return Object.entries(assign)
    .reduce((sum, [id, proId]) => sum + (findPro(proId)?.services[id] || 0) * db.draft.qty[id], 0);
}

function agreementStatus(a) {
  if (a.client === 'no' || a.pro === 'no') return 'Não confirmado';
  if (isConfirmed(a)) return 'Confirmado pelas duas partes';
  return 'Aguardando confirmação';
}

// "Sim" / "Não" / texto para resposta ainda não dada
const answerLabel = (answer, pending) => answer === 'yes' ? 'Sim' : answer === 'no' ? 'Não' : pending;

function messageFor(p, a, pro) {
  const lines = a.services.map(id => `${service(id).name}: ${p.qty[id]} ${service(id).unit}`).join('; ');
  const address = p.street ? ` (endereço: ${p.street})` : '';
  return `Olá, ${firstName(pro.name)}! Sou ${user()?.name || 'cliente'} e gostaria de conversar sobre meu projeto ${p.name}. Serviços: ${lines}. Local: ${p.district}, ${p.city}${address}. A estimativa é apenas inicial. Podemos conversar sobre valores e uma visita técnica?`;
}


/* ==========================================================================
   6. CONSTRUTORES DE HTML
   ========================================================================== */

/* Etiqueta para templates: tira as quebras de linha entre uma tag e outra,
   para podermos escrever o HTML indentado sem mudar o resultado na tela.
   Espaços na mesma linha (ex.: "<input> <b>texto</b>") são mantidos. */
function html(strings, ...values) {
  return strings
    .reduce((out, str, i) => out + str + (i < values.length ? values[i] : ''), '')
    .replace(/>\s*\n\s*</g, '><')
    .trim();
}

const btn = (text, action, cls = '') =>
  `<button class="btn ${cls}" data-action="${action}">${text}</button>`;

const field = (name, label, value = '', type = 'text', extra = '') =>
  `<label class="field">${label}<input id="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;

const ta = (name, label, value = '') =>
  `<label class="field">${label}<textarea id="${name}">${esc(value)}</textarea></label>`;

const pill = (label, on, action) =>
  `<button class="pill ${on ? 'on' : ''}" data-action="${action}">${esc(label)}</button>`;

const head = (eyebrow, title, sub = '') =>
  `<div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}`;

const notice = text => `<div class="notice">${text}</div>`;

// Caixa escura com um valor grande (usada nas telas de estimativa)
const totalBox = (label, amount, note) =>
  `<div class="total">${label}<strong>${fmt(amount)}</strong><p>${note}</p></div>`;

// Avatar + nome + cargo + nota do profissional
const person = p =>
  html`
    <div class="person">
      <div class="avatar">${initials(p.name)}</div>
      <div>
        <b>${esc(p.name)}</b>
        <div class="mini">${esc(p.role)} · ${esc(p.city)}</div>
        <div class="mini">★ ${p.rating.toFixed(1).replace('.', ',')} · ${p.reviews} avaliações</div>
      </div>
    </div>`;

// Uma das duas fotos do portfólio (antes ou depois)
function photoSlot(p, which) {
  const info = which === 'before'
    ? { css: 'photo', label: 'ANTES', aria: 'Ampliar foto antes', alt: 'Foto antes da obra' }
    : { css: 'photo after', label: 'DEPOIS', aria: 'Ampliar foto depois', alt: 'Foto depois da obra' };

  const image = p[which]
    ? `<button type="button" class="photo-zoom" data-photo="${which}" data-pro-id="${esc(p.id || 'draft')}" aria-label="${info.aria}"><img src="${esc(p[which])}" alt="${info.alt}" loading="lazy"><span class="zoom-hint">Ampliar ↗</span></button>`
    : '<div class="photo-empty">Sem foto</div>';

  return `<div class="${info.css}">${image}<span class="photo-label">${info.label}</span></div>`;
}

const photos = p =>
  `<div class="photos" aria-label="Portfólio antes e depois">${photoSlot(p, 'before')}${photoSlot(p, 'after')}</div>`;

// Barra de navegação do topo
function nav() {
  const links = user()
    ? html`
        <button data-action="home" class="${db.view === 'home' ? 'active' : ''}">Início</button>
        ${isPro()
          ? '<button data-action="proDashboard">Meu painel</button>'
          : '<button data-action="projects">Projetos</button><button data-action="plan">Planejar</button><button data-action="search">Profissionais</button>'}
        <button data-action="logout">Sair</button>`
    : html`
        <button data-action="welcome">Início</button>
        <button data-action="login">Entrar</button>
        <button data-action="registerClient">Cadastrar</button>`;

  return html`
    <header>
      <button type="button" class="logo" data-action="home" aria-label="CalcuLAR, início">Calcu<span>LAR</span><img src="assets/hard-hat.png" alt="" class="brand-icon"></button>
      <button class="menu-toggle" id="menuToggle" aria-expanded="false" aria-controls="mainNav" aria-label="Abrir menu">☰ Menu</button>
      <div class="navlinks" id="mainNav">${links}</div>
    </header>`;
}
