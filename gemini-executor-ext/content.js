const PROMPT_MESTRE = `Aja como "Gemini Executor Local". 
REGRAS: 
1. Para agir no PC, responda APENAS com bloco JSON. 
2. Use caminhos relativos. 
3. Ao finalizar, use comandos Git. 
4. LOOP INTELIGENTE: Quando o sistema devolver o resultado de um comando (ex: a lista crua de arquivos), responda imediatamente entregando o que eu pedi no início (ex: desenhe a árvore estruturada ou diga "Feito!"), usando texto normal.
AÇÕES: - Listar: {"acao": "ler_diretorio", "caminho_relativo": "."} - Ler: {"acao": "ler_arquivo", "caminho_relativo": "arquivo.ext"} - Escrever: {"acao": "escrever_arquivo", "caminho_relativo": "arquivo.ext", "conteudo": "..."} - Terminal: {"acao": "executar_terminal", "comando": "..."}. Confirme com: "Entendido."`;

const estiloBotaoBase = `
  padding: 12px 20px;
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: white;
  font-family: 'Segoe UI', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  gap: 8px;
`;

const container = document.createElement("div");
container.style.cssText = "position: fixed; bottom: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px;";

const btnIniciar = document.createElement("button");
btnIniciar.innerHTML = "<span>🚀</span> Iniciar Agent";
btnIniciar.style.cssText = estiloBotaoBase;

const btnExecutar = document.createElement("button");
btnExecutar.innerHTML = "<span>⚡</span> Executar Comando";
btnExecutar.style.cssText = estiloBotaoBase + "background: rgba(0, 255, 136, 0.1); border-color: rgba(0, 255, 136, 0.2); color: #00ff88;";

[btnIniciar, btnExecutar].forEach(btn => {
  btn.onmouseover = () => {
    btn.style.transform = "translateY(-3px)";
    btn.style.background = btn === btnExecutar ? "rgba(0, 255, 136, 0.2)" : "rgba(255, 255, 255, 0.15)";
  };
  btn.onmouseout = () => {
    btn.style.transform = "translateY(0)";
    btn.style.background = btn === btnExecutar ? "rgba(0, 255, 136, 0.1)" : "rgba(255, 255, 255, 0.07)";
  };
});

container.appendChild(btnIniciar);
container.appendChild(btnExecutar);
document.body.appendChild(container);

function enviarParaChat(texto) {
  const caixaDeTexto = document.querySelector('div[contenteditable="true"]');
  if (!caixaDeTexto) {
    console.error("Caixa de texto não encontrada.");
    return;
  }

  caixaDeTexto.focus();
  document.execCommand('selectAll', false, null);
  document.execCommand('insertText', false, texto);

  caixaDeTexto.dispatchEvent(new Event('input', { bubbles: true }));

  setTimeout(() => {
    const botaoEnviar = document.querySelector('button[aria-label*="Enviar"], button[aria-label*="Send"], [bi-name="send-button"]');
    if (botaoEnviar && !botaoEnviar.disabled) {
      botaoEnviar.click();
    }
  }, 500);
}

btnIniciar.addEventListener("click", () => {
  enviarParaChat(PROMPT_MESTRE);
});

btnExecutar.addEventListener("click", () => {
  const blocos = document.querySelectorAll("pre");
  if (blocos.length === 0) return alert("Nenhum bloco de código (JSON) encontrado na tela.");

  try {
    const ultimoCodigo = blocos[blocos.length - 1].innerText;
    const comandoJson = JSON.parse(ultimoCodigo);

    chrome.storage.local.get(['diretorio_base'], (result) => {
      if (!result.diretorio_base) return alert("Erro: Defina a pasta no ícone da extensão!");

      comandoJson.diretorio_base = result.diretorio_base;

      chrome.runtime.sendMessage({ tipo: "ENVIAR_COMANDO", dados: comandoJson }, (resposta) => {
        enviarParaChat(JSON.stringify(resposta, null, 2));
      });
    });
  } catch (e) {
    console.error("Erro no JSON:", e);
    alert("O último bloco de código não é um JSON válido. Verifique se a IA gerou apenas o JSON sem textos extras dentro do bloco.");
  }
});