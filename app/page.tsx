"use client";

import { FormEvent, useEffect, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = [
  { icon: "✦", title: "Explain something", prompt: "Explain quantum computing in simple terms." },
  { icon: "⌘", title: "Help me write", prompt: "Help me write a professional email." },
  { icon: "↗", title: "Brainstorm ideas", prompt: "Give me five creative startup ideas." },
  { icon: "⌁", title: "Code with me", prompt: "Teach me the basics of JavaScript." },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [savedChats, setSavedChats] = useState<{ title: string; messages: Message[] }[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("vortex-chat-history");
      if (saved) setSavedChats(JSON.parse(saved));
      const current = localStorage.getItem("vortex-current-chat");
      if (current) setMessages(JSON.parse(current));
    } catch { localStorage.removeItem("vortex-chat-history"); }
  }, []);

  useEffect(() => {
    if (messages.length) localStorage.setItem("vortex-current-chat", JSON.stringify(messages));
  }, [messages]);

  async function sendMessage(event?: FormEvent, preset?: string) {
    event?.preventDefault();
    const text = (preset ?? input).trim();
    if (!text || loading) return;
    setMessages((current) => [...current, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: [...messages, { role: "user", content: text }].slice(-20) }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : `Request failed (${response.status}). Please try again.`);
      }
      setMessages((current) => [...current, { role: "assistant", content: data.reply ?? "Vortex received an empty response. Please try again." }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Vortex couldn't connect. Please try again.";
      setMessages((current) => [...current, { role: "assistant", content: message }]);
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    if (messages.length) {
      const title = messages.find((item) => item.role === "user")?.content.slice(0, 38) ?? "New conversation";
      const next = [{ title, messages }, ...savedChats.filter((chat) => chat.title !== title)].slice(0, 12);
      setSavedChats(next);
      localStorage.setItem("vortex-chat-history", JSON.stringify(next));
    }
    setMessages([]); setInput(""); localStorage.removeItem("vortex-current-chat");
  }

  return (
    <main className="shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="#"><span className="brand-mark">V</span><span>vortex<span className="brand-light">.ai</span></span></a>
        <button className="new-chat" onClick={newChat}><span>＋</span> New chat</button>
        <div className="side-label">WORKSPACE</div>
        <div className="side-item active"><span>◈</span> Chat</div>
        <a className="side-item side-link" href="/pricing"><span>✧</span> Subscriptions</a>
        <div className="side-label">RECENT CHATS</div>
        <div className="saved-chats">{savedChats.map((chat, index) => <button className="saved-chat" key={index} onClick={() => { setMessages(chat.messages); setMenuOpen(false); }}>{chat.title}</button>)}</div>
        <div className="side-item"><span>⌘</span> Explore</div>
        <div className="side-bottom"><div className="profile"><div className="avatar">V</div><div><strong>Vortex AI</strong><small>Personal workspace</small></div><span className="more">•••</span></div></div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
          <div className="model-pill"><span className="status-dot" /> Vortex Chat <span className="chevron">⌄</span></div>
          <button className="share-button" onClick={() => navigator.clipboard?.writeText(window.location.href)}>↗ <span>Share</span></button>
        </header>

        <div className="conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="orb-wrap"><div className="orb"><span>V</span></div></div>
              <div className="eyebrow"><span /> YOUR AI, REIMAGINED</div>
              <h1>Where ideas<br /><span>come alive.</span></h1>
              <p className="welcome-copy">A new space to think, create, and explore.<br className="desktop-break" /> What can we help you discover today?</p>
              <div className="suggestions">{suggestions.map((item) => <button className="suggestion" key={item.title} onClick={() => sendMessage(undefined, item.prompt)}><span className="suggestion-icon">{item.icon}</span><span><strong>{item.title}</strong><small>{item.prompt}</small></span><span className="suggestion-arrow">↗</span></button>)}</div>
            </div>
          ) : (
            <div className="messages">{messages.map((message, index) => <div className={`message ${message.role}`} key={index}><div className="message-avatar">{message.role === "user" ? "You" : "V"}</div><div className="message-body"><div className="message-name">{message.role === "user" ? "You" : "Vortex"}</div><p>{message.content}</p></div></div>)}{loading && <div className="message assistant"><div className="message-avatar">V</div><div className="message-body"><div className="message-name">Vortex</div><p className="typing">Thinking<span>.</span><span>.</span><span>.</span></p></div></div>}</div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Message Vortex..." rows={1} />
            <div className="composer-tools"><span className="composer-hint">✧ AI can make mistakes. Verify important information.</span><button className="send-button" type="submit" disabled={!input.trim() || loading} aria-label="Send message">↑</button></div>
          </form>
          <div className="footer-note">POWERED BY CURIOSITY <span>•</span> VORTEX AI TECHNOLOGIES</div>
        </div>
      </section>
    </main>
  );
}
