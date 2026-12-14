"use client";

import Link from "next/link";

const plans = [
  { name: "Free", price: "$0", period: "forever", description: "For trying Vortex and everyday questions.", features: ["AI chat access", "Writing and learning help", "Chat history in this browser"], action: "Available now", featured: false },
  { name: "Plus", price: "$4.99", period: "per month", description: "For people who use Vortex regularly.", features: ["Everything in Free", "Higher usage limits", "Additional productivity tools"], action: "Not available yet", featured: true },
  { name: "Pro", price: "$9.99", period: "per month", description: "For bigger projects and heavier use.", features: ["Everything in Plus", "Higher usage allowance", "Access to future features"], action: "Not available yet", featured: false },
];

export default function PricingPage() {
  return (
    <main className="pricing-page">
      <nav className="pricing-nav">
        <Link className="brand" href="/"><span className="brand-mark">v</span><span>vortex</span></Link>
        <Link className="back-chat" href="/">← Back to chat</Link>
      </nav>
      <section className="pricing-intro">
        <p className="pricing-kicker">PLANS</p>
        <h1>Simple, honest pricing.</h1>
        <p>Start with the basics. Move up only when you need more.</p>
      </section>
      <section className="plan-grid">
        {plans.map((plan) => <article className={`plan-card ${plan.featured ? "plan-featured" : ""}`} key={plan.name}>
          {plan.featured && <span className="plan-ribbon">IN DEVELOPMENT</span>}
          <h2>{plan.name}</h2><p className="plan-description">{plan.description}</p>
          <div className="plan-price">{plan.price}<small> / {plan.period}</small></div>
          <ul>{plan.features.map((feature) => <li key={feature}><span>✓</span>{feature}</li>)}</ul>
          <button className="plan-button" disabled>{plan.action}</button>
        </article>)}
      </section>
      <p className="pricing-disclaimer">Paid plans are not available yet. No payment will be taken. Prices and features may change before launch.</p>
    </main>
  );
}
