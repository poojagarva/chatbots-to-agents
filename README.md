## What is GenAI?

Generative AI creates new content, such as text, images, audio or code, based on a prompt. You ask, and it responds.

Example: "Write a description for Paneer Tikka." The model writes it, and the job is done.

## What is Agentic AI?

Agentic AI uses a model to work towards a goal. It decides what to do, uses tools, checks the results and continues until the task is done.

Example: "Get me 2 masala dosas if they're available." The agent checks the menu, checks the stock, then answers based on what it found.

AI Agents = Intelligence(LLM) + Action(Tools)

| | GenAI | Agentic AI |
| --- | --- | --- |
| Purpose | Create content | Complete a task |
| How it works | Prompt → response | Goal → act → check → repeat |
| Tools | Not required | Used to get data and take actions |

Agentic AI is built on GenAI: the LLM does the thinking, and the tools let it act.

## Chatbot vs Workflow vs Agentic AI

The main difference is **who decides the next step**.

### Chatbot

Takes a message and replies with text. It can only use what is in the conversation and what the model already knows.

```
Question → LLM → Answer
```

Example: "What is a masala dosa?"

### Workflow

Follows fixed steps written by the developer. An LLM can be used inside a step, but the order is decided by the code.

```
Question → get menu → get stock → LLM writes the answer
```

Example: every question checks the menu and then the stock, even if only the price was asked.

### Agentic AI

The model decides which tools to use, in what order, and when to stop.

```
Goal → LLM picks a tool → checks the result → picks another tool or answers
```

Example: for a price question it checks only the menu. For an order it checks the menu and the stock.

| | Chatbot | Workflow | Agentic AI |
| --- | --- | --- | --- |
| Who decides the next step | User | Code | Model |
| Uses tools | No | Yes, in a fixed order | Yes, chosen by the model |
| Predictable | Medium | High | Lower |
| Best for | Simple questions | Tasks with known steps | Tasks where the steps vary |

Use the simplest one that works. If the steps are always the same, a workflow is usually cheaper and more reliable than an agent.

## Function calling

An LLM can only generate text. It can't read live data or run code by itself. With function calling, we describe our functions to the model, and it replies with the name and arguments of the function it wants.

**The model only asks for the function. Our code runs it.**

## Tool calling

A tool is something the model can ask to use. A function is one type of tool, so "function calling" and "tool calling" are often used to mean the same thing.

Each tool has a name and a description, which help the model decide when to use it:

```js
{
  type: "function",
  name: "get_stock",
  description: "Check which menu item IDs are currently in stock.",
}
```

A tool call has two parts, linked by an ID:

| Step | Sent by | Contains |
| --- | --- | --- |
| `function_call` | Model | `id`, `name`, `arguments` |
| `function_result` | Our code | `call_id` (same as `id`), `name`, `result` |

When the model returns only a `function_call`, `output_text` is `undefined` because it hasn't answered yet.

The model can also ask for several tools in one turn. This is called parallel tool calling.

## Agent loop

One tool call is often not enough. The agent loop keeps going until the model has what it needs to answer:

```
User question
      ↓
    Model  ←──────────────┐
      ↓                   │
Tool call? ── yes → run the tool, send the result
      │
      no
      ↓
Final answer (output_text)
```

- `previous_interaction_id` keeps the conversation history between calls.
- A turn limit (5 in this project) stops the loop from running forever.

A chatbot only replies. An agent can use tools, look at the results and decide what to do next.

See [public/ask.js](public/ask.js) for the code.

