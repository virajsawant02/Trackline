import axios from 'axios';
import { MCP_SERVER_URL } from '../config/env.js';

export async function sendToMcpServer(message, sessionId, history) {
  try {
    const response = await axios.post(`${MCP_SERVER_URL}/chat`, {
      message,
      sessionId,
      history,
    }, { timeout: 10000 });

    return response.data;
  } catch (err) {
    console.warn('MCP server unreachable, using mock response:', err.message);
    return {
      reply: `(mock) Got your message: "${message}". MCP server not connected yet.`,
      toolCalls: [],
    };
  }
}