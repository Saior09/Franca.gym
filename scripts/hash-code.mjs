import bcrypt from "bcryptjs";

const code = process.argv[2];
if (!code) {
  console.error("Uso: node scripts/hash-code.mjs SEU_CODIGO");
  process.exit(1);
}

const hash = await bcrypt.hash(code, 10);

// Next.js expande "$" ao ler arquivos .env* (dotenv-expand), então nesse
// arquivo o valor precisa escapar cada $ como \$. O painel do Vercel NÃO
// faz esse parsing - lá o valor deve ser colado cru, sem escapar.
const escaped = hash.replaceAll("$", "\\$");

console.log("No .env.local (escapado):\n");
console.log(`ACCESS_CODE_HASH=${escaped}`);
console.log("\nNo painel do Vercel (sem escapar):\n");
console.log(hash);
