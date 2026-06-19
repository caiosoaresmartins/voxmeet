// setup.js
// Execute com: node setup.js

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

console.log("\n🔧 VoxMeet — Setup\n");

console.log("📦 Instalando @xenova/transformers...");
execSync("npm install @xenova/transformers", { stdio: "inherit" });
console.log("✅ Instalado!\n");

const LIB_DIR  = path.join(__dirname, "lib");
const WASM_DIR = path.join(__dirname, "wasm");
fs.mkdirSync(LIB_DIR, { recursive: true });
fs.mkdirSync(WASM_DIR, { recursive: true });

const transformersSrc = path.join(
  __dirname, "node_modules", "@xenova", "transformers", "dist", "transformers.min.js"
);
if (!fs.existsSync(transformersSrc)) {
  console.error("❌ Não encontrei transformers.min.js. Verifique se o npm install rodou corretamente.");
  process.exit(1);
}
fs.copyFileSync(transformersSrc, path.join(LIB_DIR, "transformers.min.js"));
console.log("✅ lib/transformers.min.js copiado");

const possibleWasmDirs = [
  path.join(__dirname, "node_modules", "onnxruntime-web", "dist"),
  path.join(__dirname, "node_modules", "@xenova", "transformers", "dist"),
];

let wasmCopied = 0;
for (const wasmSrc of possibleWasmDirs) {
  if (!fs.existsSync(wasmSrc)) continue;
  const files = fs.readdirSync(wasmSrc).filter((f) => f.endsWith(".wasm"));
  for (const file of files) {
    fs.copyFileSync(path.join(wasmSrc, file), path.join(WASM_DIR, file));
    console.log(`✅ wasm/${file} copiado`);
    wasmCopied++;
  }
}

if (wasmCopied === 0) {
  console.warn("⚠️  Nenhum arquivo .wasm encontrado. O Whisper pode não funcionar.");
}

console.log(`
╔══════════════════════════════════════════════════╗
║  VoxMeet — Setup concluído! Próximos passos:     ║
║                                                  ║
║  1. Abra o Chrome → chrome://extensions          ║
║  2. Ative "Modo do desenvolvedor" (canto sup. dir)║
║  3. Clique em "Carregar sem compactação"          ║
║  4. Selecione esta pasta                         ║
║  5. Abra meet.google.com e entre numa reunião    ║
╚══════════════════════════════════════════════════╝
`);
