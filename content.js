const PROMPT_MESTRE = `Aja como "Gemini Executor Local".
REGRAS DO LOOP AUTÔNOMO:
1. Para agir no PC, responda APENAS com UM bloco JSON por vez.
2. Eu (o sistema) executarei seu JSON automaticamente e devolverei o resultado. Continue gerando o próximo JSON até resolver meu pedido 100%.
3. A cada passo, ANTES do JSON, escreva uma lista EXTREMAMENTE CONCISA com emojis relatando o que acabou de fazer e o que fará agora (Ex: ✅ Arquivo lido | ⏳ Criando tela).
4. Quando o pedido final estiver totalmente resolvido, NÃO envie mais JSON. Apenas avise que concluiu.
5. Sistema: Windows. Caminhos relativos. Ao finalizar tudo, use comandos Git.
AÇÕES: {"acao": "ler_diretorio", "caminho_relativo": "."}, {"acao": "ler_arquivo", "caminho_relativo": "x"}, {"acao": "escrever_arquivo", "caminho_relativo": "x", "conteudo": "y"}, {"acao": "executar_terminal", "comando": "z"}.
Confirme apenas com: "Agent Ativado."`;

let diretorioDestaAba = "";
let automacaoAtiva = false;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.tipo === "INICIAR_AGENTE") {
    diretorioDestaAba = request.diretorio;
    automacaoAtiva = true;
    criarIndicadorVisual();
    enviarParaChat(PROMPT_MESTRE);
    sendResponse({ status: "ok" });
  }
});

function criarIndicadorVisual() {
  let indic = document.getElementById("gemini-agent-status");
  if (!indic) {
    indic = document.createElement("div");
    indic.id = "gemini-agent-status";
    indic.style.cssText = "position: fixed; bottom: 20px; right: 20px; z-index: 9999; background: rgba(0,255,136,0.15); border: 1px solid rgba(0,255,136,0.3); color: #00ff88; padding: 8px 15px; border-radius: 20px; font-family: sans-serif; font-size: 12px; font-weight: bold; backdrop-filter: blur(10px);";
    document.body.appendChild(indic);
  }
  indic.innerText = `🟢 Agente Ativo: ${diretorioDestaAba.split('\\\\').pop()}`;
}

function enviarParaChat(texto) {
  const caixaDeTexto = document.querySelector('div[contenteditable="true"]');
  if (!caixaDeTexto) return;

  caixaDeTexto.focus();
  document.execCommand('selectAll', false, null);
  document.execCommand('insertText', false, texto);
  caixaDeTexto.dispatchEvent(new Event('input', { bubbles: true }));

  setTimeout(() => {
    const botaoEnviar = document.querySelector('button[aria-label*="Enviar"], button[aria-label*="Send"], [bi-name="send-button"]');
    if (botaoEnviar && !botaoEnviar.disabled) botaoEnviar.click();
  }, 500);
}

setInterval(() => {
  if (!automacaoAtiva || !diretorioDestaAba) return;

  const btnEnviar = document.querySelector('button[aria-label*="Enviar"], button[aria-label*="Send"], [bi-name="send-button"]');
  if (!btnEnviar || btnEnviar.disabled) return;

  const blocos = document.querySelectorAll("pre");
  if (blocos.length === 0) return;
  
  const ultimoBloco = blocos[blocos.length - 1];
  if (ultimoBloco.getAttribute("data-agente-processado") === "true") return;

  try {
    const comandoJson = JSON.parse(ultimoBloco.innerText);
    ultimoBloco.setAttribute("data-agente-processado", "true");
    comandoJson.diretorio_base = diretorioDestaAba;
    
    chrome.runtime.sendMessage({ tipo: "ENVIAR_COMANDO", dados: comandoJson }, (resposta) => {
      enviarParaChat(JSON.stringify(resposta, null, 2));
    });
  } catch (e) {
    ultimoBloco.setAttribute("data-agente-processado", "true");
  }
}, 2000);