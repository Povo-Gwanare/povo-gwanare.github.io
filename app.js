let entries = [];
const input = document.getElementById("searchInput");
const results = document.getElementById("dictionaryResults");
const clear = document.getElementById("clearSearch");
const nav = document.getElementById("mainNav");
const menuToggle = document.getElementById("menuToggle");

fetch("assets/dictionary.json")
  .then(response => response.json())
  .then(data => { entries = data; render(""); })
  .catch(() => { results.innerHTML = '<p class="empty">Não foi possível carregar a amostra do dicionário.</p>'; });

function render(query) {
  const q = query.trim().toLocaleLowerCase("pt-BR");
  const found = entries.filter(item =>
    (item.tupyjo + " " + item.portugues).toLocaleLowerCase("pt-BR").includes(q)
  );
  if (!found.length) {
    results.innerHTML = '<p class="empty">Nenhuma ocorrência nesta amostra. A base ainda está sendo organizada.</p>';
    return;
  }
  results.innerHTML = found.map(item =>
    `<div class="result-item"><strong>${escapeHtml(item.tupyjo)}</strong><span>${escapeHtml(item.portugues)} · ${escapeHtml(item.direcao)}</span></div>`
  ).join("");
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
input.addEventListener("input", e => render(e.target.value));
clear.addEventListener("click", () => { input.value = ""; render(""); input.focus(); });
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));
