import { Link } from 'react-router-dom'
import './LandingPage.css'

const STOPS = ['Order placed', 'Packed', 'In transit', 'Out for delivery', 'Delivered']

const FEATURES = [
  {
    title: 'Ask in plain language',
    body: "Type \u201cwhere's my order\u201d or paste a tracking ID \u2014 no menus, no forms, no order-lookup screens to hunt through.",
  },
  {
    title: 'Live carrier status',
    body: 'Every reply is pulled from the carrier in real time, so the answer is never a cached guess.',
  },
  {
    title: 'Your orders, verified',
    body: 'Signing in with the email you ordered with means the assistant only ever shows shipment data tied to you — not to anyone who happens to have your order ID.',
  },
  {
    title: 'One thread per session',
    body: 'Each conversation keeps its own session ID, so the assistant remembers context for the length of the chat.',
  },
]

const STEPS = [
  {
    label: '01',
    title: 'Sign in with the email you ordered with',
    body: 'The same email or order ID used at checkout is what links you to your shipment — it\'s how the assistant knows which orders are yours before it looks anything up.',
  },
  {
    label: '02',
    title: 'Ask in plain language',
    body: 'Type something like "where\'s my order" or paste a tracking ID. No forms, no dropdowns — the assistant figures out what you\'re asking.',
  },
  {
    label: '03',
    title: 'The assistant checks the carrier live',
    body: 'Behind the scenes, it reasons about your question, then calls out to the shipping carrier\'s system in real time — it never guesses or serves a cached answer.',
  },
  {
    label: '04',
    title: 'Get a straight answer',
    body: 'Current location, last checkpoint, and expected delivery come back as a plain-language reply, right in the chat.',
  },
]

function LandingPage() {
  return (
    <div className="landing">
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="eyebrow">Order tracking, conversational</span>
            <h1 className="hero__title">
              Ask where an order is.
              <br />
              Get a straight answer.
            </h1>
            <p className="hero__subtitle">
              TrackLine is a chat assistant that sits on top of your shipment data. 
            </p>
            <div className="hero__actions">
              <Link to="/chat" className="btn btn--primary">
                Track an order
              </Link>
              <a href="#how-it-works" className="btn btn--ghost">
                See how it works
              </a>
            </div>
          </div>

          <div className="hero__panel" role="img" aria-label="Shipment progress from order placed to delivered">
            <div className="route">
              <div className="route__line">
                <div className="route__progress" />
              </div>
              {STOPS.map((stop, i) => (
                <div className={`route__stop ${i <= 2 ? 'route__stop--done' : ''}`} key={stop}>
                  <span className="route__node" />
                  <span className="route__label">{stop}</span>
                </div>
              ))}
            </div>
            <div className="route__ticket">
              <span className="route__ticket-label">Current status</span>
              <span className="route__ticket-value">In transit \u2014 Pune Hub</span>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="section-title">Why a chat, not a dashboard</h2>
          <div className="features__grid">
            {FEATURES.map((f) => (
              <div className="feature-card" key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="how-it-works" id="how-it-works">
        <div className="container">
          <h2 className="section-title">How it works</h2>
          <div className="steps">
            {STEPS.map((s) => (
              <div className="step" key={s.label}>
                <span className="step__index">{s.label}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
