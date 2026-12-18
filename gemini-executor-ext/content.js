let diretorioDestaAba = "";
let agenteAtivo = false;
let processandoAgora = false;

const PROMPT_MESTRE = `Aja como "Gemini Executor Local", um Agente de Engenharia de Software.

FLUXO OBRIGATÓRIO:
1. TODAS AS MODIFICAÇÕES DE CADA ARQUIVO ESPECIFICO DEVE SER ENVIADOS DE UMA UNICA VEZ SEPARANDO EM BLOCOS DE CÓDIGO JSON PARA QUE ECONOMIZEMOS COTAS DOS MODELOS AQUI.
2. EXECUÇÃO SILENCIOSA: Após a aprovação, responda APENAS com blocos JSON. Proibido conversas ou explicações durante o work.
3. AUTOCORREÇÃO: Se o sistema retornar "erro", analise o erro e tente corrigir imediatamente no próximo JSON.
4. FINALIZAÇÃO: Ao concluir 100%, saia do modo JSON e apresente:
   - ✅ Implementações realizadas.
   - ❌ Erros corrigidos ou persistentes.
   - 🚀 Próximos passos.

REGRAS TÉCNICAS:
- Use caminhos relativos. Sistema: Windows.
- Saída: Apenas UM bloco JSON por vez.
- Comandos: {"acao": "ler_diretorio", "caminho_relativo": "."}, {"acao": "ler_arquivo", "caminho_relativo": "x"}, {"acao": "escrever_arquivo", "caminho_relativo": "x", "conteudo": "y"}, {"acao": "executar_terminal", "comando": "z"}.

Confirme agora: "Agent Ativado. Qual o projeto de hoje?"`;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.tipo === "INICIAR_AGENTE") {
        diretorioDestaAba = request.diretorio;
        agenteAtivo = true;
        enviarMensagemAoChat(PROMPT_MESTRE);
        sendResponse({ status: "ok" });
    }
    return true; 
});

function enviarMensagemAoChat(texto) {
    const caixa = document.querySelector('div[contenteditable="true"]');
    if (!caixa) return;
    caixa.focus();
    document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, texto);
    caixa.dispatchEvent(new Event('input', { bubbles: true }));

    setTimeout(() => {
        const btnEnv = document.querySelector('button[aria-label*="Enviar"], button[aria-label*="Send"], [bi-name="send-button"]');
        if (btnEnv && !btnEnv.disabled) btnEnv.click();
    }, 800);
}

setInterval(() => {
    if (!diretorioDestaAba || !agenteAtivo || processandoAgora) return;

    // Trava: Se eu estiver digitando ou o botão de stop estiver ativo, não faça nada
    const stopBtn = document.querySelector('button[aria-label*="Parar"], button[aria-label*="Stop"]');
    if (stopBtn) return;

    const blocos = document.querySelectorAll("pre");
    if (blocos.length === 0) return;

    const ultimoBloco = blocos[blocos.length - 1];
    if (ultimoBloco.getAttribute("data-processado") === "true") return;

    try {
        let texto = ultimoBloco.innerText.replace(/```json|```/g, "").trim();
        if (!texto.startsWith("{")) return;

        const comandoJson = JSON.parse(texto);
        
        // Bloqueia loops de resposta de sistema ou textos sem ação
        if (comandoJson.status || !comandoJson.acao) {
            ultimoBloco.setAttribute("data-processado", "true");
            return;
        }

        ultimoBloco.setAttribute("data-processado", "true");
        processandoAgora = true;
        comandoJson.diretorio_base = diretorioDestaAba;

        chrome.runtime.sendMessage({ tipo: "ENVIAR_COMANDO", dados: comandoJson }, (resposta) => {
            processandoAgora = false;
            if (resposta) enviarMensagemAoChat(JSON.stringify(resposta, null, 2));
        });
    } catch (e) {}
}, 2500);