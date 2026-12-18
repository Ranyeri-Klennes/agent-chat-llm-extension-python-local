document.addEventListener('DOMContentLoaded', () => {
    const inputRota = document.getElementById('diretorio');
    const btnIniciar = document.getElementById('iniciar');

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tabId = tabs[0].id;
        chrome.storage.local.get([`rota_tab_${tabId}`], (res) => {
            if (res[`rota_tab_${tabId}`]) {
                inputRota.value = res[`rota_tab_${tabId}`];
            }
        });
    });

    btnIniciar.addEventListener('click', () => {
        const rota = inputRota.value.trim();
        if (!rota) return alert('Digite a rota!');

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tabId = tabs[0].id;
            let storageData = {};
            storageData[`rota_tab_${tabId}`] = rota;

            chrome.storage.local.set(storageData, () => {
                chrome.tabs.sendMessage(tabId, {
                    tipo: 'INICIAR_AGENTE',
                    diretorio: rota
                }, () => {
                    if (chrome.runtime.lastError) {
                        alert('Erro: Recarregue a aba do Gemini (F5).');
                    } else {
                        window.close();
                    }
                });
            });
        });
    });
});