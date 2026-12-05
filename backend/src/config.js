
let config = null;

function setConfig(secrets) {
  config = {
    supabase: {
      url: secrets.supabase.project_url,
      publishableKey: secrets.supabase.publishable_key,
      secretKey: secrets.supabase.secret_key
    },
    paystack: {
      secretKey: secrets.paystack.secret_key
    }
  };
}

function getConfig() {
  if (!config) {
    throw new Error("Application configuration has not been loaded");
  }

  return config;
}

module.exports = { setConfig, getConfig };
