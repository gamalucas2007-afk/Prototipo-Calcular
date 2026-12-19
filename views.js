/* ==========================================================================
   views.js: cada função devolve o HTML de uma tela.
   Só monta texto: quem reage aos cliques é o app.js (data-action="...").
   ========================================================================== */
'use strict';


/* ==========================================================================
   TELAS DE ENTRADA
   ========================================================================== */

function welcome() {
  return html`
    <div class="hero welcome-hero">
      <div class="hero-copy">
        <span class="tag">BEM-VINDO À CALCULAR</span>
        <h1>Sua obra começa com uma boa escolha.</h1>
        <p>Calcule uma estimativa e encontre quem faz acontecer na sua região.</p>
      </div>
      <img class="hero-image" src="assets/welcome-obra.webp" alt="Profissionais planejando uma obra" fetchpriority="high">
    </div>
    <h2>Como você quer usar o CalcuLAR?</h2>
    <div class="grid">
      <div class="card role-card">
        <h3>Preciso de um profissional</h3>
        <p>Quero planejar e cuidar da minha obra.</p>
        ${btn('Sou cliente', 'registerClient', 'primary block')}
      </div>
      <div class="card role-card">
        <h3>Sou profissional</h3>
        <p>Quero mostrar meu trabalho e ser encontrado.</p>
        ${btn('Sou profissional', 'registerPro', 'primary block')}
      </div>
    </div>
    <div class="actions">${btn('Já tenho conta · Entrar', 'login')}</div>
    <p class="mini">Do primeiro cálculo ao contato direto. A negociação é sempre entre você e o profissional.</p>`;
}

function login() {
  return html`
    ${head('SUA CONTA', 'Que bom ter você aqui.', 'Entre na sua conta ou crie uma em poucos passos.')}
    <div class="card">
      ${field('email', 'E-mail', '', 'email', 'autocomplete="username"')}
      ${field('password', 'Senha', '', 'password', 'autocomplete="current-password"')}
      <div class="actions">
        ${btn('Entrar na minha conta', 'loginSubmit', 'primary')}
        ${btn('Esqueci minha senha', 'recover')}
      </div>
    </div>
    <div class="actions">
      ${btn('Criar conta de cliente', 'registerClient')}
      ${btn('Criar conta profissional', 'registerPro')}
    </div>
    ${notice('A autenticação é demonstrativa e local a este navegador. Não utilize senhas reais.')}`;
}

function register() {
  const title = db.registerRole === 'pro' ? 'Crie sua conta profissional.' : 'Primeira vez? Crie sua conta.';
  return html`
    ${head('SUA CONTA', title, 'Use um e-mail de demonstração e uma senha.')}
    <div class="card">
      ${field('name', 'Nome completo *', '', 'text', 'autocomplete="name"')}
      ${field('email', 'E-mail *', '', 'email')}
      ${field('password', 'Senha (mínimo 8 caracteres) *', '', 'password')}
      ${field('confirm', 'Confirmar senha *', '', 'password')}
      <label class="checkbox"><input id="terms" type="checkbox"> Li os termos de uso desta demonstração.</label>
      ${btn('Criar conta', 'registerSubmit', 'primary block')}
    </div>
    ${notice('Dados guardados apenas neste navegador. Não há cadastro online nem verificação de e-mail.')}`;
}

function recover() {
  return html`
    ${head('SUA CONTA', 'Recuperar acesso', 'Nesta versão local não há envio de e-mails.')}
    <div class="card">
      ${field('email', 'E-mail da conta', '', 'email')}
      ${btn('Redefinir senha nesta demonstração', 'recoverSubmit', 'primary block')}
    </div>
    ${btn('Voltar ao login', 'login')}`;
}


/* ==========================================================================
   CLIENTE: INÍCIO, PLANEJAMENTO E ESTIMATIVA
   ========================================================================== */

function home() {
  if (!user()) return welcome();
  if (isPro()) return proDashboard();

  const myProjects = db.projects.filter(p => p.owner === db.session);
  const projectsText = myProjects.length
    ? `${myProjects.length} projeto(s) salvo(s).`
    : 'Seu primeiro projeto começa aqui.';

  return html`
    ${head('CLIENTE', `Olá, ${esc(firstName(user().name))}!`, 'O próximo passo da sua obra está aqui.')}
    <div class="hero home-hero">
      <div class="hero-copy">
        <h2>Quanto pode custar sua obra?</h2>
        <p>Informe os serviços e o tamanho. Veja uma estimativa para sua região.</p>
        ${btn('Calcular orçamento', 'plan', 'primary')}
      </div>
      <img class="hero-image" src="assets/rafael-depois.webp" alt="Ambiente residencial reformado">
    </div>
    <div class="grid">
      <div class="card">
        <h3>Continue seu projeto</h3>
        <p>${projectsText}</p>
        ${btn('Ver meus projetos', 'projects')}
      </div>
      <div class="card">
        <h3>Gente que transforma espaços</h3>
        <p>Pesquise profissionais por região, serviço e preço.</p>
        ${btn('Buscar profissionais', 'search')}
      </div>
    </div>`;
}

// Cartão com quantidade e observação de um serviço escolhido
function serviceFormCard(s) {
  const byArea = s.unit === 'm²';
  return html`
    <div class="card">
      <h3>${s.name}</h3>
      <span class="pill on">${byArea ? 'Preço por m²' : 'Valor fixo por serviço'}</span>
      ${field('qty_' + s.id, byArea ? 'Área (m²) *' : 'Quantidade de serviços *', db.draft.qty[s.id], 'number', `min="0.1" step="${byArea ? '0.5' : '1'}"`)}
      ${ta('note_' + s.id, 'O que está incluído?', db.draft.notes[s.id] || s.desc)}
    </div>`;
}

function plan() {
  const servicePills = SERVICES.map(s => pill(s.short, db.draft.selected.includes(s.id), 'toggle:' + s.id)).join('');

  return html`
    ${head('CLIENTE • ORÇAMENTO / DADOS', 'Vamos planejar sua obra?', 'Escolha um ou mais serviços. Depois, conte o que precisa ser feito.')}
    <div class="card">
      ${field('projectName', 'Nome do projeto', db.draft.name)}
      <div>${servicePills}</div>
      <p class="mini">${db.draft.selected.length} serviço(s) selecionado(s).</p>
    </div>
    <h2>Onde será a obra?</h2>
    <div class="grid">
      ${field('city', 'Cidade e estado *', db.draft.city)}
      ${field('district', 'Bairro *', db.draft.district)}
    </div>
    ${selected().map(serviceFormCard).join('')}
    <p class="mini">* Campos obrigatórios. Valores demonstrativos de mão de obra, sem materiais.</p>
    <div class="actions">${btn('Calcular estimativa regional', 'calculate', 'primary')}</div>`;
}

function estimate() {
  const subtitle = `${esc(db.draft.name)} · ${esc(db.draft.district)} · ${esc(db.draft.city)}`;

  const serviceCards = selected().map(s => html`
    <div class="card">
      <div class="row">
        <b>${s.name}</b>
        <b class="price">${fmt(s.rate * db.draft.qty[s.id])}</b>
      </div>
      <p class="mini">Média demonstrativa: ${fmt(s.rate)} / ${s.unit} · ${db.draft.qty[s.id]} ${s.unit}</p>
    </div>`).join('');

  return html`
    ${head('CLIENTE • ORÇAMENTO / ESTIMATIVA', 'Uma ideia clara do custo.', subtitle)}
    <b>Mão de obra · sem materiais</b>
    ${serviceCards}
    ${totalBox('Total estimado', total(), `Soma dos ${selected().length} serviços selecionados.`)}
    ${notice('<b>Não é um preço fechado.</b><p>O valor final depende da visita e da negociação com o profissional. Materiais não incluídos. Médias ilustrativas, não dados regionais reais.</p>')}
    <div class="actions">
      ${btn('Buscar profissionais para esta obra', 'search', 'primary')}
      ${btn('Editar serviços e medidas', 'plan')}
    </div>`;
}


/* ==========================================================================
   CLIENTE: BUSCA E PERFIL DOS PROFISSIONAIS
   ========================================================================== */

function resultCard(p) {
  return html`
    <div class="card result-card">
      ${person(p)}
      ${photos(p)}
      <p>${esc(p.bio)}</p>
      <p>${priceList(p)}</p>
      ${btn('Ver perfil e serviços', 'profile:' + p.id, 'block')}
    </div>`;
}

function search() {
  const found = filteredPros();
  const serviceOptions = SERVICES
    .map(s => `<option value="${s.id}" ${db.filter.service === s.id ? 'selected' : ''}>${s.short}</option>`)
    .join('');

  const results = found.length
    ? `<div class="results-grid">${found.map(resultCard).join('')}</div>`
    : '<div class="empty">Nenhum profissional encontrado. Experimente limpar os filtros.</div>';

  return html`
    ${head('CLIENTE', 'Encontre quem faz.', 'Profissionais que atendem à região da sua obra.')}
    <div class="grid">
      <label class="field">Buscar por serviço<select id="filterService"><option value="">Todos os serviços</option>${serviceOptions}</select></label>
      ${field('filterRegion', 'Região', db.filter.region)}
    </div>
    <div class="actions">
      ${btn('Melhor pontuação', 'sort:rating', db.filter.sort === 'rating' ? 'ghost' : '')}
      ${btn('Menor preço', 'sort:price', db.filter.sort === 'price' ? 'ghost' : '')}
      ${btn('Aplicar filtros', 'applyFilters', 'primary')}
      ${btn('Limpar', 'clearFilters')}
    </div>
    <p class="muted">${found.length} perfis encontrados. Valores e avaliações ilustrativos.</p>
    ${results}
    <div class="actions">${btn('Escolher atendimento para minha obra', 'choice', 'primary')}</div>`;
}

function profile() {
  const p = findPro(db.selectedProfile);
  if (!p) return search();

  const serviceCards = Object.entries(p.services).map(([id, rate]) => html`
    <div class="card">
      <div class="row">
        <b>${service(id).name}</b>
        <b>${fmt(rate)} / ${service(id).unit}</b>
      </div>
      <p class="mini">${service(id).desc}</p>
    </div>`).join('');

  const portfolioNote = p.owner
    ? '<p class="mini">Fotos cadastradas pelo profissional.</p>'
    : '<p class="mini">Portfólio ilustrativo do protótipo Figma.</p>';

  const reviews = publicReviews(p.id);
  const reviewList = reviews.length
    ? reviews.map(r => html`
        <div class="review-summary">
          <b>★ ${r.review.rating}/5</b>
          <p>${esc(r.review.text)}</p>
          ${r.review.photo ? `<img class="review-photo" src="${r.review.photo}" alt="Foto da avaliação">` : ''}
        </div>`).join('')
    : '<p class="mini">Ainda não há avaliações publicadas nesta demonstração.</p>';

  return html`
    ${head('CLIENTE • PERFIL PROFISSIONAL', 'Cuidado em cada detalhe.')}
    <div class="card">
      ${person(p)}
      <p>${esc(p.bio)}</p>
    </div>
    <h2>Serviços e preços</h2>
    ${serviceCards}
    <h2>Onde atende</h2>
    <p>${esc(p.city)} · ${p.districts.map(esc).join(', ')}</p>
    <h2>Obras que já transformei</h2>
    ${photos(p)}
    ${portfolioNote}
    <div class="actions">
      ${btn('Selecionar para minha obra', 'chooseProfile', 'primary')}
      ${btn('Voltar aos profissionais', 'search')}
    </div>
    <div class="card">
      <h3>Avaliações após confirmação bilateral</h3>
      ${reviewList}
    </div>`;
}


/* ==========================================================================
   CLIENTE: ESCOLHA DO ATENDIMENTO E REVISÃO
   ========================================================================== */

function choice() {
  const ids = selected().map(s => s.id);
  const availableForAll = activePros().filter(p => ids.every(id => offers(p, id)));
  const assign = assignments();

  const singleProOptions = availableForAll.map(p => {
    const price = ids.reduce((sum, id) => sum + p.services[id] * db.draft.qty[id], 0);
    return `<option value="${p.id}" ${db.choice.single === p.id ? 'selected' : ''}>${esc(p.name)} — ${fmt(price)}</option>`;
  }).join('');

  const singleProSelect = availableForAll.length
    ? `<label class="field">Profissional<select id="singlePro">${singleProOptions}</select></label>`
    : '<p class="error">Não há um profissional que ofereça todos esses serviços.</p>';

  const assignSelects = selected().map(s => {
    const options = activePros()
      .filter(p => offers(p, s.id))
      .map(p => `<option value="${p.id}" ${db.choice.assign[s.id] === p.id ? 'selected' : ''}>${esc(p.name)} · ${fmt(p.services[s.id])}/${s.unit}</option>`)
      .join('');
    return `<label class="field">${s.name}<select id="assign_${s.id}"><option value="">Escolher profissional</option>${options}</select></label>`;
  }).join('');

  return html`
    ${head('CLIENTE • ESCOLHA DO ATENDIMENTO', 'Quem vai cuidar da obra?', 'Compare: uma pessoa para tudo ou até dois profissionais com serviços definidos.')}
    <div class="card">
      <label class="checkbox"><input type="radio" name="mode" value="single" ${db.choice.mode === 'single' ? 'checked' : ''}> <b>Um profissional para tudo</b></label>
      <p class="mini">Aparecem apenas profissionais que oferecem todos os serviços selecionados.</p>
      ${singleProSelect}
    </div>
    <div class="card">
      <label class="checkbox"><input type="radio" name="mode" value="split" ${db.choice.mode === 'split' ? 'checked' : ''}> <b>Até dois profissionais</b></label>
      <p class="mini">Selecione quem fará cada serviço.</p>
      ${assignSelects}
    </div>
    ${totalBox('Estimativa com profissionais', assignmentTotal(assign), 'Não representa contratação definitiva.')}
    <div class="actions">
      ${btn('Continuar para revisão', 'choiceNext', 'primary')}
      ${btn('Voltar à busca', 'search')}
    </div>`;
}

function review() {
  const assign = assignments();
  const proIds = [...new Set(Object.values(assign))];

  const proCards = proIds.map(proId => {
    const p = findPro(proId);
    const lines = Object.entries(assign)
      .filter(([, id]) => id === proId)
      .map(([id]) => `<p>${service(id).name} · ${db.draft.qty[id]} ${service(id).unit} × ${fmt(p.services[id])} = <b>${fmt(db.draft.qty[id] * p.services[id])}</b></p>`)
      .join('');
    return `<div class="card">${person(p)}${lines}</div>`;
  }).join('');

  return html`
    ${head('CLIENTE • REVISÃO FINAL', 'Confira antes de continuar.', `${esc(db.draft.name)} · ${selected().length} serviços, ${proIds.length} profissional(is)`)}
    <div class="card">
      <h3>Local da obra</h3>
      ${field('street', 'Rua, número e complemento', db.draft.street)}
      <div class="grid">
        ${field('district', 'Bairro', db.draft.district)}
        ${field('cep', 'CEP (opcional)', db.draft.cep)}
      </div>
      <p>${esc(db.draft.city)}</p>
      <p class="mini">O endereço só será incluído na mensagem de contato se você optar por enviá-lo.</p>
    </div>
    ${proCards}
    ${totalBox('Total de referência', assignmentTotal(assign), 'Os valores poderão mudar após a negociação.')}
    <div class="actions">
      ${btn('Confirmar seleção e preparar contato', 'reviewNext', 'primary')}
      ${btn('Editar atendimento', 'choice')}
    </div>`;
}


/* ==========================================================================
   CLIENTE: CONTATO, PROJETOS E AVALIAÇÃO
   ========================================================================== */

function contact() {
  const p = project();
  if (!p) return projects();

  const cards = p.agreements.map(a => {
    const pr = findPro(a.proId);
    return html`
      <div class="card">
        ${person(pr)}
        <h3>Prévia da mensagem</h3>
        <div class="preview">${esc(messageFor(p, a, pr))}</div>
        ${field('phone_' + a.proId, 'WhatsApp com DDD', pr.phone || '', 'tel')}
        <div class="actions">
          ${btn('Abrir conversa no WhatsApp', 'whatsapp:' + a.proId, 'primary')}
          ${btn('Copiar mensagem', 'copy:' + a.proId)}
        </div>
        <p class="mini">Negociação e visita técnica fora da plataforma.</p>
      </div>`;
  }).join('');

  return html`
    ${head('CLIENTE • CONTATO DIRETO', 'Agora é hora de conversar.', 'Envie uma mensagem para cada profissional.')}
    ${totalBox('Estimativa aprovada por você', p.estimate, 'Nenhum acordo é fechado automaticamente.')}
    ${cards}
    <div class="actions">${btn('Ver meus projetos e confirmações', 'projects', 'primary')}</div>`;
}

// Cor da etiqueta de status: "no" (vermelha), "pending" (amarela) ou nenhuma (verde)
function badgeClass(status) {
  if (status === 'Não confirmado') return 'no';
  if (status === 'Aguardando confirmação') return 'pending';
  return '';
}

// Cartão de um acordo dentro de "Meus projetos"
function agreementCard(p, a) {
  const pr = findPro(a.proId);
  const status = agreementStatus(a);
  const confirmAction = answer => `clientConfirm:${p.id}:${a.proId}:${answer}`;
  const evaluateButton = isConfirmed(a)
    ? btn(a.review ? 'Ver avaliação' : 'Avaliar serviço', `evaluate:${p.id}:${a.proId}`, 'primary')
    : '';

  return html`
    <div class="card">
      ${person(pr)}
      <p>Serviços: ${a.services.map(id => service(id).short).join(', ')}</p>
      <span class="badge ${badgeClass(status)}">${status}</span>
      <p class="mini">Sua resposta: ${answerLabel(a.client, 'Pendente')} · Profissional: ${answerLabel(a.pro, 'Pendente')}</p>
      <div class="actions">
        ${btn('Sim, foi fechado', confirmAction('yes'))}
        ${btn('Não foi fechado', confirmAction('no'))}
        ${evaluateButton}
      </div>
    </div>`;
}

function projects() {
  const list = db.projects.filter(p => p.owner === db.session);

  const projectCards = list.map(p => html`
    <div class="card">
      <div class="row">
        <div>
          <h3>${esc(p.name)}</h3>
          <p class="mini">${esc(p.district)} · ${esc(p.city)} · ${p.services.length} serviços</p>
        </div>
        <span class="tag">${fmt(p.estimate)}</span>
      </div>
      ${p.agreements.map(a => agreementCard(p, a)).join('')}
      <div class="actions">
        ${btn('Rever mensagens', 'openContact:' + p.id)}
        ${btn('Relatório textual', 'report:' + p.id)}
      </div>
    </div>`).join('');

  return html`
    ${head('CLIENTE', 'Meus projetos', 'Acompanhe cada acordo separadamente.')}
    <div class="actions">${btn('Criar novo projeto', 'newProject', 'primary')}</div>
    ${list.length ? projectCards : '<div class="empty">Você ainda não criou projetos.</div>'}`;
}

// Estrelas (1 a 5) e o campo escondido que guarda a nota
function ratingField() {
  const stars = [1, 2, 3, 4, 5].map(n =>
    `<label class="rating-option"><input type="radio" name="ratingStar" value="${n}" ${n === 5 ? 'checked' : ''} aria-label="${n} estrela(s)"><span data-star="${n}">★</span></label>`
  ).join('');
  const hiddenOptions = [5, 4, 3, 2, 1].map(n => `<option value="${n}">${n}</option>`).join('');

  return html`
    <fieldset class="rating-field">
      <legend>Sua nota, de 1 a 5 estrelas</legend>
      <div class="rating-stars">${stars}</div>
      <p class="mini" id="ratingLabel">5 de 5 estrelas</p>
      <select id="reviewRating" hidden aria-hidden="true" tabindex="-1">${hiddenOptions}</select>
    </fieldset>`;
}

function evaluate() {
  const p = project();
  const a = p?.agreements.find(x => x.proId === db.selectedProfile);
  if (!a || !isConfirmed(a)) return notice('Avaliação indisponível até as duas partes confirmarem o mesmo acordo.');

  const pr = findPro(a.proId);

  // Avaliação já enviada (somente leitura) ou formulário para enviar
  const reviewContent = a.review
    ? html`
        <p>Nota: ${a.review.rating}/5</p>
        <p>${esc(a.review.text)}</p>
        ${a.review.photo ? `<img src="${a.review.photo}" alt="Foto da avaliação" style="max-width:100%;border-radius:10px">` : ''}`
    : html`
        ${ratingField()}
        ${ta('reviewText', 'Conte como foi o serviço *')}
        <label class="field">Foto do serviço (opcional, até 500 KB)<input type="file" id="reviewPhoto" accept="image/*"></label>
        ${btn('Publicar avaliação demonstrativa', 'submitReview', 'primary block')}`;

  return html`
    ${head('CLIENTE • AVALIAÇÃO LIBERADA', 'Como foi o trabalho?', 'Depois da obra, sua experiência ajuda outras pessoas a escolher.')}
    <div class="card">
      ${person(pr)}
      <p class="success">✓ Você e o profissional confirmaram o mesmo acordo.</p>
      ${reviewContent}
    </div>
    ${btn('Voltar aos projetos', 'projects')}`;
}


/* ==========================================================================
   PROFISSIONAL: CADASTRO EM 4 ETAPAS E PAINEL
   ========================================================================== */

const PRO_STEP_TITLES = [
  'Vamos apresentar você.',
  'O que você faz e quanto cobra?',
  'Onde você pode atender?',
  'Mostre a transformação.'
];

function proStep1(d) {
  return html`
    <div class="card">
      ${field('proName', 'Nome completo *', d.name || user()?.name || '')}
      ${field('proCpf', 'CPF (somente demonstração, não informe CPF real)', d.cpf || '')}
      ${field('proPhone', 'Telefone com DDD *', d.phone || '', 'tel')}
      ${field('proWhatsapp', 'WhatsApp com DDD *', d.whatsapp || '', 'tel')}
    </div>`;
}

function proStep2(d) {
  const serviceCards = SERVICES.map(s => html`
    <div class="card">
      <label class="checkbox"><input type="checkbox" id="enable_${s.id}" ${d.services[s.id] ? 'checked' : ''}> <b>${s.name}</b></label>
      ${field('rate_' + s.id, `Preço por ${s.unit} (${s.id === 'eletrica' ? 'fixo' : 'por área'})`, d.services[s.id]?.rate || s.rate, 'number', 'min="1" step="1"')}
      ${ta('desc_' + s.id, 'O que está incluído?', d.services[s.id]?.desc || s.desc)}
    </div>`).join('');

  return `<p>Escolha todos os serviços que oferece e defina os valores.</p>${serviceCards}`;
}

function proStep3(d) {
  const districtBoxes = DISTRICT_OPTIONS
    .map(b => `<label class="checkbox"><input type="checkbox" data-district="${b}" ${d.districts.includes(b) ? 'checked' : ''}> ${b}</label>`)
    .join('');

  return html`
    <div class="card">
      ${field('proCity', 'Cidade e estado *', d.city || 'Belo Horizonte, MG')}
      <p>Selecione pelo menos um bairro:</p>
      ${districtBoxes}
      ${field('extraDistrict', 'Outro bairro (opcional)', '')}
    </div>`;
}

function proStep4(d) {
  return html`
    <div class="card">
      <p>Um par de fotos da mesma obra, antes e depois, é obrigatório para ativar o perfil nesta demonstração.</p>
      <div class="grid">
        <label class="field">Foto ANTES *<input type="file" id="before" accept="image/*"></label>
        <label class="field">Foto DEPOIS *<input type="file" id="after" accept="image/*"></label>
      </div>
      ${d.before || d.after ? photos(d) : ''}
      <p class="filehint">Cada imagem deve ter no máximo 500 KB. As fotos ficam salvas apenas no navegador.</p>
    </div>`;
}

function proRegister() {
  const d = db.proDraft;
  const step = d.step || 1;
  const stepContent = [proStep1, proStep2, proStep3, proStep4][Math.min(step, 4) - 1](d);
  const stepBars = [1, 2, 3, 4].map(n => `<span class="${n <= step ? 'on' : ''}"></span>`).join('');

  return html`
    ${head('PROFISSIONAL • CADASTRO', PRO_STEP_TITLES[Math.min(step, 4) - 1], 'Complete as quatro etapas para ativar seu perfil nas buscas.')}
    <div class="step">CADASTRO PROFISSIONAL • ETAPA ${step} DE 4</div>
    <div class="steps">${stepBars}</div>
    ${stepContent}
    <div class="actions">
      ${step > 1 ? btn('Voltar', 'proBack') : ''}
      ${btn(step === 4 ? 'Ativar perfil' : 'Continuar', 'proNext', 'primary')}
    </div>`;
}

// Cartão de uma solicitação (acordo) no painel do profissional
function requestCard(project, a) {
  const status = agreementStatus(a);
  const clientName = db.accounts.find(u => u.id === project.owner)?.name || 'Cliente';

  const confirmedNote = isConfirmed(a)
    ? '<p class="success">✓ Acordo confirmado por ambas as partes. O cliente já pode avaliar o serviço.</p>'
    : '';

  const reviewSummary = a.review
    ? html`
        <div class="review-summary">
          <b>Avaliação do cliente: ${a.review.rating}/5 ★</b>
          <p>${esc(a.review.text)}</p>
          ${a.review.photo ? `<img class="review-photo" src="${a.review.photo}" alt="Foto enviada na avaliação">` : ''}
        </div>`
    : '';

  return html`
    <div class="card">
      <h3>${esc(project.name)}</h3>
      <p>${a.services.map(id => service(id).name).join(', ')}</p>
      <p class="mini">Cliente: ${esc(clientName)} · ${esc(project.district)}</p>
      <span class="badge ${status === 'Aguardando confirmação' ? 'pending' : ''}">${status}</span>
      <p>Cliente respondeu: ${answerLabel(a.client, 'Ainda não')}</p>
      <p>Sua resposta: ${answerLabel(a.pro, 'Pendente')}</p>
      ${confirmedNote}
      <div class="actions">
        ${btn('Sim, foi fechado', `proConfirm:${project.id}:yes`)}
        ${btn('Não foi fechado', `proConfirm:${project.id}:no`)}
      </div>
      ${reviewSummary}
    </div>`;
}

function proDashboard() {
  if (!user()) return login();

  const p = db.professionals.find(x => x.owner === db.session);
  if (!p) {
    return html`
      ${head('PROFISSIONAL', 'Complete seu cadastro', 'Você precisa concluir as quatro etapas antes de aparecer nas buscas.')}
      ${btn('Continuar cadastro', 'proRegister', 'primary')}`;
  }

  // Todos os acordos de todos os projetos que envolvem este profissional
  const requests = db.projects.flatMap(project =>
    project.agreements.filter(a => a.proId === p.id).map(a => ({ project, a }))
  );

  const requestList = requests.length
    ? requests.map(({ project, a }) => requestCard(project, a)).join('')
    : '<div class="empty">Nenhuma solicitação demonstrativa vinculada a este perfil.</div>';

  return html`
    ${head('PROFISSIONAL • MEU PAINEL', `Olá, ${esc(firstName(p.name))}!`, 'Seu trabalho, seus contatos e seus acordos em um só lugar.')}
    <div class="dashboard-grid">
      <div class="card dashboard-profile">
        <h2>Meu perfil</h2>
        ${person(p)}
        <p><span class="badge ${p.active ? '' : 'no'}">${p.active ? 'Perfil ativo nas buscas' : 'Perfil desativado'}</span></p>
        <p>WhatsApp: ${esc(p.phone || 'Não informado')}</p>
        <p>${priceList(p)}</p>
        <p>${p.districts.map(esc).join(', ')}</p>
        <div class="actions">
          ${btn(p.active ? 'Desativar perfil' : 'Ativar perfil', 'toggleActive')}
          ${btn('Editar cadastro', 'editPro')}
        </div>
      </div>
      <div class="card dashboard-portfolio">
        <h2>Meu portfólio</h2>
        ${photos(p)}
        <p class="mini">Clique em uma imagem para ampliar.</p>
      </div>
    </div>
    <h2>Solicitações e confirmações</h2>
    ${requestList}
    <p class="mini">As confirmações são registradas somente neste navegador. Não há sincronização com outras pessoas ou dispositivos.</p>`;
}
