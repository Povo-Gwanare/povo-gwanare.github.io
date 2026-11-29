(() => {
  'use strict';

  const input = document.getElementById('searchInput');
  const results = document.getElementById('dictionaryResults');
  const clearButton = document.getElementById('clearSearch');
  const status = document.getElementById('dictionaryStatus');
  const pagination = document.getElementById('dictionaryPagination');
  const pageIndicator = document.getElementById('pageIndicator');
  const previousButton = document.getElementById('previousPage');
  const nextButton = document.getElementById('nextPage');
  const directionButtons = [...document.querySelectorAll('.direction-button')];
  const nav = document.getElementById('mainNav');
  const menuToggle = document.getElementById('menuToggle');
  const PAGE_SIZE = 30;
  let data = null;
  let direction = 'tupyjo-pt';
  let page = 1;
  let matches = [];

  function normalize(value) {
    return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  function currentEntries() {
    return direction === 'tupyjo-pt' ? data.entries : data.reverse_entries;
  }

  function render() {
    if (!data) return;
    const query = normalize(input.value);
    const all = currentEntries();
    if (!query) {
      results.innerHTML = '<div class="dictionary-welcome"><span class="welcome-mark">PG</span><div><strong>Encontre uma palavra</strong><p>Escolha a direção da consulta e digite o termo que deseja localizar. Os resultados serão exibidos como verbetes individuais.</p></div></div>';
      status.textContent = `${all.length.toLocaleString('pt-BR')} registros nesta seção`;
      pagination.hidden = true;
      return;
    }
    if (query.length < 2) {
      results.innerHTML = '<p class="empty">Digite pelo menos duas letras para pesquisar.</p>';
      status.textContent = 'Pesquisa aguardando mais caracteres';
      pagination.hidden = true;
      return;
    }

    const starts = [];
    const contains = [];
    for (const entry of all) {
      const head = normalize(entry.headword);
      const translated = direction === 'tupyjo-pt' ? normalize(entry.definition) : normalize(entry.translation);
      if (head.startsWith(query)) starts.push(entry);
      else if (head.includes(query) || translated.includes(query)) contains.push(entry);
    }
    matches = starts.concat(contains);
    const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
    page = Math.min(page, totalPages);
    const visible = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    if (!visible.length) {
      results.innerHTML = '<div class="no-results"><strong>Nenhum verbete encontrado.</strong><p>Tente outra grafia ou confira se a direção da pesquisa está correta.</p></div>';
    } else {
      results.innerHTML = visible.map(entry => direction === 'tupyjo-pt'
        ? `<article class="entry-card"><div class="entry-top"><h3>${escapeHtml(entry.headword)}</h3><span class="entry-class">${escapeHtml(entry.class || 'Verbete')}</span></div>${entry.pronunciation ? `<p class="pronunciation">[${escapeHtml(entry.pronunciation)}]</p>` : ''}<p class="entry-definition">${escapeHtml(entry.definition)}</p></article>`
        : `<article class="entry-card"><div class="entry-top"><h3>${escapeHtml(entry.headword)}</h3><span class="entry-class">Português</span></div><p class="entry-definition translation">${escapeHtml(entry.translation)}</p></article>`
      ).join('');
    }

    status.textContent = `${matches.length.toLocaleString('pt-BR')} resultado(s) encontrado(s)`;
    pagination.hidden = matches.length <= PAGE_SIZE;
    pageIndicator.textContent = `Página ${page} de ${totalPages}`;
    previousButton.disabled = page <= 1;
    nextButton.disabled = page >= totalPages;
  }

  async function loadDictionary() {
    status.textContent = 'Carregando o dicionário…';
    results.innerHTML = '';
    try {
      const response = await fetch('assets/dictionary.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`O arquivo assets/dictionary.json respondeu com HTTP ${response.status}.`);
      const json = await response.json();
      if (!json || !Array.isArray(json.entries) || !Array.isArray(json.reverse_entries)) {
        throw new Error('O arquivo JSON não contém as listas entries e reverse_entries esperadas.');
      }
      data = json;
      render();
    } catch (error) {
      console.error('Falha ao carregar o dicionário:', error);
      status.textContent = 'Não foi possível carregar o dicionário.';
      results.innerHTML = '<div class="no-results"><strong>Falha ao abrir a base de dados.</strong><p>Confira se o arquivo <code>assets/dictionary.json</code> foi enviado ao GitHub, dentro da pasta assets. Depois atualize a página.</p></div>';
      pagination.hidden = true;
    }
  }

  input?.addEventListener('input', () => { page = 1; render(); });
  clearButton?.addEventListener('click', () => { input.value = ''; page = 1; render(); input.focus(); });
  directionButtons.forEach(button => button.addEventListener('click', () => {
    direction = button.dataset.direction;
    directionButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    input.placeholder = direction === 'tupyjo-pt' ? 'Digite uma palavra em Tupyjó...' : 'Digite uma palavra em português...';
    input.value = '';
    page = 1;
    render();
    input.focus();
  }));
  previousButton?.addEventListener('click', () => { if (page > 1) { page--; render(); } });
  nextButton?.addEventListener('click', () => { if (page * PAGE_SIZE < matches.length) { page++; render(); } });
  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

  loadDictionary();
})();
