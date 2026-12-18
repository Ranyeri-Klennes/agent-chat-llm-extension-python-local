chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.tipo === "ENVIAR_COMANDO") {
        fetch("http://localhost:3000/executar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(request.dados)
        })
        .then(r => r.json())
        .then(dados => sendResponse(dados))
        .catch(err => sendResponse({ status: "erro", dados: err.message }));
        return true;
    }
});

chrome.tabs.onRemoved.addListener((tabId) => {
    chrome.storage.local.remove([`rota_tab_${tabId}`]);
});