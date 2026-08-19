import bcrypt from "bcryptjs";

const code = process.argv[2];
if (!code) {
  console.error("Uso: node scripts/hash-code.mjs SEU_CODIGO");
  process.exit(1);
}

const hash = await bcrypt.hash(code, 10);

// Next.js expande "$" em arquivos .env como referência a outra variável,
// então o valor colado em ACCESS_CODE_HASH precisa escapar cada $ como \$.
const escaped = hash.replaceAll("$", "\\$");

console.log("Cole isso no seu .env.local:\n");
console.log(`ACCESS_CODE_HASH=${escaped}`);
