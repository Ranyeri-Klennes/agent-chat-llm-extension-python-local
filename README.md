# Gemini Executor Local - Agente Autônomo

Extensão para Google Gemini que transforma o chat em um terminal autônomo capaz de gerenciar arquivos e executar comandos localmente no Windows.

## 🚀 Funcionalidades
- **Loop Autônomo:** O chat detecta comandos JSON e os executa automaticamente, devolvendo o resultado para a conversa.
- **Isolamento por Aba:** Cada aba do Gemini pode controlar um diretório diferente simultaneamente (ideal para múltiplos agentes).
- **Auto-Init:** Ao definir a pasta no popup, o agente inicia o protocolo mestre automaticamente, limpando a conversa.
- **Interface Limpa:** Sem botões intrusivos na página; o controle é feito 100% via modal da extensão.

## 🛠️ Instalação
1. Clone o repositório.
2. No Chrome, acesse `chrome://extensions`.
3. Ative o "Modo do desenvolvedor".
4. Clique em "Carregar sem compactação" e selecione a pasta `gemini-executor-ext`.

## 📋 Como Usar
1. Abra o chat do Gemini.
2. Clique no ícone da extensão no topo do navegador.
3. Insira o caminho da pasta do seu projeto (Ex: `C:\Users\User\source\repos\Projeto`).
4. Clique em **Definir e Iniciar Chat**.
5. Dê ordens em linguagem natural e veja o agente trabalhar sozinho.