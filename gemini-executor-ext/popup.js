document.addEventListener('DOMContentLoaded', () => {
  const dirInput = document.getElementById('dirInput');
  const btnSalvar = document.getElementById('btnSalvar');
  const status = document.getElementById('status');

  // Carrega o diretório salvo anteriormente
  chrome.storage.local.get(['diretorio_base'], (result) => {
    if (result.diretorio_base) {
      dirInput.value = result.diretorio_base;
    }
  });

  // Salva o novo diretório
  btnSalvar.addEventListener('click', () => {
    const diretorio = dirInput.value.trim();
    chrome.storage.local.set({ diretorio_base: diretorio }, () => {
      status.style.display = 'block';
      setTimeout(() => status.style.display = 'none', 2000);
    });
  });
});