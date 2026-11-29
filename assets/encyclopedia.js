(() => {
 const input=document.getElementById('encySearch');
 const buttons=[...document.querySelectorAll('.ency-filters button')];
 const entries=[...document.querySelectorAll('.ency-entry')];
 const count=document.getElementById('resultCount');
 const empty=document.getElementById('noResults');
 let filter='todos';
 function update(){const q=input.value.trim().toLocaleLowerCase('pt-BR');let visible=0;entries.forEach(el=>{const matchFilter=filter==='todos'||el.dataset.category===filter;const matchText=el.textContent.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q.normalize('NFD').replace(/[\u0300-\u036f]/g,''));const show=matchFilter&&matchText;el.hidden=!show;if(show)visible++;});count.textContent=`${visible} registro${visible===1?'':'s'} encontrado${visible===1?'':'s'}`;empty.hidden=visible!==0;}
 input.addEventListener('input',update);buttons.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;buttons.forEach(x=>x.classList.toggle('selected',x===b));update();}));update();
})();
