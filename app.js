/* ==========================================================================
   app.js: desenha a tela atual e trata os cliques (data-action="...").

   Como funciona:
   1. render() monta a tela e liga cada botão com data-action ao action().
   2. action() separa "tipo:arg1:arg2" e chama a função certa da tabela
      ACTIONS (mais abaixo).
   ========================================================================== */
'use strict';


/* ==========================================================================
   1. DESENHAR A TELA
   ========================================================================== */

const VIEWS = {
  welcome, login, register, recover, home, plan, estimate, search, profile,
  choice, review, contact, projects, evaluate, proRegister, proDashboard
};

function render() {
  const view = VIEWS[db.view] || welcome;

  appRoot.innerHTML = html`
    <div class="shell">
      ${nav()}
      <main class="main view-${db.view}" id="mainContent">${view()}</main>
      <div class="footer">CalcuLAR • Protótipo demonstrativo local • Valores e perfis fictícios • Sem servidor</div>
    </div>`;

  document.querySelectorAll('[data-action]').forEach(el => {
    el.addEventListener('click', () => action(el.dataset.action));
  });

  document.querySelectorAll('[data-photo]').forEach(button => {
    button.addEventListener('click', () => {
      const which = button.dataset.photo;
      const id = button.dataset.proId;
      const owner = id === 'draft' ? db.proDraft : findPro(id);
      const src = owner?.[which];
      if (src) openPhotoModal(src, which === 'before' ? 'Antes da obra' : 'Depois da obra');
    });
  });

  enhanceUI();

  const menu = $('menuToggle');
  if (menu) {
    menu.addEventListener('click', () => {
      const open = $('mainNav').classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
      menu.innerHTML = icon(open ? 'x' : 'menu') + '<span>' + (open ? 'Fechar' : 'Menu') + '</span>';
    });
  }
}


/* ==========================================================================
   2. DESPACHANTE DE AÇÕES
   ========================================================================== */

// Ações que só trocam de tela
const NAVIGATION_ACTIONS = [
  'welcome', 'login', 'recover', 'home', 'plan', 'estimate', 'search', 'choice',
  'review', 'contact', 'projects', 'proRegister', 'proDashboard'
];

function action(actionName) {
  const [type, ...args] = actionName.split(':');

  if (NAVIGATION_ACTIONS.includes(type)) {
    // Profissional logado: "início" leva ao painel dele
    if (type === 'home' && isPro()) return go('proDashboard');
    return go(type);
  }

  const handler = ACTIONS[type];
  if (handler) handler(...args);
}

const ACTIONS = {
  registerClient: () => startRegister('client'),
  registerPro: () => startRegister('pro'),
  logout,
  loginSubmit,
  registerSubmit,
  recoverSubmit,
  toggle: toggleService,
  calculate: calculateEstimate,
  applyFilters,
  clearFilters,
  sort: sortBy,
  profile: openProfile,
  chooseProfile,
  choiceNext,
  reviewNext,
  openContact,
  copy: copyMessage,
  whatsapp: openWhatsapp,
  clientConfirm,
  proConfirm,
  evaluate: openEvaluation,
  submitReview,
  newProject,
  report: downloadReport,
  proNext,
  proBack,
  toggleActive,
  editPro
};


/* ==========================================================================
   3. CONTA: CADASTRO, ENTRADA E SAÍDA
   ========================================================================== */

function startRegister(role) {
  db.registerRole = role;
  go('register');
}

function logout() {
  db.session = null;
  go('welcome');
}

function loginSubmit() {
  const email = $('email').value.trim().toLowerCase();
  const password = $('password').value;
  const account = db.accounts.find(a => a.email === email && a.password === password);

  if (!account) return toast('E-mail ou senha não encontrados neste navegador.');

  db.session = account.id;
  go(account.role === 'pro' ? 'proDashboard' : 'home');
}

function registerSubmit() {
  const name = $('name').value.trim();
  const email = $('email').value.trim().toLowerCase();
  const password = $('password').value;

  const invalid = !name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8
    || password !== $('confirm').value || !$('terms').checked;
  if (invalid) return toast('Confira nome, e-mail, senha (8+), confirmação e termos.');

  if (db.accounts.some(a => a.email === email)) return toast('Já existe conta com este e-mail neste navegador.');

  const account = { id: uid(), name, email, password, role: db.registerRole };
  db.accounts.push(account);
  db.session = account.id;
  go(account.role === 'pro' ? 'proRegister' : 'home');
}

function recoverSubmit() {
  const email = $('email').value.trim().toLowerCase();
  const account = db.accounts.find(a => a.email === email);
  if (!account) return toast('Não há conta demonstrativa com esse e-mail.');

  const newPassword = prompt('Defina uma nova senha de demonstração (mínimo 8 caracteres):');
  if (!newPassword || newPassword.length < 8) return toast('Senha não alterada: use pelo menos 8 caracteres.');

  account.password = newPassword;
  save();
  toast('Senha demonstrativa atualizada.');
  go('login');
}


/* ==========================================================================
   4. CLIENTE: PLANEJAMENTO, BUSCA E ESCOLHA
   ========================================================================== */

function toggleService(id) {
  const list = db.draft.selected;
  db.draft.selected = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  save();
  render();
}

function calculateEstimate() {
  const draft = db.draft;
  draft.name = $('projectName').value.trim();
  draft.city = $('city').value.trim();
  draft.district = $('district').value.trim();

  for (const s of selected()) {
    draft.qty[s.id] = Number($('qty_' + s.id).value);
    draft.notes[s.id] = $('note_' + s.id).value.trim();
  }

  const invalidQty = selected().some(s => !Number.isFinite(draft.qty[s.id]) || draft.qty[s.id] <= 0);
  if (!draft.name || !draft.city || !draft.district || !selected().length || invalidQty) {
    return toast('Informe projeto, localização, serviços e quantidades válidas.');
  }
  go('estimate');
}

function applyFilters() {
  db.filter.service = $('filterService').value;
  db.filter.region = $('filterRegion').value.trim();
  go('search');
}

function clearFilters() {
  db.filter = { service: '', region: '', sort: 'rating' };
  go('search');
}

function sortBy(mode) {
  db.filter.sort = mode;
  go('search');
}

function openProfile(id) {
  db.selectedProfile = id;
  go('profile');
}

// "Selecionar para minha obra" no perfil: já atribui os serviços que ele oferece
function chooseProfile() {
  const p = findPro(db.selectedProfile);
  const applicable = selected().filter(s => offers(p, s.id));
  if (!applicable.length) return toast('Esse profissional não oferece os serviços selecionados.');

  applicable.forEach(s => { db.choice.assign[s.id] = p.id; });
  db.choice.mode = 'split';
  go('choice');
}

function choiceNext() {
  db.choice.mode = document.querySelector('input[name="mode"]:checked')?.value || 'split';

  if (db.choice.mode === 'single') {
    db.choice.single = $('singlePro')?.value || '';
  } else {
    selected().forEach(s => { db.choice.assign[s.id] = $('assign_' + s.id).value; });
  }

  const assign = assignments();
  const distinctPros = new Set(Object.values(assign));
  if (Object.keys(assign).length !== selected().length || distinctPros.size > 2) {
    return toast('Escolha até dois profissionais que cubram todos os serviços.');
  }
  go('review');
}

// Cria o projeto com um acordo para cada profissional escolhido
function reviewNext() {
  if (!user() || isPro()) return toast('Entre com uma conta de cliente para continuar.');

  db.draft.street = $('street').value.trim();
  db.draft.district = $('district').value.trim();
  db.draft.cep = $('cep').value.trim();

  const assign = assignments();
  const agreements = [...new Set(Object.values(assign))].map(proId => ({
    proId,
    services: Object.keys(assign).filter(id => assign[id] === proId),
    client: null,
    pro: null,
    review: null
  }));

  const created = {
    id: uid(),
    owner: db.session,
    name: db.draft.name,
    city: db.draft.city,
    district: db.draft.district,
    street: db.draft.street,
    cep: db.draft.cep,
    qty: { ...db.draft.qty },
    notes: { ...db.draft.notes },
    services: [...db.draft.selected],
    estimate: assignmentTotal(assign),
    agreements,
    created: new Date().toISOString()
  };

  db.projects.push(created);
  db.currentProject = created.id;
  go('contact');
}


/* ==========================================================================
   5. CLIENTE: CONTATO, CONFIRMAÇÃO, AVALIAÇÃO E RELATÓRIO
   ========================================================================== */

function openContact(projectId) {
  db.currentProject = projectId;
  go('contact');
}

// Acordo (do projeto atual) com um determinado profissional
function currentAgreement(proId) {
  return project()?.agreements.find(a => a.proId === proId);
}

function copyMessage(proId) {
  const a = currentAgreement(proId);
  if (!a) return;

  const message = messageFor(project(), a, findPro(a.proId));
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(message)
      .then(() => toast('Mensagem copiada.'))
      .catch(() => toast('Não foi possível copiar.'));
  } else {
    prompt('Copie a mensagem:', message);
  }
}

function openWhatsapp(proId) {
  const a = currentAgreement(proId);
  if (!a) return;

  const digits = $('phone_' + proId).value.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) return toast('Informe um número de WhatsApp válido com DDD.');

  const number = digits.startsWith('55') ? digits : '55' + digits;
  const message = messageFor(project(), a, findPro(a.proId));
  window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
}

const REVIEW_LOCKED_MESSAGE = 'Uma avaliação publicada não permite alterar a confirmação nesta demonstração.';

function clientConfirm(projectId, proId, answer) {
  const p = db.projects.find(x => x.id === projectId && x.owner === db.session);
  const a = p?.agreements.find(x => x.proId === proId);

  if (!a) return toast('Acordo não encontrado.');
  if (a.review) return toast(REVIEW_LOCKED_MESSAGE);

  a.client = answer;
  save();
  render();
}

function proConfirm(projectId, answer) {
  const myPro = db.professionals.find(x => x.owner === db.session);
  const p = db.projects.find(x => x.id === projectId);
  const a = p?.agreements.find(x => x.proId === myPro?.id);

  if (!a) return toast('Solicitação não encontrada.');
  if (a.review) return toast(REVIEW_LOCKED_MESSAGE);

  a.pro = answer;
  save();
  render();
}

function openEvaluation(projectId, proId) {
  db.currentProject = projectId;
  db.selectedProfile = proId;
  go('evaluate');
}

const MAX_PHOTO_BYTES = 500000;

function submitReview() {
  const a = currentAgreement(db.selectedProfile);
  if (!a || !isConfirmed(a)) return toast('Avaliação bloqueada.');
  if (a.review) return toast('Este serviço já foi avaliado.');

  const text = $('reviewText').value.trim();
  if (text.length < 10) return toast('Descreva o serviço em pelo menos 10 caracteres.');

  const finish = photo => {
    if (a.review) return toast('Este serviço já foi avaliado.');
    a.review = {
      rating: Number($('reviewRating').value),
      text,
      photo,
      createdAt: new Date().toISOString()
    };
    save();
    go('evaluate');
  };

  const file = $('reviewPhoto').files[0];
  if (!file) return finish('');
  if (file.size > MAX_PHOTO_BYTES) return toast('Foto acima de 500 KB.');

  readFileAsDataURL(file).then(finish, () => toast('Não foi possível ler a imagem.'));
}

function newProject() {
  const fresh = defaultState();
  db.draft = fresh.draft;
  db.choice = fresh.choice;
  go('plan');
}

// Baixa um arquivo .txt com o resumo do projeto
function downloadReport(projectId) {
  const p = db.projects.find(x => x.id === projectId);
  if (!p) return;

  const lines = [
    'CalcuLAR — Relatório demonstrativo do projeto',
    `Projeto: ${p.name}`,
    `Local: ${p.district}, ${p.city}`,
    `Estimativa: ${fmt(p.estimate)}`,
    ...p.services.map(id => `${service(id).name}: ${p.qty[id]} ${service(id).unit}`),
    ...p.agreements.map(a => `${findPro(a.proId)?.name}: ${agreementStatus(a)}`),
    'Valores ilustrativos; não substituem orçamento técnico.'
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'relatorio-calcular.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


/* ==========================================================================
   6. PROFISSIONAL: CADASTRO EM 4 ETAPAS E PAINEL
   ========================================================================== */

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Botão "Continuar": valida e guarda a etapa atual, depois avança
function proNext() {
  const d = db.proDraft;
  const saveStep = { 1: saveProStep1, 2: saveProStep2, 3: saveProStep3, 4: saveProStep4 }[d.step];
  if (saveStep) saveStep(d);
}

function proBack() {
  db.proDraft.step = Math.max(1, db.proDraft.step - 1);
  go('proRegister');
}

function saveProStep1(d) {
  d.name = $('proName').value.trim();
  d.phone = $('proPhone').value.replace(/\D/g, '');
  d.whatsapp = $('proWhatsapp').value.replace(/\D/g, '');

  if (!d.name || d.phone.length < 10 || d.whatsapp.length < 10) return toast('Preencha nome, telefone e WhatsApp com DDD.');
  d.step = 2;
  go('proRegister');
}

function saveProStep2(d) {
  const entries = SERVICES
    .filter(s => $('enable_' + s.id).checked)
    .map(s => [s.id, { rate: Number($('rate_' + s.id).value), desc: $('desc_' + s.id).value.trim() }]);

  const invalid = !entries.length || entries.some(([, x]) => !Number.isFinite(x.rate) || x.rate <= 0 || !x.desc);
  if (invalid) return toast('Escolha serviços com preços e descrições válidos.');

  d.services = Object.fromEntries(entries);
  d.step = 3;
  go('proRegister');
}

function saveProStep3(d) {
  d.city = $('proCity').value.trim();
  d.districts = [...document.querySelectorAll('[data-district]:checked')].map(box => box.dataset.district);

  const extra = $('extraDistrict').value.trim();
  if (extra) d.districts.push(extra);

  if (!d.city || !d.districts.length) return toast('Informe cidade e ao menos um bairro.');
  d.step = 4;
  go('proRegister');
}

// Última etapa: lê as fotos e cria (ou atualiza) o perfil do profissional
function saveProStep4(d) {
  const files = [$('before').files[0], $('after').files[0]];
  if (files.some(f => f && f.size > MAX_PHOTO_BYTES)) return toast('Cada foto deve ter no máximo 500 KB.');

  const readOrEmpty = file => file ? readFileAsDataURL(file) : Promise.resolve('');

  Promise.all(files.map(readOrEmpty)).then(([before, after]) => {
    d.before = before || d.before;
    d.after = after || d.after;
    if (!d.before || !d.after) return toast('Envie fotos ANTES e DEPOIS para ativar o perfil.');

    const existing = db.professionals.find(x => x.owner === db.session);
    const profile = {
      id: existing?.id || 'custom_' + db.session,
      owner: db.session,
      name: d.name,
      role: Object.keys(d.services).map(id => service(id).short).join(' e '),
      city: d.city,
      districts: d.districts,
      services: Object.fromEntries(Object.entries(d.services).map(([id, x]) => [id, x.rate])),
      rating: 0,
      reviews: 0,
      phone: d.whatsapp,
      bio: Object.values(d.services).map(x => x.desc).join(' '),
      before: d.before,
      after: d.after,
      active: true
    };

    db.professionals = db.professionals.filter(x => x.owner !== db.session);
    db.professionals.push(profile);
    save();
    toast('Perfil demonstrativo ativado.');
    go('proDashboard');
  }).catch(() => toast('Falha ao carregar fotos.'));
}

function toggleActive() {
  const p = db.professionals.find(x => x.owner === db.session);
  if (!p) return;
  p.active = !p.active;
  go('proDashboard');
}

// Reabre o cadastro já preenchido com os dados do perfil atual
function editPro() {
  const p = db.professionals.find(x => x.owner === db.session);
  if (!p) return;

  db.proDraft = {
    step: 1,
    name: p.name,
    phone: p.phone,
    whatsapp: p.phone,
    city: p.city,
    districts: [...p.districts],
    services: Object.fromEntries(Object.entries(p.services).map(([id, rate]) => [id, { rate, desc: service(id).desc }])),
    before: p.before,
    after: p.after
  };
  go('proRegister');
}


/* ==========================================================================
   7. INÍCIO
   ========================================================================== */

render();
