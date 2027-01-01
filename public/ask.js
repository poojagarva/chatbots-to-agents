import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { getMenu } from "./menu.js";
import { getStock } from "./stock.js";

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

const tools = [
  {
    type: "function",
    name: "get_menu",
    description: "Get the full restaurant menu with IDs, names, and prices.",
  },
  {
    type: "function",
    name: "get_stock",
    description: "Check which menu item IDs are currently in stock.",
  },
];

// Map tool names directly to your local functions
const toolHandlers = {
  get_menu: getMenu,
  get_stock: getStock,
};

const userQuestion =
  process.argv[2] ||
  "I want to order 20 paneer tikka, if its not available, please order 1 margherita pizza?";

const config = {
  model: "gemini-3.5-flash-lite",
  system_instruction: `You are a restaurant menu assistant. Use get_menu for items and prices, and get_stock for availability. Answer ONLY from the tool results. Use item IDs only to match menu items with their stock; never mention IDs in your reply. Refer to items by name. Prices are in INR (₹). If an item is not on the menu, say "Sorry, that item is not on our menu."`,
  tools,
};

async function main() {
  let interaction = await ai.interactions.create({
    ...config,
    input: userQuestion,
    
  });

  for (let turn = 0; turn < 5; turn++) {
    const calls = interaction.steps.filter((s) => s.type === "function_call");
    if (calls.length === 0) break; // no more tools needed: we have the answer

    const results = calls.map((call) => {
      const handler = toolHandlers[call.name];
      const result = handler
        ? handler(call.arguments)
        : { error: `Unknown tool: ${call.name}` };
      return {
        type: "function_result",
        call_id: call.id, // links the result to the request
        name: call.name,
        result: JSON.stringify(result),
      };
    });

    interaction = await ai.interactions.create({
      ...config,
      previous_interaction_id: interaction.id, // keeps the conversation history
      input: results,
    });
  }
  console.log(interaction.output_text);
}

await main();
