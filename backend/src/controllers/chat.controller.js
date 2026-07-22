import { askGemini } from "../services/gemini.services.js";

const conversations = {};

export const chatController = async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!conversations[sessionId]) {
      conversations[sessionId] = [];
    }

    conversations[sessionId].push({
      role: "user",
      content: message,
    });

    const history = conversations[sessionId];

    const answer = await askGemini({
      message,
      history,
    });

    conversations[sessionId].push({
      role: "assistant",
      content: answer,
    });

    return res.json({
      success: true,
      answer,
      history,
    });

  } catch (error) {

    console.error("========== CHAT ERROR ==========");
    console.error(error);
    console.error("===============================");

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};