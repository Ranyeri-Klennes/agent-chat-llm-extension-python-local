import sys
import json
import struct
import os
import subprocess

# --- Funções do Chrome Native Messaging ---
def ler_mensagem():
    # Lê os primeiros 4 bytes (tamanho da mensagem)
    raw_length = sys.stdin.buffer.read(4)
    if len(raw_length) == 0:
        sys.exit(0)
    msg_length = struct.unpack('@I', raw_length)[0]
    # Lê a mensagem em si
    mensagem = sys.stdin.buffer.read(msg_length).decode('utf-8')
    return json.loads(mensagem)

def enviar_mensagem(mensagem_dict):
    encoded_message = json.dumps(mensagem_dict).encode('utf-8')
    # Envia o tamanho da mensagem (4 bytes) seguido da mensagem
    sys.stdout.buffer.write(struct.pack('@I', len(encoded_message)))
    sys.stdout.buffer.write(encoded_message)
    sys.stdout.buffer.flush()

# --- Sistema de Segurança (Sandbox) ---
def caminho_seguro(diretorio_base, caminho_relativo):
    """Garante que o caminho final não escape da pasta raiz."""
    base_absoluto = os.path.abspath(diretorio_base)
    caminho_final = os.path.abspath(os.path.join(base_absoluto, caminho_relativo))
    
    # Se o caminho final não começar com o caminho base, é tentativa de fuga (ex: ../../)
    if not caminho_final.startswith(base_absoluto):
        raise ValueError("Acesso negado: Tentativa de sair do diretório base.")
    
    return caminho_final

# --- Execução das Ações ---
def processar_acao(dados):
    diretorio_base = dados.get("diretorio_base")
    acao = dados.get("acao")
    
    if not diretorio_base or not os.path.isdir(diretorio_base):
        return {"status": "erro", "dados": "diretorio_base inválido ou não encontrado."}

    try:
        if acao == "ler_diretorio":
            caminho_relativo = dados.get("caminho_relativo", ".")
            caminho_alvo = caminho_seguro(diretorio_base, caminho_relativo)
            arquivos = os.listdir(caminho_alvo)
            return {"status": "sucesso", "dados": arquivos}

        elif acao == "ler_arquivo":
            caminho_relativo = dados.get("caminho_relativo")
            caminho_alvo = caminho_seguro(diretorio_base, caminho_relativo)
            with open(caminho_alvo, 'r', encoding='utf-8') as f:
                conteudo = f.read()
            return {"status": "sucesso", "dados": conteudo}

        elif acao == "escrever_arquivo":
            caminho_relativo = dados.get("caminho_relativo")
            conteudo = dados.get("conteudo", "")
            caminho_alvo = caminho_seguro(diretorio_base, caminho_relativo)
            
            # Cria as pastas pai caso não existam
            os.makedirs(os.path.dirname(caminho_alvo), exist_ok=True)
            
            with open(caminho_alvo, 'w', encoding='utf-8') as f:
                f.write(conteudo)
            return {"status": "sucesso", "dados": f"Arquivo {caminho_relativo} salvo com sucesso."}

        elif acao == "executar_terminal":
            comando = dados.get("comando")
            # Executa o comando tendo o diretorio_base como raiz (cwd)
            resultado = subprocess.run(
                comando, 
                cwd=diretorio_base, 
                shell=True, 
                capture_output=True, 
                text=True
            )
            
            saida = resultado.stdout if resultado.returncode == 0 else resultado.stderr
            status = "sucesso" if resultado.returncode == 0 else "erro"
            return {"status": status, "dados": saida}

        else:
            return {"status": "erro", "dados": "Ação desconhecida."}

    except Exception as e:
        return {"status": "erro", "dados": str(e)}

# --- Loop Principal ---
def main():
    while True:
        try:
            dados_recebidos = ler_mensagem()
            resposta = processar_acao(dados_recebidos)
            enviar_mensagem(resposta)
        except Exception as e:
            enviar_mensagem({"status": "erro", "dados": f"Erro fatal no script: {str(e)}"})
            break

if __name__ == '__main__':
    main()