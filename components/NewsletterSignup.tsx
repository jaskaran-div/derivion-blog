'use client';

import { FormEvent, useEffect, useId, useState } from 'react';

type SubscribeResponse = {
  message?: string;
};

export default function NewsletterSignup() {
  const inputId = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (status !== 'success' && status !== 'error') {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setStatus('idle');
      setMessage('');
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('submitting');
    setMessage('');

    const apiUrl = process.env.NEXT_PUBLIC_NEWSLETTER_API_URL?.replace(/\/+$/, '') ?? '';

    try {
      const response = await fetch(`${apiUrl}/api/newsletter/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = (await response.json()) as SubscribeResponse;

      if (!response.ok) {
        throw new Error(result.message || 'We could not complete your subscription. Please try again.');
      }

      setEmail('');
      setStatus('success');
      setMessage(result.message || 'You are subscribed. Watch for our weekly newsletter.');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'We could not complete your subscription. Please try again.');
    }
  }

  return (
    <div className="da-newsletter">
      <form className="da-newsletter__form" onSubmit={handleSubmit}>
        <label className="da-newsletter__label" htmlFor={inputId}>Email address</label>
        <div className="da-newsletter__controls">
          <input
            id={inputId}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={status === 'submitting'}
          />
          <button type="submit" disabled={status === 'submitting'}>
            {status === 'submitting' ? 'Subscribing…' : 'Subscribe'}
          </button>
        </div>
      </form>
      <p className={`da-newsletter__message da-newsletter__message--${status}`} aria-live="polite">
        {message || 'Subscribe for the weekly briefing. Unsubscribe at any time.'}
      </p>

      <style jsx>{`
        .da-newsletter {
          width: 100%;
          max-width: 480px;
          justify-self: end;
        }

        .da-newsletter__label {
          display: block;
          margin-bottom: 10px;
          color: var(--ds-ink);
          font-size: 11.5px;
          font-weight: 600;
        }

        .da-newsletter__controls {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 5px 5px 5px 20px;
          border: 1px solid var(--ds-line);
          border-radius: 999px;
          background: #ffffff;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .da-newsletter__controls:focus-within {
          border-color: var(--ds-ink);
          box-shadow: 0 0 0 4px rgba(31, 79, 216, 0.12);
        }

        .da-newsletter__controls input {
          flex: 1;
          width: 100%;
          min-width: 0;
          height: 40px;
          border: 0;
          outline: none;
          background: transparent;
          color: var(--ds-ink);
          font-size: 13px;
        }

        .da-newsletter__controls button {
          flex: 0 0 auto;
          height: 40px;
          padding: 0 22px;
          border-radius: 999px;
          background: var(--ds-ink);
          color: #fff;
          font-size: 12px;
          font-weight: 500;
          transition: background 0.15s ease, transform 0.15s ease;
        }

        .da-newsletter__controls button:hover:not(:disabled) {
          background: var(--ds-blue);
        }

        .da-newsletter__controls button:active:not(:disabled) {
          transform: scale(0.97);
        }

        .da-newsletter__controls button:disabled {
          cursor: wait;
          opacity: 0.7;
        }

        .da-newsletter__message {
          min-height: 18px;
          margin-top: 10px;
          color: var(--ds-muted);
          font-size: 10.5px;
        }

        .da-newsletter__message--success {
          color: #166534;
        }

        .da-newsletter__message--error {
          color: #b91c1c;
        }

        @media (max-width: 960px) {
          .da-newsletter {
            justify-self: stretch;
            max-width: none;
          }
        }

        @media (max-width: 400px) {
          .da-newsletter__controls {
            flex-direction: column;
            align-items: stretch;
            padding: 6px;
            border-radius: 20px;
          }

          .da-newsletter__controls input {
            padding: 0 12px;
          }
        }
      `}</style>
    </div>
  );
}
