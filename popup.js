document.getElementById('btnSalvar').addEventListener('click', () => {
  const diretorio = document.getElementById('dirInput').value.trim();
  if (!diretorio) return alert("Insira um diretório.");

  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { tipo: "INICIAR_AGENTE", diretorio: diretorio }, (response) => {
      window.close();
    });
  });
});