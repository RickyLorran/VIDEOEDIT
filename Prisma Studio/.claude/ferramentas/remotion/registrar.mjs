// Registra todas as composições: cada pasta src/<projeto>/ com um composicoes.ts entra no Root sozinha.
// Mac e Windows: node registrar.mjs   (o "npm run render" já roda isto antes)
import fs from "node:fs";
import path from "node:path";
const src = path.resolve("src");
const projs = fs.readdirSync(src, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(src, d.name, "composicoes.ts"))).map((d) => d.name).sort();
const id = (n) => "P_" + n.replace(/[^A-Za-z0-9]/g, "_");
fs.writeFileSync(path.join(src, "projetos.ts"),
  "// gerado por registrar.mjs: não edite à mão\n" +
  projs.map((n) => `import {COMPOSICOES as ${id(n)}} from './${n}/composicoes';`).join("\n") +
  `\nexport const TODAS = [${projs.map(id).map((x) => "..." + x).join(", ")}];\n`);
console.log("composições registradas de:", projs.join(", ") || "(nenhum projeto)");
