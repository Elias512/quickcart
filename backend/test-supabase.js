
require("dotenv").config();

const { loadApplicationSecrets } = require("./src/services/vaultService");
const { setConfig } = require("./src/config");
const { createSupabaseAdminClient } = require("./src/services/supabaseService");

async function testSupabase() {
  try {
    // Load credentials from Vault
    const secrets = await loadApplicationSecrets();
    setConfig(secrets);

    // Create the backend Supabase client
    const supabase = createSupabaseAdminClient();

    // Query the actual categories table
    const { data, error } = await supabase
      .from("categories")
      .select("id, name")
      .limit(5);

    if (error) {
      throw error;
    }

    console.log("\nSupabase database connection successful!");
    console.log("Categories retrieved:", data.length);
    console.log("Database query completed successfully.");

  } catch (error) {
    console.error("Supabase test failed:", error.message);
    process.exitCode = 1;
  }
}

testSupabase();
