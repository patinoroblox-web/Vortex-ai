"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
type SavedChat = { title: string; messages: Message[]; updatedAt: number };

const workflows = [
  { icon: "A", name: "Explain a topic", prompt: "Explain this in plain language, with a useful example: " },
  { icon: "W", name: "Draft something", prompt: "Help me write this clearly and naturally: " },
  { icon: "C", name: "Work through code", prompt: "Help me solve this coding problem. Explain your approach and show the code: " },
  { icon: "P", name: "Make a plan", prompt: "Turn these tasks into a realistic plan with priorities and breaks: " },
  { icon: "S", name: "Summarize", prompt: "Summarize this into the important points and next steps: " },
  { icon: "I", name: "Find ideas", prompt: "Give me practical, original ideas for: " },
];

const starters = [
  { title: "Understand something", detail: "Break down a difficult topic", prompt: "Explain how artificial intelligence works in simple terms." },
  { title: "Write a first draft", detail: "Get words on the page", prompt: "Help me write a clear, engaging introduction about " },
  { title: "Solve a problem", detail: "Think through it step by step", prompt: "Help me work through this problem: " },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [workflowOpen, setWorkflowOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("vortex-chat-history");
      if (saved) setSavedChats(JSON.parse(saved));
      const current = localStorage.getItem("vortex-current-chat");
      if (current) setMessages(JSON.parse(current));
    } catch {
      localStorage.removeItem("vortex-chat-history");
      localStorage.removeItem("vortex-current-chat");
    }
  }, []);

  useEffect(() => {
    if (messages.length) localStorage.setItem("vortex-current-chat", JSON.stringify(messages));
  }, [messages]);

  const filteredChats = useMemo(
    () => savedChats.filter((chat) => chat.title.toLowerCase().includes(search.toLowerCase())),
    [savedChats, search]
  );

  function persistChats(chats: SavedChat[]) {
    setSavedChats(chats);
    localStorage.setItem("vortex-chat-history", JSON.stringify(chats));
  }

  function newChat() {
    if (messages.length) {
      const title = messages.find((item) => item.role === "user")?.content.slice(0, 46) || "Untitled conversation";
      persistChats([{ title, messages, updatedAt: Date.now() }, ...savedChats].slice(0, 30));
    }
    setMessages([]);
    setInput("");
    localStorage.removeItem("vortex-current-chat");
    setMenuOpen(false);
    setWorkflowOpen(false);
  }

  function openChat(chat: SavedChat) {
    setMessages(chat.messages);
    localStorage.setItem("vortex-current-chat", JSON.stringify(chat.messages));
    setMenuOpen(false);
  }

  async function sendMessage(event?: FormEvent, preset?: string) {
    event?.preventDefault();
    const text = (preset ?? input).trim();
    if (!text || loading) return;
    const previous = messages.slice(-18);
    setMessages([...messages, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    setWorkflowOpen(false);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: previous }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Something went wrong. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: data.reply ?? "I couldn't get a response. Please try again." }]);
    } catch (error) {
      setMessages((current) => [...current, { role: "assistant", content: error instanceof Error ? error.message : "Couldn't connect. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Copied");
    } catch {
      setNotice("Copy isn't available here");
    }
    window.setTimeout(() => setNotice(""), 1600);
  }

  function exportChat() {
    if (!messages.length) return;
    const content = messages.map((m) => `${m.role === "user" ? "You" : "Vortex"}:\n${m.content}`).join("\n\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "vortex-chat.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  function regenerate() {
    const index = messages.map((m) => m.role).lastIndexOf("user");
    if (index < 0 || loading) return;
    const lastUser = messages[index];
    const trimmed = messages.slice(0, index);
    setMessages(trimmed);
    setInput(lastUser.content);
    window.setTimeout(() => (document.getElementById("vortex-composer") as HTMLFormElement | null)?.requestSubmit(), 0);
  }

  return (
    <main className="app-shell">
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="/" aria-label="Vortex home"><span className="brand-mark">v</span><span>vortex</span></a>
        <button className="new-chat" onClick={newChat}><span>＋</span> New chat</button>
        <div className="sidebar-label">WORKSPACE</div>
        <a className="nav-link active" href="/"><span>▤</span> Conversations</a>
        <button className={`nav-link ${workflowOpen ? "active" : ""}`} onClick={() => setWorkflowOpen(!workflowOpen)}><span>⌘</span> Quick tools <span className="nav-count">6</span></button>
        <a className="nav-link" href="/facebook-studio"><span>◎</span> Facebook Studio <span className="nav-count">New</span></a>
        <a className="nav-link" href="/youtube-studio"><span>▶</span> YouTube Studio <span className="nav-count">New</span></a>
        <a className="nav-link" href="/trading-lab"><span>↗</span> Trading Lab <span className="nav-count">New</span></a>
        <a className="nav-link" href="/video-editor"><span>▣</span> AI Video Editor <span className="nav-count">New</span></a>
        <a className="nav-link" href="/pricing"><span>◇</span> Plans</a>
        <div className="sidebar-label recent-label">RECENT</div>
        <input className="history-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats" aria-label="Search chats" />
        <div className="saved-chats">
          {filteredChats.map((chat, index) => <button className="saved-chat" key={`${chat.updatedAt}-${index}`} onClick={() => openChat(chat)}>{chat.title}</button>)}
          {!filteredChats.length && <p className="empty-history">{search ? "No chats found." : "Your conversations will show up here."}</p>}
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><span className="note-mark">i</span><p>Your chats are saved in this browser on this device.</p></div>
          <div className="sidebar-brandline"><span className="brand-mark small">v</span><span>Vortex</span><span className="version">Preview</span></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">☰</button>
            <span className="breadcrumb">Workspace <span>/</span> <strong>Chat</strong></span>
          </div>
          <div className="topbar-actions">
            {messages.length > 0 && <button className="top-action" onClick={exportChat}>↓ <span>Export</span></button>}
            <a className="top-action plans-link" href="/pricing">View plans</a>
          </div>
        </header>

        <div className={`conversation ${messages.length ? "has-messages" : ""}`}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="chat-ambient" aria-hidden="true">
                <div className="ambient-orbit orbit-a"></div><div className="ambient-orbit orbit-b"></div>
                <div className="ambient-core"><span>v</span><i></i></div>
                <div className="ambient-chip chip-left"><small>IDEAS</small><b>Explore freely</b><span>✳</span></div>
                <div className="ambient-chip chip-right"><small>FOCUS</small><b>Make progress</b><span>↗</span></div>
              </div>
              <div className="welcome-kicker">A CLEARER WAY TO THINK THINGS THROUGH</div>
              <h1>What’s on your mind?</h1>
              <p className="welcome-copy">Ask a question, work through an idea, or get a first draft started.</p>
              <div className="starter-list">
                {starters.map((item) => <button className="starter" key={item.title} onClick={() => sendMessage(undefined, item.prompt)}>
                  <span className="starter-icon">{item.title === "Understand something" ? "↗" : item.title === "Write a first draft" ? "✎" : "⌁"}</span>
                  <span className="starter-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                  <span className="starter-arrow">→</span>
                </button>)}
              </div>
              <p className="privacy-line">Useful answers start with good questions. Make yours a good one.</p>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => <article className={`message ${message.role}`} key={index}>
                <div className="message-avatar">{message.role === "user" ? "Y" : "v"}</div>
                <div className="message-content">
                  <div className="message-heading"><strong>{message.role === "user" ? "You" : "Vortex"}</strong>{message.role === "assistant" && <button className="message-copy" onClick={() => copyText(message.content)} aria-label="Copy response">Copy</button>}</div>
                  <p>{message.content}</p>
                </div>
              </article>)}
              {loading && <article className="message assistant"><div className="message-avatar">v</div><div className="message-content"><strong>Vortex</strong><div className="thinking"><span /><span /><span /><small>Thinking</small></div></div></article>}
              {!loading && messages.some((m) => m.role === "assistant") && <div className="conversation-tools"><button onClick={regenerate}>↻ Try again</button><button onClick={newChat}>＋ New chat</button></div>}
            </div>
          )}
        </div>

        {workflowOpen && <section className="workflow-panel">
          <div className="workflow-panel-head"><div><span className="workflow-kicker">QUICK TOOLS</span><h2>A useful place to start</h2></div><button onClick={() => setWorkflowOpen(false)} aria-label="Close tools">×</button></div>
          <div className="workflow-grid">{workflows.map((item) => <button className="workflow-card" key={item.name} onClick={() => { setInput(item.prompt); setWorkflowOpen(false); document.querySelector<HTMLTextAreaElement>(".composer textarea")?.focus(); }}><span>{item.icon}</span><strong>{item.name}</strong><small>Use a guided prompt</small></button>)}</div>
        </section>}

        <div className="composer-wrap">
          <form id="vortex-composer" className="composer" onSubmit={sendMessage}>
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Message Vortex…" rows={1} aria-label="Message Vortex" />
            <div className="composer-tools">
              <div className="composer-left"><button type="button" className={`tool-button ${workflowOpen ? "tool-active" : ""}`} onClick={() => setWorkflowOpen(!workflowOpen)}>＋ <span>Quick tools</span></button><span className="composer-hint">Enter to send · Shift + Enter for a new line</span></div>
              <button className="send-button" type="submit" disabled={!input.trim() || loading} aria-label="Send message">↑</button>
            </div>
          </form>
          <p className="footer-note">Vortex can make mistakes. Check important information.</p>
        </div>
        {notice && <div className="toast">{notice}</div>}
      </section>
    </main>
  );
}
