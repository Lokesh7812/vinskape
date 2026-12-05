"use client";

import { useEffect, useMemo, useState } from "react";

const serviceOptions = [
  "Residential – 2BHK Interior",
  "Residential – 3BHK Interior",
  "Residential – 4BHK Interior",
  "Residential – Villa",
  "Commercial – Workspace",
  "Commercial – Outlet",
  "Commercial – Hospitality",
  "Commercial – Healthcare",
  "Commercial – Educational Institution",
  "Enterprise – Corporate Office",
  "Enterprise – Collaborative Workspace",
  "Products – Furniture",
  "Products – Curtains",
  "Wooden Furnitures",
  "Custom Made Sofas",
  "Cushion Furnitures",
  "Recliners",
  "Curtains",
  "False Ceiling",
  "Painting & Lighting",
  "Home Theatres",
  "Doors & Windows",
  "Glass Work",
  "Tensile Canopies",
  "Blinds",
  "MS / SS Fabrications",
  "UPVC Fabrications",
  "Centralised AC (HVAC)",
  "Landscaping",
  "Pest Control Solutions",
  "Signages",
  "Other",
];

function resolveServiceOption(raw?: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const matched = serviceOptions.find(
    (option) => option.toLowerCase() === trimmed.toLowerCase()
  );
  return matched || trimmed;
}

export function ContactForm({ initialService }: { initialService?: string }) {
  const resolvedInitial = resolveServiceOption(initialService);

  const options = useMemo(() => {
    if (!resolvedInitial || serviceOptions.includes(resolvedInitial)) {
      return serviceOptions;
    }
    return [resolvedInitial, ...serviceOptions];
  }, [resolvedInitial]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: resolvedInitial,
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (resolvedInitial) {
      setFormData((prev) => ({ ...prev, service: resolvedInitial }));
    }
  }, [resolvedInitial]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="cnt-success">
        <div className="cnt-success-icon">✓</div>
        <h3>Message Sent!</h3>
        <p>Thank you for reaching out. Our team will get back to you within 24 hours.</p>
        <button className="button light" onClick={() => setSubmitted(false)}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="cnt-form" onSubmit={handleSubmit}>
      <h3>Send us a message</h3>
      <div className="cnt-form-row">
        <div className="cnt-field">
          <label htmlFor="cnt-name">Full Name</label>
          <input
            id="cnt-name"
            type="text"
            placeholder="Your full name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div className="cnt-field">
          <label htmlFor="cnt-email">Email</label>
          <input
            id="cnt-email"
            type="email"
            placeholder="your@email.com"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
      </div>
      <div className="cnt-form-row">
        <div className="cnt-field">
          <label htmlFor="cnt-phone">Phone</label>
          <input
            id="cnt-phone"
            type="tel"
            placeholder="+91 XXXXX XXXXX"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        <div className="cnt-field">
          <label htmlFor="cnt-service">Service Interested In</label>
          <select
            id="cnt-service"
            required
            value={formData.service}
            onChange={(e) => setFormData({ ...formData, service: e.target.value })}
          >
            <option value="">Select a service</option>
            {options.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="cnt-field">
        <label htmlFor="cnt-message">Message</label>
        <textarea
          id="cnt-message"
          rows={5}
          placeholder="Tell us about your project..."
          required
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
        />
      </div>
      <button type="submit" className="button light cnt-submit">
        Send Message <span>↗</span>
      </button>
    </form>
  );
}
