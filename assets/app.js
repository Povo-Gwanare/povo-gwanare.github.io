(() => {
  const DATA_URL = 'assets/dictionary.json';
  const PAGE_SIZE = 30;
  const input = document.getElementById('searchInput');
  const results = document.getElementById('dictionaryResults');
  const status = document.getElementById('dictionaryStatus');
  const clear = document.getElementById('clearSearch');
  const pagination = document.getElementById('dictionaryPagination');
  const previous = document.getElementById('previousPage');
  const next = document.getElementById('nextPage');
  const indicator = document.getElementById('pageIndicator');
  const directionButtons = [...document.querySelectorAll('[data-direction]')];
  if (!input || !results || !status) return;
  let entries = [];
  let direction = 'tupyjo-pt';
  let page = 1;
  let filtered = [];
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function render() {
    const query = normalize(input.value);
    filtered = entries.filter(item => item.direction === direction && (!query || normalize(item.word+' '+item.definition+' '+item.part_of_speech).includes(query)));
    const totalPages = Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
    page = Math.min(page,totalPages);
    const start=(page-1)*PAGE_SIZE;
    const visible=filtered.slice(start,start+PAGE_SIZE);
    results.innerHTML = '';
    if (!visible.length) {
      results.innerHTML='<p class="empty">Nenhum verbete encontrado para esta pesquisa.</p>';
    } else {
      visible.forEach(item => {
        const article=document.createElement('article'); article.className='result-item';
        const detail=document.createElement('div');
        const word=document.createElement('strong'); word.textContent=item.word; detail.appendChild(word);
        if(item.part_of_speech){const kind=document.createElement('small');kind.className='entry-kind';kind.textContent=item.part_of_speech;detail.appendChild(kind);}
        const meaning=document.createElement('p');meaning.className='entry-definition';meaning.textContent=item.definition;detail.appendChild(meaning);
        const pageNote=document.createElement('small');pageNote.className='entry-source';pageNote.textContent='Fonte: página '+item.page+' da obra';detail.appendChild(pageNote);
        article.appendChild(detail);results.appendChild(article);
      });
    }
    status.textContent=query ? `${filtered.length.toLocaleString('pt-BR')} resultado(s) encontrado(s)` : `${filtered.length.toLocaleString('pt-BR')} verbetes nesta direção`;
    pagination.hidden=filtered.length<=PAGE_SIZE;
    indicator.textContent=`Página ${page} de ${totalPages}`;
    previous.disabled=page<=1; next.disabled=page>=totalPages;
  }
  function setDirection(value){direction=value;page=1;directionButtons.forEach(button=>{const active=button.dataset.direction===direction;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});input.placeholder=direction==='tupyjo-pt'?'Digite uma palavra em Tupyjó...':'Digite uma palavra em português...';render();}
  fetch(DATA_URL).then(response=>{if(!response.ok)throw new Error('HTTP '+response.status);return response.json();}).then(data=>{entries=Array.isArray(data.entries)?data.entries:[];if(!entries.length)throw new Error('O arquivo não contém verbetes.');setDirection(direction);}).catch(error=>{console.error('Erro ao carregar o dicionário:',error);status.textContent='Não foi possível carregar o dicionário. Verifique se assets/dictionary.json foi enviado ao GitHub.';results.innerHTML='<p class="empty">O arquivo completo do dicionário não foi encontrado.</p>';});
  input.addEventListener('input',()=>{page=1;render();});
  clear?.addEventListener('click',()=>{input.value='';page=1;render();input.focus();});
  previous?.addEventListener('click',()=>{if(page>1){page--;render();}});
  next?.addEventListener('click',()=>{if(page<Math.ceil(filtered.length/PAGE_SIZE)){page++;render();}});
  directionButtons.forEach(button=>button.addEventListener('click',()=>setDirection(button.dataset.direction)));
  const menuToggle=document.getElementById('menuToggle');const nav=document.getElementById('mainNav');
  menuToggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');});
})();
