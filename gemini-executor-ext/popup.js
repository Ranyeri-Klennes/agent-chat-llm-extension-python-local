document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('dirInput');

  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { tipo: "BUSCAR_DIRETORIO" }, (resp) => {
      if (resp && resp.diretorio) input.value = resp.diretorio;
    });
  });

  document.getElementById('btnSalvar').addEventListener('click', () => {
    const dir = input.value.trim();
    if (!dir) return alert("Defina um diretório.");
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { tipo: "INICIAR_AGENTE", diretorio: dir }, () => {
        window.close();
      });
    });
  });
});