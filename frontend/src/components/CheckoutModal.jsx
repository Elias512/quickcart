
import { useState } from "react";
import { X, ArrowRight, MapPin } from "lucide-react";

export default function CheckoutModal({
  cart,
  money,
  onClose,
  onSubmit,
  loading
}) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("Greater Accra");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function handleSubmit(event) {
    event.preventDefault();

    onSubmit({
      full_name: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      region,
      country: "Ghana"
    });
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <section
        className="auth-modal checkout-modal"
        onClick={event => event.stopPropagation()}
      >
        <button
          className="auth-close"
          onClick={onClose}
          aria-label="Close checkout"
        >
          <X />
        </button>

        <div className="auth-icon">
          <MapPin size={24} />
        </div>

        <span className="eyebrow">ALMOST THERE</span>
        <h2>Delivery details.</h2>
        <p className="auth-description">
          Where should we deliver your order?
        </p>

        <form onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </label>

          <label>
            Phone number
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="e.g. 0241234567"
              required
            />
          </label>

          <label>
            Delivery address
            <input
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="House number, street, landmark"
              required
            />
          </label>

          <label>
            City / Town
            <input
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="e.g. Accra"
              required
            />
          </label>

          <label>
            Region
            <select
              value={region}
              onChange={e => setRegion(e.target.value)}
              required
            >
              {[
                "Ahafo",
                "Ashanti",
                "Bono",
                "Bono East",
                "Central",
                "Eastern",
                "Greater Accra",
                "North East",
                "Northern",
                "Oti",
                "Savannah",
                "Upper East",
                "Upper West",
                "Volta",
                "Western",
                "Western North"
              ].map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <div className="checkout-total">
            <span>Order total</span>
            <strong>{money(total)}</strong>
          </div>

          <button
            className="primary-button auth-submit"
            disabled={loading || cart.length === 0}
          >
            {loading ? "Preparing checkout..." : "Continue to payment"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
      </section>
    </div>
  );
}
