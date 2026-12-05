
require("dotenv").config();

const { loadApplicationSecrets } = require("./src/services/vaultService");

async function testVault() {
  try {
    const secrets = await loadApplicationSecrets();

    console.log("\nVault integration test:");

    console.log(
      "Supabase URL:",
      secrets.supabase.project_url ? "FOUND" : "MISSING"
    );

    console.log(
      "Supabase secret key:",
      secrets.supabase.secret_key ? "FOUND" : "MISSING"
    );

    console.log(
      "Paystack secret key:",
      secrets.paystack.secret_key ? "FOUND" : "MISSING"
    );

    console.log("\nTest completed.");
  } catch (error) {
    console.error("Vault test failed:", error.message);
    process.exitCode = 1;
  }
}

testVault();
