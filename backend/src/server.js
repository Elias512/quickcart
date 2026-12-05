require("dotenv").config();

const app = require("./app");
const { loadApplicationSecrets } = require("./services/vaultService");
const { setConfig } = require("./config");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Authenticate with Vault and retrieve secrets
    const secrets = await loadApplicationSecrets();

    // Make the secrets available through our config module
    setConfig(secrets);

    // Start the API only after configuration is ready
    app.listen(PORT, () => {
      console.log(`QuickCart API running on port ${PORT}`);
    });

  } catch (error) {
    console.error("QuickCart startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
