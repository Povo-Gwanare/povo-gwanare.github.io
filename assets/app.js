(() => {
  'use strict';

  const DATA_URL = 'assets/dictionary.json';
  const EDITS_URL = 'data/dictionary-edits.json';
  const PAGE_SIZE = 30;
  const input = document.getElementById('searchInput');
  const results = document.getElementById('dictionaryResults');
  const status = document.getElementById('dictionaryStatus');
  const clearButton = document.getElementById('clearSearch');
  const pagination = document.getElementById('dictionaryPagination');
  const pageIndicator = document.getElementById('pageIndicator');
  const previousButton = document.getElementById('previousPage');
  const nextButton = document.getElementById('nextPage');
  const directionButtons = [...document.querySelectorAll('.direction-button')];
  const nav = document.getElementById('mainNav');
  const menuToggle = document.getElementById('menuToggle');

  let entries = [];
  let direction = 'tupyjo-pt';
  let page = 1;
  let matches = [];

  const normalize = value => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();

  const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[char]));

  function applyDictionaryEdits(baseEntries, edits) {
    const updated = baseEntries.map(entry => ({ ...entry }));
    let added = 0, changed = 0, removed = 0;

    for (const edit of edits) {
      if (!edit || !edit.action || !edit.direction) continue;
      const action = String(edit.action).trim();
      const targetWord = String(edit.target_word ?? '').trim();
      const targetDefinition = normalize(edit.target_definition ?? '');
      const matchIndex = updated.findIndex(entry =>
        entry.direction === edit.direction &&
        normalize(entry.word) === normalize(targetWord) &&
        (!targetDefinition || normalize(entry.definition) === targetDefinition)
      );

      if (action === 'adicionar') {
        const word = String(edit.word ?? '').trim();
        const definition = String(edit.definition ?? '').trim();
        if (!word || !definition) continue;
        const exists = updated.some(entry =>
          entry.direction === edit.direction &&
          normalize(entry.word) === normalize(word) &&
          normalize(entry.definition) === normalize(definition)
        );
        if (exists) continue;
        const item = {
          direction: edit.direction,
          word,
          part_of_speech: String(edit.part_of_speech ?? '').trim(),
          definition,
          source_direction: edit.direction === 'tupyjo-pt' ? 'Tupyjó-Português' : 'Português-Tupyjó',
          custom: true
        };
        if (Number.isFinite(Number(edit.page)) && String(edit.page).trim() !== '') item.page = Number(edit.page);
        updated.push(item);
        added++;
      } else if (action === 'corrigir') {
        if (matchIndex < 0) continue;
        const item = updated[matchIndex];
        if (String(edit.word ?? '').trim()) item.word = String(edit.word).trim();
        if (String(edit.part_of_speech ?? '').trim()) item.part_of_speech = String(edit.part_of_speech).trim();
        if (String(edit.definition ?? '').trim()) item.definition = String(edit.definition).trim();
        if (String(edit.page ?? '').trim() && Number.isFinite(Number(edit.page))) item.page = Number(edit.page);
        item.custom_correction = true;
        changed++;
      } else if (action === 'excluir') {
        if (matchIndex < 0) continue;
        updated.splice(matchIndex, 1);
        removed++;
      }
    }

    return { entries: updated, added, changed, removed };
  }

  function getEntriesForCurrentDirection() {
    return entries.filter(entry => entry.direction === direction);
  }

  function render() {
    if (!input || !results || !status) return;
    const query = normalize(input.value);
    const available = getEntriesForCurrentDirection();

    if (!query) {
      results.innerHTML = '<div class="dictionary-welcome"><span class="welcome-mark">PG</span><div><strong>Encontre uma palavra</strong><p>Escolha a direção da consulta e digite o termo que deseja localizar.</p></div></div>';
      status.textContent = `${available.length.toLocaleString('pt-BR')} verbetes nesta seção`;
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
      const word = normalize(entry.word);
      const definition = normalize(entry.definition);
      const grammar = normalize(entry.part_of_speech);
      if (word.startsWith(query)) starts.push(entry);
      else if (word.includes(query) || definition.includes(query) || grammar.includes(query)) contains.push(entry);
    }

    matches = starts.concat(contains);
    const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
    page = Math.min(page, totalPages);
    const visible = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    if (!visible.length) {
      results.innerHTML = '<div class="no-results"><strong>Nenhum verbete encontrado.</strong><p>Tente outra grafia ou confira se a direção da pesquisa está correta.</p></div>';
    } else {
      results.innerHTML = visible.map(entry => {
        const word = escapeHtml(entry.word);
        const definition = escapeHtml(entry.definition);
        const part = entry.part_of_speech ? `<small class="entry-kind">${escapeHtml(entry.part_of_speech)}</small>` : '';
        return `<article class="result-item"><div><strong>${word}</strong>${part}<p class="entry-definition">${definition}</p></div></article>`;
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

  async function loadCollectionAdditions() {
    const apiUrl = 'https://api.github.com/repos/Povo-Gwanare/povo-gwanare.github.io/contents/data/dictionary-entries?ref=main';
    const response = await fetch(apiUrl, {
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json' }
    });

    if (response.status === 404) return [];
    if (!response.ok) {
      throw new Error(`GitHub API respondeu com HTTP ${response.status} ao consultar novos verbetes.`);
    }

    const files = await response.json();
    if (!Array.isArray(files)) return [];

    const jsonFiles = files.filter(file =>
      file && file.type === 'file' && typeof file.name === 'string' && file.name.toLowerCase().endsWith('.json')
    );

    const records = await Promise.all(jsonFiles.map(async file => {
      try {
        const itemResponse = await fetch(file.download_url, { cache: 'no-store' });
        if (!itemResponse.ok) return null;
        return await itemResponse.json();
      } catch (error) {
        console.warn('Não foi possível abrir o verbete adicional:', file.name, error);
        return null;
      }
    }));

    return records.filter(Boolean).map(item => ({
      ...item,
      action: 'adicionar'
    }));
  }

  async function loadDictionary() {
    if (!input || !results || !status) return;
    status.textContent = 'Carregando o dicionário…';
    try {
      const [baseResponse, legacyEditsResponse, collectionAdditions] = await Promise.all([
        fetch(DATA_URL, { cache: 'no-store' }),
        fetch(EDITS_URL, { cache: 'no-store' }).catch(() => null),
        loadCollectionAdditions().catch(error => {
          console.warn('Não foi possível consultar novos verbetes cadastrados no painel:', error);
          return [];
        })
      ]);

      if (!baseResponse.ok) throw new Error('Não foi possível carregar assets/dictionary.json.');
      const baseData = await baseResponse.json();
      const legacyEdits = legacyEditsResponse && legacyEditsResponse.ok
        ? await legacyEditsResponse.json()
        : [];

      if (!Array.isArray(baseData.entries)) throw new Error('Formato da base original não reconhecido.');
      const allEdits = [
        ...(Array.isArray(legacyEdits) ? legacyEdits : []),
        ...collectionAdditions
      ];
      const result = applyDictionaryEdits(baseData.entries, allEdits);
      entries = result.entries;

      status.dataset.baseCount = String(baseData.entries.length);
      status.dataset.customAdded = String(result.added);
      render();
    } catch (error) {
      console.error('Falha ao carregar o dicionário:', error);
      status.textContent = 'Não foi possível carregar o dicionário.';
      results.innerHTML = '<div class="no-results"><strong>Falha ao abrir a base de dados.</strong><p>Confira se assets/dictionary.json e data/dictionary-entries estão disponíveis no repositório.</p></div>';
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

  previousButton?.addEventListener('click', () => { if (page > 1) { page--; render(); } });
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
