import React, { useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Message, TypingIndicator } from './components/Messages';
import { UploadZone } from './components/UploadZone';
import { useChat, STEPS } from './hooks/useChat';
import './App.css';

const CARD_OPTIONS = [
  { id: 'debit',   label: 'Debit Card',   desc: 'Linked to your account',  icon: '🏦' },
  { id: 'credit',  label: 'Credit Card',  desc: 'Up to $50k credit limit', icon: '💳' },
  { id: 'prepaid', label: 'Prepaid Card', desc: 'Load & spend globally',   icon: '🌐' },
];

export default function App() {
  const {
    messages, step, isTyping, startConversation,
    handleIDUpload, selectCard, sendTextMessage,
  } = useChat();

  const [input, setInput] = useState('');
  const bottomRef = useRef();

  useEffect(() => { startConversation(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  const send = () => {
    const t = input.trim();
    if (!t) return;
    setInput('');
    sendTextMessage(t);
  };

  const showUpload  = step === STEPS.UPLOAD;
  const showCards   = step === STEPS.CARD_SEL;
  const inputDisabled = [STEPS.ANALYZING, STEPS.KYC, STEPS.REVIEW].includes(step);

  return (
    <div className="app-shell">
      <Sidebar step={step} />

      <div className="chat-panel">
        {/* Header */}
        <header className="chat-header">
          <div className="header-title">
            <span className="header-icon">💬</span>
            Card Application Assistant
          </div>
          <div className="header-status">
            <span className="status-dot" />
            AI Online
          </div>
        </header>

        {/* Messages */}
        <div className="messages-scroll">
          {messages.map(msg => <Message key={msg.id} msg={msg} />)}

          {/* Upload zone inline */}
          {showUpload && (
            <div className="inline-upload">
              <UploadZone onUpload={handleIDUpload} disabled={!showUpload} />
            </div>
          )}

          {/* Card selector inline */}
          {showCards && (
            <div className="card-options">
              {CARD_OPTIONS.map(c => (
                <button key={c.id} className="card-btn" onClick={() => selectCard(c.id)}>
                  <span className="card-btn-icon">{c.icon}</span>
                  <span className="card-btn-label">{c.label}</span>
                  <span className="card-btn-desc">{c.desc}</span>
                </button>
              ))}
            </div>
          )}

          {isTyping && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Input row */}
        <div className="input-bar">
          <input
            className="chat-input"
            placeholder={inputDisabled ? 'Processing…' : 'Type a message…'}
            value={input}
            disabled={inputDisabled}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
          />
          <button
            className="send-btn"
            onClick={send}
            disabled={!input.trim() || inputDisabled}
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}
