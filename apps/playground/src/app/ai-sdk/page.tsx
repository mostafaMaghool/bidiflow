'use client';

import React, { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { BidiMarkdown, useBidiStream } from '@bidiflow/react';

const SUGGESTED_PROMPT = 'إزاي أثبّت BidiFlow وأستخدمه مع useChat؟';

/**
 * Assistant text arrives as streamed `text` parts. Join them, normalize the
 * partial text with `useBidiStream`, and render it with `BidiMarkdown` so
 * inline code, URLs, and version numbers keep their order inside Arabic
 * prose while the reply is still streaming.
 */
function AssistantMessage({ text }: { text: string }) {
  const normalized = useBidiStream(text, { baseDirection: 'auto' });
  return (
    <div className="bf-chat-message bf-chat-message-assistant">
      <BidiMarkdown content={normalized.text} direction={normalized.direction} />
    </div>
  );
}

export default function AiSdkChatPage() {
  // The default transport posts to `/api/chat` (see `../api/chat/route.ts`),
  // which streams a synthetic Arabic reply — no API key needed.
  const { messages, sendMessage, status, error, stop } = useChat();
  const [input, setInput] = useState('');
  const isBusy = status === 'submitted' || status === 'streaming';

  function submit(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isBusy) return;
    setInput('');
    void sendMessage({ text: trimmed });
  }

  return (
    <div className="bf-page">
      <nav className="bf-nav" aria-label="Primary navigation">
        <div className="bf-container bf-nav-inner">
          <a href="/" className="bf-nav-brand" dir="ltr">
            <span className="bf-logo-mark">BF</span>
            <span>BidiFlow</span>
          </a>
          <div className="bf-nav-links">
            <a href="/">Playground</a>
            <a href="https://github.com/mostafaMaghool/bidiflow" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </nav>

      <main className="bf-container">
        <section className="bf-section" aria-label="Vercel AI SDK useChat example">
          <div className="bf-section-head">
            <h1 className="bf-section-title">
              مثال <span dir="ltr">Vercel AI SDK</span> مع <span dir="ltr">useChat</span>
            </h1>
            <p className="bf-section-desc">
              محادثة عربية تُبث تدريجيًا من <span dir="ltr">/api/chat</span> وتُعرض بمكوّنات{' '}
              <span dir="ltr">@bidiflow/react</span>، من غير أي مفتاح API.
            </p>
          </div>

          <div className="bf-chat-card">
            <div className="bf-chat-messages" aria-live="polite">
              {messages.length === 0 && (
                <div className="bf-chat-empty">
                  <p>اسأل أي سؤال، أو جرّب السؤال الجاهز:</p>
                  <button
                    type="button"
                    className="bf-btn bf-btn-secondary bf-btn-sm"
                    onClick={() => submit(SUGGESTED_PROMPT)}
                  >
                    {SUGGESTED_PROMPT}
                  </button>
                </div>
              )}

              {messages.map((message) => {
                const text = message.parts
                  .filter((part) => part.type === 'text')
                  .map((part) => part.text)
                  .join('');
                if (!text) return null;
                return message.role === 'assistant' ? (
                  <AssistantMessage key={message.id} text={text} />
                ) : (
                  <p key={message.id} dir="auto" className="bf-chat-message bf-chat-message-user">
                    {text}
                  </p>
                );
              })}

              {status === 'submitted' && <p className="bf-chat-status">جارٍ إرسال الرسالة…</p>}
              {error && (
                <p role="alert" className="bf-chat-error">
                  حدث خطأ أثناء البث: {error.message}
                </p>
              )}
            </div>

            <form
              className="bf-chat-form"
              onSubmit={(event) => {
                event.preventDefault();
                submit(input);
              }}
            >
              <label htmlFor="bf-chat-input" className="bf-chat-label">
                رسالتك
              </label>
              <input
                id="bf-chat-input"
                className="bf-chat-input"
                dir="auto"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="اكتب رسالة بالعربية أو الإنجليزية…"
              />
              {isBusy ? (
                <button
                  type="button"
                  className="bf-btn bf-btn-secondary"
                  onClick={() => void stop()}
                >
                  إيقاف
                </button>
              ) : (
                <button type="submit" className="bf-btn bf-btn-primary" disabled={!input.trim()}>
                  إرسال
                </button>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
