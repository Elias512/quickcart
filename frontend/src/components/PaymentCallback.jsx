
import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  CheckCircle2,
  Package,
  MapPin,
  CreditCard,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function PaymentCallback() {
  const verificationStarted = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("trxref");

    if (!reference || verificationStarted.current) return;

    verificationStarted.current = true;

    async function verifyReturnedPayment() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          throw new Error(
            "Your login session could not be found. Please sign in again."
          );
        }

        const response = await fetch(`${API_URL}/checkout/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ reference }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Payment verification failed."
          );
        }

        localStorage.setItem("quickcart-cart", JSON.stringify([]));
        setOrderData(result);
      } catch (err) {
        console.error("Payment verification error:", err);
        setError(err.message || "We could not verify your payment.");
      } finally {
        setLoading(false);
      }
    }

    verifyReturnedPayment();
  }, []);

  const money = (amount) =>
    new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: "GHS",
      minimumFractionDigits: 2,
    }).format(Number(amount || 0));

  const shortOrderId = (id) =>
    id ? id.slice(0, 8).toUpperCase() : "";

  if (loading) {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <div className="payment-spinner" />
          <h2>Confirming your payment...</h2>
          <p>Please wait while we verify your transaction.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <div className="payment-error-icon">!</div>
          <h1>We couldn't confirm your payment</h1>
          <p>{error}</p>
          <button
            className="payment-primary-button"
            onClick={() => window.location.replace("/")}
          >
            Return to QuickCart
          </button>
        </div>
      </div>
    );
  }

  if (!orderData) return null;

  const { order, items, customer, payment } = orderData;
  const address = order.shipping_address || {};

  return (
    <div className="payment-page">
      <div className="confirmation-container">
        <div className="confirmation-header">
          <div className="confirmation-success-icon">
            <CheckCircle2 size={46} />
          </div>

          <h1>Order confirmed!</h1>

          <p>
            Thank you for shopping with QuickCart.
            Your payment was successful.
          </p>

          <span className="confirmation-badge">
            Payment successful
          </span>
        </div>

        <div className="confirmation-card">
          <div className="confirmation-order-heading">
            <div>
              <span className="confirmation-label">ORDER NUMBER</span>
              <h2>#{shortOrderId(order.id)}</h2>
            </div>

            <span className="order-status">
              {order.status}
            </span>
          </div>

          <div className="confirmation-divider" />

          <h3>
            <ShoppingBag size={19} />
            Order summary
          </h3>

          <div className="confirmation-items">
            {items.map((item, index) => (
              <div className="confirmation-item" key={index}>
                <div>
                  <strong>{item.product_name}</strong>
                  <span>Quantity: {item.quantity}</span>
                </div>

                <strong>
                  {money(item.unit_price * item.quantity)}
                </strong>
              </div>
            ))}
          </div>

          <div className="confirmation-divider" />

          <div className="confirmation-total-row">
            <span>Subtotal</span>
            <span>{money(order.subtotal)}</span>
          </div>

          <div className="confirmation-total-row">
            <span>Delivery fee</span>
            <span>{money(order.delivery_fee)}</span>
          </div>

          <div className="confirmation-grand-total">
            <strong>Total paid</strong>
            <strong>{money(order.total)}</strong>
          </div>
        </div>

        <div className="confirmation-card">
          <h3>
            <MapPin size={19} />
            Delivery details
          </h3>

          <div className="confirmation-details">
            <strong>{customer.full_name || "Customer"}</strong>
            <span>{customer.email}</span>
            {customer.phone && <span>{customer.phone}</span>}
            {address.address && <span>{address.address}</span>}
            {address.city && <span>{address.city}</span>}
            {address.region && <span>{address.region}</span>}
            {address.country && <span>{address.country}</span>}
          </div>
        </div>

        <div className="confirmation-card">
          <h3>
            <CreditCard size={19} />
            Payment details
          </h3>

          <div className="confirmation-total-row">
            <span>Payment method</span>
            <span>Paystack</span>
          </div>

          <div className="confirmation-total-row">
            <span>Payment status</span>
            <span className="payment-success-text">Successful</span>
          </div>

          <div className="confirmation-reference">
            <span>Payment reference</span>
            <code>{payment.reference}</code>
          </div>
        </div>

        <div className="confirmation-footer">
          <div>
            <Package size={20} />
            <span>Your order is confirmed and being prepared.</span>
          </div>

          <button
            className="payment-primary-button"
            onClick={() => window.location.replace("/")}
          >
            <ArrowLeft size={17} />
            Continue shopping
          </button>
        </div>
      </div>
    </div>
  );
}
