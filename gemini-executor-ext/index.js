const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

// Função para validar sintaxe básica antes de salvar
const validarSintaxe = (nomeArquivo, conteudo) => {
    if (nomeArquivo.endsWith('.json')) {
        try { JSON.parse(conteudo); return true; } catch (e) { return "JSON Inválido: " + e.message; }
    }
    return true;
};

app.post('/executar', (req, res) => {
    const { acao, caminho_relativo, conteudo, comando, diretorio_base } = req.body;
    if (!diretorio_base) return res.json({ status: "erro", dados: "Diretório base não definido." });

    const caminhoAbsoluto = path.resolve(diretorio_base, caminho_relativo || '');

    if (acao === 'ler_diretorio') {
        fs.readdir(caminhoAbsoluto, (err, arquivos) => {
            if (err) return res.json({ status: "erro", dados: `Erro ao ler pasta: ${err.message}` });
            res.json({ status: "sucesso", dados: arquivos });
        });
    } 
    else if (acao === 'ler_arquivo') {
        fs.readFile(caminhoAbsoluto, 'utf8', (err, data) => {
            if (err) return res.json({ status: "erro", dados: `Erro ao ler arquivo: ${err.message}` });
            res.json({ status: "sucesso", dados: data });
        });
    } 
    else if (acao === 'escrever_arquivo') {
        const validacao = validarSintaxe(caminho_relativo, conteudo);
        if (validacao !== true) return res.json({ status: "erro", dados: validacao });

        fs.writeFile(caminhoAbsoluto, conteudo, 'utf8', (err) => {
            if (err) return res.json({ status: "erro", dados: `Erro ao salvar: ${err.message}` });
            res.json({ status: "sucesso", dados: "Arquivo salvo com sucesso!" });
        });
    } 
    else if (acao === 'executar_terminal') {
        exec(comando, { cwd: diretorio_base }, (err, stdout, stderr) => {
            if (err) return res.json({ status: "erro", dados: stderr || stdout || err.message });
            res.json({ status: "sucesso", dados: stdout || "Comando executado sem saída de texto." });
        });
    }
});

const PORTA = 3000;
app.listen(PORTA, () => {
    console.clear();
    console.log(`\x1b[32m%s\x1b[0m`, `🚀 AGENTE ONLINE`);
    console.log(`\x1b[36m%s\x1b[0m`, `Ouvindo em: http://localhost:${PORTA}`);
    console.log(`Pressione Ctrl+C para desligar.`);
});