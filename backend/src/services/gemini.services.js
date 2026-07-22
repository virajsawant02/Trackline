import { GoogleGenAI, mcpToTool } from "@google/genai";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const ai = new GoogleGenAI({
  apiKey: "AIzaSyBd4VTybyrQjsHUWHfAHdNn2w30hG8C778" // or your key for testing
});

const transport = new StreamableHTTPClientTransport(
  new URL("http://127.0.0.1:8000/mcp")
);

const mcpClient = new Client({
  name: "Astra",
  version: "1.0.0",
});

await mcpClient.connect(transport); 

export async function askGemini({ message, history = [] }) {

  const contents = [
    ...history.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: msg.content,
        },
      ],
    })),
    {
      role: "user",
      parts: [
        {
          text: message,
        },
      ],
    },
  ];

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents,
    config: {
      tools: [mcpToTool(mcpClient)],
    },
  });

  console.log("==================== New Response =======================");
  
  console.log(JSON.stringify(response, null, 2));

  return response.text;
}