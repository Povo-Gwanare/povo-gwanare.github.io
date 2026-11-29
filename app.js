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
  let entries = [];
  let direction = 'tupyjo-pt';
  let page = 1;
  let matches = [];

  function normalize(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR')
      .trim();
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }

  function getHeadword(entry) {
    return direction === 'tupyjo-pt' ? entry.tupyjo : entry.portugues;
  }

  function getDefinition(entry) {
    return direction === 'tupyjo-pt' ? entry.portugues : entry.tupyjo;
  }

  function entryBelongsToDirection(entry) {
    const d = normalize(entry.direcao || '');
    return direction === 'tupyjo-pt'
      ? d.includes('tupyjo') && d.includes('portugues')
      : d.includes('portugues') && d.includes('tupyjo');
  }

  function render() {
    if (!input || !results || !status) return;

    const query = normalize(input.value);
    const available = entries.filter(entry => entryBelongsToDirection(entry));

    if (!query) {
      results.innerHTML = '<div class="dictionary-welcome"><span class="welcome-mark">PG</span><div><strong>Encontre uma palavra</strong><p>Escolha a direção da consulta e digite o termo que deseja localizar. Os resultados serão exibidos como verbetes individuais.</p></div></div>';
      status.textContent = `${available.length.toLocaleString('pt-BR')} registros nesta seção`;
      if (pagination) pagination.hidden = true;
      return;
    }

    if (query.length < 2) {
      results.innerHTML = '<p class="empty">Digite pelo menos duas letras para pesquisar.</p>';
      status.textContent = 'Pesquisa aguardando mais caracteres';
      if (pagination) pagination.hidden = true;
      return;
    }

    const starts = [];
    const contains = [];

    for (const entry of available) {
      const head = normalize(getHeadword(entry));
      const definition = normalize(getDefinition(entry));
      if (head.startsWith(query)) starts.push(entry);
      else if (head.includes(query) || definition.includes(query)) contains.push(entry);
    }

    matches = starts.concat(contains);
    const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
    page = Math.min(page, totalPages);
    const visible = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    if (!visible.length) {
      results.innerHTML = '<div class="no-results"><strong>Nenhum verbete encontrado.</strong><p>Tente outra grafia ou confira se a direção da pesquisa está correta.</p></div>';
    } else {
      results.innerHTML = visible.map(entry => {
        const headword = escapeHtml(getHeadword(entry));
        const definition = escapeHtml(getDefinition(entry));
        const note = entry.observacao ? `<p class="pronunciation">${escapeHtml(entry.observacao)}</p>` : '';
        const className = direction === 'tupyjo-pt' ? 'Verbete' : 'Tupyjó';
        return `<article class="entry-card">
          <div class="entry-top">
            <h3>${headword}</h3>
            <span class="entry-class">${className}</span>
          </div>
          <p class="entry-definition">${definition}</p>
          ${note}
        </article>`;
      }).join('');
    }

    status.textContent = `${matches.length.toLocaleString('pt-BR')} resultado(s) encontrado(s)`;
    if (pagination) {
      pagination.hidden = matches.length <= PAGE_SIZE;
      if (pageIndicator) pageIndicator.textContent = `Página ${page} de ${totalPages}`;
      if (previousButton) previousButton.disabled = page <= 1;
      if (nextButton) nextButton.disabled = page >= totalPages;
    }
  }

  async function loadDictionary() {
    if (!status || !results) return;
    status.textContent = 'Carregando o dicionário…';
    results.innerHTML = '';

    try {
      const response = await fetch('dictionary.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`dictionary.json respondeu com HTTP ${response.status}.`);
      const json = await response.json();

      // O arquivo publicado atualmente é uma lista simples de objetos.
      // Também aceita a estrutura antiga { entries, reverse_entries }.
      if (Array.isArray(json)) {
        entries = json.filter(item => item && item.tupyjo && item.portugues);
      } else if (json && Array.isArray(json.entries) && Array.isArray(json.reverse_entries)) {
        entries = [
          ...json.entries.map(item => ({
            tupyjo: item.headword,
            portugues: item.definition,
            direcao: 'Tupyjó → Português',
            observacao: item.observacao || ''
          })),
          ...json.reverse_entries.map(item => ({
            tupyjo: item.translation,
            portugues: item.headword,
            direcao: 'Português → Tupyjó',
            observacao: item.observacao || ''
          }))
        ];
      } else {
        throw new Error('Formato de dictionary.json não reconhecido.');
      }

      render();
    } catch (error) {
      console.error('Falha ao carregar o dicionário:', error);
      status.textContent = 'Não foi possível carregar o dicionário.';
      results.innerHTML = '<div class="no-results"><strong>Falha ao abrir a base de dados.</strong><p>Verifique se o arquivo dictionary.json está na raiz do site.</p></div>';
      if (pagination) pagination.hidden = true;
    }
  }

  input?.addEventListener('input', () => { page = 1; render(); });
  clearButton?.addEventListener('click', () => {
    input.value = '';
    page = 1;
    render();
    input.focus();
  });

  directionButtons.forEach(button => button.addEventListener('click', () => {
    direction = button.dataset.direction;
    directionButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    input.placeholder = direction === 'tupyjo-pt'
      ? 'Digite uma palavra em Tupyjó...'
      : 'Digite uma palavra em português...';
    input.value = '';
    page = 1;
    render();
    input.focus();
  }));

  previousButton?.addEventListener('click', () => {
    if (page > 1) { page--; render(); }
  });
  nextButton?.addEventListener('click', () => {
    if (page * PAGE_SIZE < matches.length) { page++; render(); }
  });

  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Abrir menu');
  }));

  loadDictionary();
})();
