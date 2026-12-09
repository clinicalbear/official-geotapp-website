'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getLocaleFromPathname, DEFAULT_LOCALE } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';
import ChatBubble from './ChatBubble';
import s from '../modali/modali.module.css';

interface Message {
  role: 'user' | 'kairos';
  text: string;
  cta?: { label: string; url: string };
  suggestions?: string[];
}

const ARIA_CLOSE: Record<string, string> = { de: 'Chat schließen', it: 'Chiudi la chat', nl: 'Chat sluiten', fr: 'Fermer le chat', es: 'Cerrar el chat', pt: 'Fechar o chat', da: 'Luk chatten', sv: 'Stäng chatten', nb: 'Lukk chatten', el: 'Κλείσιμο της συνομιλίας', ru: 'Закрыть чат' };

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  const locale = (getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE) as AppLocale;
  const t = (getDictionary(locale) as any).kairos;

  // Page exclusion
  if (
    pathname?.startsWith('/verifica') ||
    pathname?.startsWith('/links') ||
    (pathname && /\/blog\/.+/.test(pathname) && !/^\/[a-z]{2}\/blog\/?$/.test(pathname))
  ) {
    return null;
  }

  // Welcome message when first opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          role: 'kairos',
          text: t.welcome,
          suggestions: [t.quick_pricing, t.quick_how, t.quick_trial, t.quick_contact],
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Auto-scroll when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  async function sendMessage(text: string) {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = { role: 'user', text: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('https://crm.geotapp.com/api/public/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text.trim(), locale }),
      });
      const data = await res.json();

      const kairosMsg: Message = {
        role: 'kairos',
        text: data.confidence === 'none' ? t.fallback : data.answer,
        cta: data.cta ?? undefined,
        suggestions: data.suggestions?.slice(0, 3),
      };

      if (data.confidence === 'low') {
        kairosMsg.text += '\n\n' + t.low_confidence;
      }

      setMessages((prev) => [...prev, kairosMsg]);
    } catch {
      setMessages((prev) => [...prev, { role: 'kairos', text: t.fallback }]);
    } finally {
      setIsLoading(false);
    }
  }

  if (!isOpen) {
    return <ChatBubble onClick={() => setIsOpen(true)} />;
  }

  return (
    <>
      <ChatBubble onClick={() => setIsOpen(false)} />

      {/* Chat panel */}
      <div className={`${s.panel} ${s.chatPanel}`} role="dialog" aria-label="Kairos">
        {/* Header */}
        <div className={s.chatHead}>
          <div>
            <p className={s.chatName}>Kairos</p>
            <p className={s.chatSub}>{t.subtitle}</p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className={s.close}
            aria-label={ARIA_CLOSE[locale] ?? 'Close chat'}
          >
            ×
          </button>
        </div>

        {/* Messages */}
        <div className={s.chatBody}>
          {messages.map((msg, i) => (
            <div key={i}>
              {msg.role === 'kairos' ? (
                <div className={s.msgK}>
                  <div className={s.bubble}>{msg.text}</div>
                  {msg.cta && (
                    <a href={msg.cta.url} className={s.cta}>
                      {msg.cta.label} &rarr;
                    </a>
                  )}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className={s.chips}>
                      {msg.suggestions.map((sg, j) => (
                        <button key={j} onClick={() => sendMessage(sg)} className={s.chip}>
                          {sg}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className={s.msgU}>
                  <div className={s.bubble}>{msg.text}</div>
                </div>
              )}
            </div>
          ))}

          {/* Loading dots */}
          {isLoading && (
            <div className={s.msgK}>
              <div className={s.bubble}>
                <div className={s.dots}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className={s.chatForm}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            className={s.field}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            aria-label={t.send}
            className={s.send}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
