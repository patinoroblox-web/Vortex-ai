"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
type SavedChat = { title: string; messages: Message[]; updatedAt?: number };

const workflows = [
  { icon: "✦", name: "Explain simply", prompt: "Explain this topic in simple language, using an example and a short summary: " },
  { icon: "✍", name: "Write for me", prompt: "Help me create a clear, polished draft. Ask only if essential details are missing: " },
  { icon: "⌘", name: "Code assistant", prompt: "Act as my coding partner. Explain the solution, provide clean code, and point out common mistakes: " },
  { icon: "◷", name: "Plan my day", prompt: "Create a realistic, prioritized plan from these tasks. Include time blocks and breaks: " },
  { icon: "◎", name: "Summarize", prompt: "Summarize the following into key points, action items, and a one-sentence takeaway: " },
  { icon: "↗", name: "Brainstorm", prompt: "Brainstorm original, practical ideas. Group them by effort and impact: " },
];

const starters = [
  { icon: "✦", title: "Learn something", prompt: "Explain how artificial intelligence works in simple terms." },
  { icon: "✍", title: "Create content", prompt: "Help me write an engaging social media post." },
  { icon: "⌘", title: "Build with code", prompt: "Help me build a simple responsive website." },
  { icon: "↗", title: "Explore ideas", prompt: "Give me five creative project ideas I can start today." },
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
      const title = messages.find((item) => item.role === "user")?.content.slice(0, 42) || "New conversation";
      const next = [{ title, messages, updatedAt: Date.now() }, ...savedChats].slice(0, 30);
      persistChats(next);
    }
    setMessages([]);
    setInput("");
    localStorage.removeItem("vortex-current-chat");
    setMenuOpen(false);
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
    const nextMessages = [...messages, { role: "user" as const, content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setWorkflowOpen(false);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: messages.slice(-18) }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : `Request failed (${response.status}). Please try again.`);
      setMessages((current) => [...current, { role: "assistant", content: data.reply ?? "Vortex received an empty response. Please try again." }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Vortex couldn't connect. Please try again.";
      setMessages((current) => [...current, { role: "assistant", content: message }]);
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Copied to clipboard");
      window.setTimeout(() => setNotice(""), 1800);
    } catch {
      setNotice("Copy isn't available in this browser");
      window.setTimeout(() => setNotice(""), 1800);
    }
  }

  function exportChat() {
    if (!messages.length) return;
    const content = messages.map((m) => `${m.role === "user" ? "You" : "Vortex"}:\n${m.content}`).join("\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vortex-conversation.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  function regenerate() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser || loading) return;
    const trimmed = messages.slice(0, messages.lastIndexOf(lastUser));
    setMessages(trimmed);
    setInput(lastUser.content);
    window.setTimeout(() => {
      const form = document.getElementById("vortex-composer") as HTMLFormElement | null;
      form?.requestSubmit();
    }, 0);
  }

  return (
    <main className="shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="/"><span className="brand-mark">V</span><span>vortex<span className="brand-light">.ai</span></span></a>
        <button className="new-chat" onClick={newChat}><span>＋</span> New conversation <kbd>⌘ K</kbd></button>
        <div className="side-label">YOUR WORKSPACE</div>
        <a className="side-item active side-link" href="/"><span>◈</span> AI Chat</a>
        <button className={`side-item side-action ${workflowOpen ? "selected" : ""}`} onClick={() => setWorkflowOpen(!workflowOpen)}><span>✧</span> AI Workflows <span className="side-count">6</span></button>
        <a className="side-item side-link" href="/pricing"><span>◇</span> Plans & billing</a>
        <div className="side-label recent-label">RECENT CONVERSATIONS</div>
        <input className="history-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="⌕  Search conversations" aria-label="Search conversations" />
        <div className="saved-chats">
          {filteredChats.map((chat, index) => <button className="saved-chat" key={`${chat.title}-${index}`} onClick={() => openChat(chat)}>{chat.title}</button>)}
          {filteredChats.length === 0 && <p className="empty-history">{search ? "No matching conversations" : "Your saved chats will appear here."}</p>}
        </div>
        <div className="side-bottom">
          <a className="upgrade-card" href="/pricing"><span className="upgrade-icon">✦</span><strong>Unlock more with Plus</strong><small>Explore Vortex plans <span>↗</span></small></a>
          <div className="profile"><div className="avatar">V</div><div><strong>Vortex AI</strong><small>Personal workspace</small></div><span className="online-dot" /></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
            <div className="model-pill"><span className="status-dot" /><span>Vortex Assistant</span><span className="model-tag">GEMINI</span></div>
          </div>
          <div className="topbar-actions">
            {messages.length > 0 && <button className="top-action" onClick={exportChat} title="Export conversation">↓ <span>Export</span></button>}
            <button className="top-action" onClick={() => copyText(window.location.href)} title="Copy page link">↗ <span>Share</span></button>
          </div>
        </header>

        <div className="conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-badge"><span className="status-dot" /> YOUR CREATIVE SPACE</div>
              <div className="orb-wrap"><div className="orb"><span>V</span><i /></div></div>
              <h1>Make room for<br /><span>what's possible.</span></h1>
              <p className="welcome-copy">Think clearly. Create boldly. Get things done.<br className="desktop-break" /> Your next idea starts with a conversation.</p>
              <div className="starter-heading">START WITH AN IDEA <span>✧</span></div>
              <div className="suggestions">{starters.map((item) => <button className="suggestion" key={item.title} onClick={() => sendMessage(undefined, item.prompt)}><span className="suggestion-icon">{item.icon}</span><span className="suggestion-copy"><strong>{item.title}</strong><small>{item.prompt}</small></span><span className="suggestion-arrow">↗</span></button>)}</div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
                <div className="message-avatar">{message.role === "user" ? "You" : "V"}</div>
                <div className="message-body">
                  <div className="message-heading"><div className="message-name">{message.role === "user" ? "You" : "Vortex"}</div>{message.role === "assistant" && <button className="message-copy" onClick={() => copyText(message.content)} title="Copy response">▢</button>}</div>
                  <p>{message.content}</p>
                </div>
              </div>)}
              {loading && <div className="message assistant"><div className="message-avatar">V</div><div className="message-body"><div className="message-name">Vortex</div><div className="thinking"><span /><span /><span /> <small>Vortex is thinking</small></div></div></div>}
              {!loading && messages.some((m) => m.role === "assistant") && <div className="conversation-tools"><button onClick={regenerate}>↻ Regenerate response</button><button onClick={newChat}>＋ New conversation</button></div>}
            </div>
          )}
        </div>

        {workflowOpen && <section className="workflow-panel">
          <div className="workflow-panel-head"><div><span className="workflow-kicker">VORTEX AUTOMATION</span><h2>What would you like to get done?</h2></div><button onClick={() => setWorkflowOpen(false)} aria-label="Close workflows">×</button></div>
          <div className="workflow-grid">{workflows.map((item) => <button className="workflow-card" key={item.name} onClick={() => { setInput(item.prompt); setWorkflowOpen(false); document.querySelector<HTMLTextAreaElement>(".composer textarea")?.focus(); }}><span>{item.icon}</span><strong>{item.name}</strong><small>Start a guided AI task</small><b>↗</b></button>)}</div>
          <p className="workflow-note">Choose a workflow, add your details, and send it to Vortex.</p>
        </section>}

        <div className="composer-wrap">
          <form id="vortex-composer" className="composer" onSubmit={sendMessage}>
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Ask Vortex anything..." rows={1} />
            <div className="composer-tools">
              <div className="composer-left"><button type="button" className={`tool-button ${workflowOpen ? "tool-active" : ""}`} onClick={() => setWorkflowOpen(!workflowOpen)} title="Open AI workflows">✧ <span>Workflows</span></button><span className="composer-hint">Enter to send · Shift + Enter for a new line</span></div>
              <button className="send-button" type="submit" disabled={!input.trim() || loading} aria-label="Send message">↑</button>
            </div>
          </form>
          <div className="footer-note">VORTEX AI <span>•</span> BUILT FOR YOUR NEXT BIG IDEA</div>
        </div>
        {notice && <div className="toast">{notice}</div>}
      </section>
    </main>
  );
}
