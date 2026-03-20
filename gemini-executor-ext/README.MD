**# Visão Geral**

**O Gemini Executor Local é uma ferramenta de automação que transforma a interface web do Google Gemini em um agente de desenvolvimento autônomo (Agentic Workflow). Ele contorna a restrição de "sandbox" do navegador utilizando o protocolo oficial de Native Messaging do Chrome, permitindo que a IA leia e edite arquivos do sistema operacional local com custo zero de API.**



**# Arquitetura (Ponte de 3 Vias)**

1. **O Cérebro (Gemini Web): Gera comandos estruturados em JSON no chat.**
2. **O Intermediário (Extensão Chrome): \* content.js: Injeta o botão na tela, captura os comandos JSON e escreve o feedback da máquina de volta no chat.**

   1. **background.js: Abre e fecha o túnel seguro com o sistema operacional.**
3. **O Executor (Script Python Local): \* agent.py: Recebe o JSON em bytes via stdin, executa tarefas no PC (ler/escrever arquivos) e devolve o status em bytes via stdout.**



**# Fluxo de Dados Padrão**

1. **Usuário clica no botão "Aplicar" na tela do Gemini.**
2. **content.js envia um payload { acao: "...", caminho: "..." } para o background.js.**
3. **background.js chama a API chrome.runtime.connectNative().**
4. **O Chrome consulta o Regedit do Windows para achar o manifesto do host local.**
5. **O manifesto local aciona o runner.bat, que executa o agent.py.**
6. **O Python processa a ação e faz um print encodado de volta para o Chrome.**
7. **O ciclo se fecha com o content.js recebendo a resposta e interagindo com a interface do chat.**



**# Segurança**

* **A comunicação é estritamente restrita à extensão com ID específico.**
* **O sistema não roda um servidor em loop infinito; o Python só é "acordado" no momento do clique e é finalizado em seguida.**
* **Todo o controle de permissão de escrita de arquivos fica concentrado no agent.py, permitindo a implementação de travas de segurança (ex: impedir deleção de arquivos, forçar backups, exigir aprovação via terminal).**

