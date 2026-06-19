# 🎙️ VoxMeet

> Extensão Chrome que transcreve reuniões do Google Meet com **Whisper AI 100% local** — gratuito, sem API, sem nuvem.

## ✨ Funcionalidades

- Detecta automaticamente quando você entra no Google Meet
- Captura o áudio de todos os participantes + seu microfone
- Transcreve localmente com Whisper AI (roda no seu navegador)
- Painel flutuante com status em tempo real
- Download da transcrição em `.txt`
- Modelo baixado uma única vez (~75 MB) e armazenado em cache

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org) (só para o setup inicial)
- Google Chrome

## 🚀 Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/caiosoaresmartins/voxmeet.git
cd voxmeet

# 2. Rode o setup (instala dependências e copia o Whisper)
node setup.js
```

Depois:

1. Abra `chrome://extensions` no Chrome
2. Ative **Modo do desenvolvedor** (canto superior direito)
3. Clique em **Carregar sem compactação**
4. Selecione a pasta `voxmeet`

## 🎯 Como usar

1. Abra [meet.google.com](https://meet.google.com) e entre numa reunião
2. Um painel aparecerá no canto inferior direito
3. Clique em **▶ Iniciar**
4. Na primeira vez: aguarde o download do modelo (~75 MB)
5. A transcrição aparece em blocos de 15 segundos
6. Clique em **⬇ Baixar .txt** para salvar

## 🔧 Trocar o modelo

Em `offscreen.js`, altere a linha do `pipeline()`:

| Modelo | Tamanho | Qualidade | Velocidade |
|--------|---------|-----------|------------|
| `Xenova/whisper-tiny` | 75 MB | boa | rápida |
| `Xenova/whisper-base` | 145 MB | melhor | média |
| `Xenova/whisper-small` | 466 MB | ótima | lenta |

## ⚠️ Observações

- O idioma padrão é **português (pt)**; altere em `offscreen.js` → `language: "pt"`
- As pastas `lib/` e `wasm/` não entram no git (rode `node setup.js` após clonar)
- Em PCs mais lentos, considere usar `Xenova/whisper-tiny.en`

## 📄 Licença

MIT
