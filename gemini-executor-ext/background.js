const NATIVE_HOST_NAME = "com.gemini.local_agent";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.tipo === "ENVIAR_COMANDO") {
    chrome.runtime.sendNativeMessage(
      NATIVE_HOST_NAME,
      request.dados,
      (resposta) => {
        if (chrome.runtime.lastError) {
          sendResponse({ status: "erro", dados: chrome.runtime.lastError.message });
        } else {
          sendResponse(resposta);
        }
      }
    );
    return true;
  }
});