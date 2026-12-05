const { createClient } = require("@supabase/supabase-js");
const { getConfig } = require("../config");

function createSupabasePublicClient() {
  const config = getConfig();

  return createClient(
    config.supabase.url,
    config.supabase.publishableKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      }
    }
  );
}

function createSupabaseAdminClient() {
  const config = getConfig();

  return createClient(
    config.supabase.url,
    config.supabase.secretKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      }
    }
  );
}

module.exports = {
  createSupabasePublicClient,
  createSupabaseAdminClient
};
