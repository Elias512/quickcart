
const { getConfig } = require("../config");

async function initializePayment({ email, amount, reference }) {
  const { secretKey } = getConfig().paystack;

  const amountInPesewas = Math.round(Number(amount) * 100);

  if (
    !Number.isSafeInteger(amountInPesewas) ||
    amountInPesewas < 1
  ) {
    throw new Error("Invalid payment amount.");
  }

  const frontendUrl = process.env.FRONTEND_URL;

  if (!frontendUrl) {
    throw new Error("FRONTEND_URL is not configured.");
  }

  const response = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: amountInPesewas,
        currency: "GHS",
        reference,
        callback_url: `${frontendUrl}/payment/callback`,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw new Error(
      result.message || "Paystack initialization failed."
    );
  }

  return {
    authorizationUrl: result.data.authorization_url,
    reference: result.data.reference,
  };
}

async function verifyPayment(reference) {
  const { secretKey } = getConfig().paystack;

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw new Error(
      result.message || "Payment verification failed."
    );
  }

  return result.data;
}

module.exports = {
  initializePayment,
  verifyPayment,
};
