import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../utils/api'
import './ChatbotPage.css'


function getSessionId() {
  const existing = sessionStorage.getItem('trackline_session_id')
  if (existing) return existing
  const fresh = String(Date.now()) + Math.random().toString(16).slice(2)
  sessionStorage.setItem('trackline_session_id', fresh)
  return fresh
}

function extractReply(data) {
  if (!data) return "Sorry, I didn't get a response from the server."
  if (typeof data === 'string') return data
  return (
    data.reply ||
    data.message ||
    data.response ||
    data.answer ||
    JSON.stringify(data)
  )
}

const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi, I'm the TrackLine assistant. Share an order number or ask where a shipment is, and I'll look it up.",
}

function ChatbotPage() {
  const [sessionId] = useState(getSessionId)
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages, isSending])

  async function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed || isSending) return

    const userMsg = { id: crypto.randomUUID(), role: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsSending(true)
    setError(null)

    try {
        const data = await apiFetch('/api/chat', {
         method: 'POST',
         body: JSON.stringify({ message: trimmed, sessionId }),
     })
      const replyText = extractReply(data)

      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'assistant', text: replyText },
      ])
    } catch (err) {
      setError(
        'Could not reach the chat service at localhost:5000. Confirm the backend is running.'
      )
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="chat-page">
      <div className="container chat-page__inner">
        <div className="chat-window">
          <div className="chat-window__header">
            <div className="chat-window__title">
              <span className="chat-window__status" aria-hidden="true" />
              Order tracking assistant
            </div>
            <span className="chat-window__session">
              Session {sessionId.slice(0, 8)}
            </span>
          </div>

          <div className="chat-window__messages" ref={scrollRef}>
            {messages.map((m) => (
              <div key={m.id} className={`bubble bubble--${m.role}`}>
                <span className="bubble__label">
                  {m.role === 'user' ? 'You' : 'Assistant'}
                </span>
                <p>{m.text}</p>
              </div>
            ))}

            {isSending && (
              <div className="bubble bubble--assistant bubble--pending">
                <span className="bubble__label">Assistant</span>
                <span className="typing">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            )}
          </div>

          {error && <div className="chat-window__error">{error}</div>}

          <form className="chat-window__composer" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about an order, e.g. Where is order #48213?"
              disabled={isSending}
              aria-label="Message"
            />
            <button type="submit" disabled={isSending || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ChatbotPage
