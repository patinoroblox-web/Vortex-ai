"use client";

import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "A great place to start exploring Vortex.",
    features: ["AI chat access", "Everyday questions and writing help", "Basic chat history"],
    action: "Current starter plan",
    featured: false,
  },
  {
    name: "Vortex Plus",
    price: "$4.99",
    period: "per month · planned",
    description: "More room for your ideas and projects.",
    features: ["Everything in Free", "Higher usage limits (planned)", "Priority access (planned)", "More productivity tools (planned)"],
    action: "Coming soon",
    featured: true,
  },
  {
    name: "Vortex Pro",
    price: "$9.99",
    period: "per month · planned",
    description: "A more powerful workspace for heavy users.",
    features: ["Everything in Plus", "Highest usage tier (planned)", "Advanced tools (planned)", "Early access to new features"],
    action: "Coming soon",
    featured: false,
  },
];

export default function PricingPage() {
  return (
    <main className="pricing-shell">
      <nav className="pricing-nav">
        <Link className="brand" href="/"><span className="brand-mark">V</span><span>vortex<span className="brand-light">.ai</span></span></Link>
        <Link className="back-chat" href="/">← Back to chat</Link>
      </nav>
      <section className="pricing-hero">
        <div className="pricing-eyebrow"><span /> SIMPLE PLANS, BIG IDEAS</div>
        <h1>Choose your <span>Vortex.</span></h1>
        <p>Start free. Upgrade when you're ready. Plans and prices below are proposed previews, not active subscriptions.</p>
      </section>
      <section className="plan-grid">
        {plans.map((plan) => (
          <article className={`plan-card ${plan.featured ? "plan-featured" : ""}`} key={plan.name}>
            {plan.featured && <div className="plan-ribbon">POPULAR</div>}
            <h2>{plan.name}</h2>
            <p className="plan-description">{plan.description}</p>
            <div className="plan-price">{plan.price}<small> / {plan.period}</small></div>
            <ul>{plan.features.map((feature) => <li key={feature}><span>✓</span>{feature}</li>)}</ul>
            <button className={`plan-button ${plan.featured ? "primary" : ""}`} disabled>{plan.action}</button>
          </article>
        ))}
      </section>
      <p className="pricing-disclaimer">Demo pricing only. No checkout, recurring billing, or paid features are active yet. We'll connect secure payments and enforce plan limits before accepting subscriptions.</p>
      <footer className="pricing-footer">VORTEX AI TECHNOLOGIES · BUILT FOR WHAT'S NEXT</footer>
    </main>
  );
}
