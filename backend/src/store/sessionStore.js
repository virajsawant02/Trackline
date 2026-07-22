const sessions = new Map();

export function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, { history: [], createdAt: Date.now() });
  }
  return sessions.get(sessionId);
}

export function appendMessage(sessionId, role, content) {
  const session = getSession(sessionId);
  session.history.push({ role, content, timestamp: Date.now() });
  return session;
}