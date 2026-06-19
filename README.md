# 🎙️ VoxMeet

> Extensão Chrome que transcreve reuniões do Google Meet com **Whisper AI 100% local** — gratuito, sem API, sem nuvem.

---

## ✨ O que o VoxMeet faz

- Detecta automaticamente quando você entra no Google Meet
- Captura o áudio de **todos os participantes** + **seu microfone**
- Transcreve localmente com Whisper AI (roda 100% no seu navegador, sem enviar dados para nenhum servidor)
- Exibe um painel flutuante com o texto em tempo real
- Permite baixar a transcrição completa em `.txt`
- O modelo de IA (~75 MB) é baixado uma única vez e fica em cache

---

## 📋 Pré-requisitos

Antes de começar, você precisa ter instalado:

### 1. Node.js

1. Acesse **https://nodejs.org**
2. Baixe a versão **LTS** (botão verde, recomendado)
3. Execute o instalador e clique em **Next** em todas as telas
4. Após instalar, abra o **Prompt de Comando** (Windows) ou **Terminal** (Mac/Linux) e verifique:
   ```
   node --version
   ```
   Deve aparecer algo como `v20.x.x`. Se aparecer, está pronto.

### 2. Git

1. Acesse **https://git-scm.com/downloads**
2. Baixe e instale para o seu sistema operacional
3. Verifique no terminal:
   ```
   git --version
   ```
   Deve aparecer `git version 2.x.x`.

### 3. Google Chrome

Qualquer versão recente serve.

---

## 🚀 Passo a Passo: Instalação Completa

### ETAPA 1 — Baixar o projeto do GitHub

Abra o **Prompt de Comando** (Windows) ou **Terminal** (Mac/Linux) e execute:

```bash
git clone https://github.com/caiosoaresmartins/voxmeet.git
```

Isso criará uma pasta chamada `voxmeet` no diretório atual.

Agora entre na pasta:

```bash
cd voxmeet
```

> 💡 **Dica Windows:** Para abrir o Prompt de Comando em uma pasta específica, navegue até ela no Explorador de Arquivos, clique na barra de endereço, digite `cmd` e pressione Enter.

---

### ETAPA 2 — Rodar o Setup

Ainda no terminal, dentro da pasta `voxmeet`, execute:

```bash
node setup.js
```

O que vai acontecer:
- O Node.js vai baixar a biblioteca `@xenova/transformers` (~alguns MB)
- Vai criar a pasta `lib/` com o arquivo `transformers.min.js`
- Vai criar a pasta `wasm/` com os arquivos necessários para o Whisper rodar no navegador

Você verá mensagens como:
```
🔧 VoxMeet — Setup

📦 Instalando @xenova/transformers...
✅ Instalado!

✅ lib/transformers.min.js copiado
✅ wasm/ort-wasm.wasm copiado
✅ wasm/ort-wasm-simd.wasm copiado
...
╔══════════════════════════════════════════╗
║  VoxMeet — Setup concluído!              ║
╚══════════════════════════════════════════╝
```

> ⚠️ **Se aparecer erro de permissão no Windows:** Feche o Prompt de Comando, clique com o botão direito nele e escolha **Executar como administrador**. Depois navegue até a pasta novamente e rode `node setup.js`.

---

### ETAPA 3 — Carregar a Extensão no Chrome

1. Abra o **Google Chrome**

2. Na barra de endereço, digite:
   ```
   chrome://extensions
   ```
   e pressione **Enter**

3. No canto **superior direito** da página, ative o toggle **"Modo do desenvolvedor"**
   - O toggle ficará azul quando ativado
   - Aparecerão 3 novos botões na parte superior

4. Clique em **"Carregar sem compactação"**

5. Na janela que abrir, navegue até a pasta `voxmeet` que você criou no ETAPA 1
   - No Windows: geralmente em `C:\Users\SeuNome\voxmeet`
   - No Mac: geralmente em `/Users/SeuNome/voxmeet`

6. Clique em **"Selecionar pasta"** (Windows) ou **"Abrir"** (Mac)

7. A extensão **VoxMeet 🎙️** aparecerá na lista de extensões com status **Ativado**

> 💡 **Para fixar o ícone na barra do Chrome:** Clique no ícone de puzzle 🧩 no canto superior direito do Chrome → clique no alfinete 📌 ao lado de "VoxMeet"

---

### ETAPA 4 — Verificar se está funcionando

1. Ainda em `chrome://extensions`, localize o card do **VoxMeet**
2. Confirme que o toggle está **azul (ativado)**
3. Clique em **"Detalhes"** e verifique se não há erros listados

---

## 🎯 Como Usar no Dia a Dia

### Passo 1 — Entre em uma reunião

1. Acesse **https://meet.google.com**
2. Crie ou entre em uma reunião normalmente
3. Aguarde a tela da reunião carregar completamente

### Passo 2 — Painel VoxMeet aparece automaticamente

- Um painel escuro com o título **🎙️ VoxMeet** aparecerá no **canto inferior direito** da tela
- O badge mostrará **"pronto"**

> ⚠️ Se o painel não aparecer, recarregue a página da reunião com **F5**.

### Passo 3 — Iniciar a transcrição

1. Clique no botão **▶ Iniciar**
2. O Chrome pode pedir permissão para usar o microfone — clique em **Permitir**
3. O badge mudará para **"⬇ baixando modelo…"** com uma porcentagem

> ⏳ **Na primeira vez:** O modelo Whisper (~75 MB) será baixado do HuggingFace. Isso leva de 1 a 5 minutos dependendo da sua internet. Nas próximas vezes, será instantâneo (fica em cache).

### Passo 4 — Aguarde o início da transcrição

- Após o download, o badge muda para **"⏺ gravando"** (vermelho pulsando)
- A cada **15 segundos** de fala, um bloco de texto aparece no painel
- Cada linha tem o horário: `[14:32:05] texto transcrito aqui`

### Passo 5 — Parar e salvar

1. Clique em **⏹ Parar** quando quiser encerrar
2. Clique em **⬇ Baixar .txt** para salvar o arquivo
3. O arquivo será salvo como `voxmeet_2026-06-19_14h30.txt` na sua pasta de Downloads

---

## 🔍 Acompanhar pelo Popup

Você também pode ver a transcrição clicando no **ícone 🎙️** na barra do Chrome (ao lado da barra de endereço). O popup mostra:
- Status atual (gravando / parado)
- Transcrição completa rolável
- Botão para limpar ou baixar

---

## 🔧 Trocar o Modelo (Opcional)

Por padrão o VoxMeet usa `whisper-tiny` (75 MB, rápido). Para mais qualidade, edite o arquivo `offscreen.js`:

Localize a linha:
```js
"Xenova/whisper-tiny",
```

E substitua por um dos modelos abaixo:

| Modelo | Tamanho | Qualidade | Velocidade | Recomendado para |
|--------|---------|-----------|------------|------------------|
| `Xenova/whisper-tiny` | 75 MB | boa | rápida ⚡ | PCs básicos, reuniões longas |
| `Xenova/whisper-base` | 145 MB | melhor | média | uso geral |
| `Xenova/whisper-small` | 466 MB | ótima | lenta | PCs potentes, máxima precisão |

Após alterar, volte em `chrome://extensions` e clique em **🔄** (recarregar) no card do VoxMeet.

---

## 🌐 Trocar o Idioma (Opcional)

O padrão é **português**. Para outro idioma, edite `offscreen.js`:

```js
const result = await transcriber(pcmData, {
  language: "pt",  // ← altere aqui: "en", "es", "fr", etc.
  task: "transcribe",
});
```

---

## 🚨 Solução de Problemas

| Sintoma | Causa provável | Solução |
|---------|---------------|----------|
| Painel não aparece no Meet | Extensão não carregada | Verifique em `chrome://extensions` se está ativada |
| Erro no `node setup.js` | Node.js não instalado | Baixe em nodejs.org e tente de novo |
| `wasm files not found` | Setup incompleto | Rode `node setup.js` novamente |
| Modelo não baixa (trava em 0%) | Firewall bloqueando | Libere `huggingface.co` na rede |
| Transcrição em inglês | Idioma errado | Altere `language: "pt"` no `offscreen.js` |
| Chrome trava durante transcrição | PC lento + modelo grande | Use `Xenova/whisper-tiny` |
| Sem áudio dos participantes | Permissão negada | Clique em Permitir quando Chrome pedir |

---

## 📁 Estrutura do Projeto

```
voxmeet/
├── manifest.json       # Configuração da extensão
├── background.js       # Coordena gravação e mensagens
├── content.js          # Painel flutuante no Meet
├── content.css         # Estilo do painel
├── offscreen.html      # Página invisível do Whisper
├── offscreen.js        # Captura de áudio + Whisper AI
├── popup.html          # Interface do ícone
├── popup.css           # Estilo do popup
├── popup.js            # Lógica do popup
├── setup.js            # Script de instalação
├── package.json        # Dependências Node
├── .gitignore          # Exclui lib/ e wasm/ do git
├── lib/                # ← criada pelo setup.js
│   └── transformers.min.js
└── wasm/               # ← criada pelo setup.js
    └── *.wasm
```

---

## 📄 Licença

MIT — use, modifique e distribua livremente.
