
const VAULT_ADDR = process.env.VAULT_ADDR;

let vaultToken = null;

async function loginToVault() {
  const response = await fetch(
    `${VAULT_ADDR}/v1/auth/approle/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        role_id: process.env.VAULT_ROLE_ID,
        secret_id: process.env.VAULT_SECRET_ID
      })
    }
  );

  if (!response.ok) {
    throw new Error("Vault AppRole authentication failed");
  }

  const data = await response.json();
  vaultToken = data.auth.client_token;

  console.log("Successfully authenticated with Vault.");
}

async function readSecret(path) {
  if (!vaultToken) {
    throw new Error("Vault authentication required");
  }

  const response = await fetch(
    `${VAULT_ADDR}/v1/secret/data/${path}`,
    {
      headers: {
        "X-Vault-Token": vaultToken
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to read Vault secret: ${path}`);
  }

  const result = await response.json();

  return result.data.data;
}

async function loadApplicationSecrets() {
  await loginToVault();

  const supabase = await readSecret("quickcart/supabase");
  const paystack = await readSecret("quickcart/paystack");

  console.log("Supabase credentials loaded from Vault.");
  console.log("Paystack credentials loaded from Vault.");

  return { supabase, paystack };
}

module.exports = { loadApplicationSecrets };
