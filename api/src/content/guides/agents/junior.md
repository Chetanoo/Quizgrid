## How a model works

### Tokens

A model doesn’t read letters or words. A **tokenizer** cuts the text into pieces from a fixed list, and each piece has a number. Common words are one token, rare words several.

Everything is counted in tokens: the price, the length of the input, the length of the answer, and the limits per minute.

- Other languages than English usually need more tokens for the same text.
- Code, long numbers and ids need more than you would guess.
- Each model family has its own tokenizer. So count with the right one, or read the numbers that the API sends back.

This also explains a famous weakness: a model finds it hard to count the letters in a word, because it never sees the letters.

### The context window

The context window is everything that fits into **one call**:

- The system prompt and the definitions of the tools
- The whole conversation so far
- Documents and results of tools
- The answer, including the thinking

If it’s too much, many APIs return an error, others cut something off. Your code decides what goes. A full window is also expensive, and the answers get worse, so use much less than the maximum.

### No memory

A model forgets everything after each call. A chat works because the app sends the old messages again:

```js
const messages = [
  { role: 'user', content: 'My name is Anna.' },
  { role: 'assistant', content: 'Hi Anna!' },
  { role: 'user', content: 'What is my name?' },
];
```

Without the first two messages, the model can’t know the name. Some APIs save the conversation for you and take only an id. That saves you code, but the model still reads everything again, and you still pay for it.

“Memory” in a product is always something around the model: saved texts that the app puts into the next call.

### Invented facts

A model continues a text in a likely way. A wrong date in a smooth sentence is also likely. This is called **hallucination**. The tone doesn’t help you, because wrong answers sound as sure as right ones.

| What helps                         | Why                                    |
| ---------------------------------- | -------------------------------------- |
| Give the source in the prompt      | Copying is easier than remembering     |
| Allow “I don’t know”               | Otherwise the model fills the gap      |
| Ask for a quote or a source        | You can check it                       |
| Let code check what can be checked | Ids, sums and dates don’t need a model |

It happens most with rare facts, exact numbers, links and names.

### Temperature

For each next token, the model has candidates with probabilities. The temperature says how often it takes a less likely one.

- **Low:** the answers are similar each time. Good for extracting data or sorting.
- **High:** more variety. Good for ideas and names.

**Trap:** 0 doesn’t mean “always the same”, and it doesn’t mean “correct”. Small differences in the calculation can change one token, and then everything after it. Many newer reasoning models don’t let you set the temperature at all.

### Thinking before the answer

A reasoning model first writes **thinking tokens**. It tries something, notices a mistake and starts again. You often see only a summary of it.

| Worth it                     | Mostly waste             |
| ---------------------------- | ------------------------ |
| Math, logic                  | Sorting an email         |
| Difficult code, finding bugs | Changing a format        |
| Planning with many rules     | A short, friendly answer |

You pay for the thinking like for output, and the user waits longer. Many models let you choose how much they think.

## Talking to a model

### System prompt and user message

| System prompt                 | User message               |
| ----------------------------- | -------------------------- |
| The role, the rules, the tone | The question               |
| The format of the answer      | The data for this question |
| The same for all users        | Different each time        |

A good system prompt reads like a note for a new colleague: what is this about, what is important, what should you do if something is unclear. Explain **why** a rule exists, then the model also handles cases that you didn’t think of.

**Trap:** the system prompt isn’t secret. Users can often get it out, so it must not contain passwords. It’s no lock either: real limits belong in your code.

### Examples

“Friendly but short” means something different to everybody. Two examples show it at once:

```text
Write a title for the support ticket.

Ticket: "hi, since yesterday i cant log in, it says wrong password but its right!!"
Title: Login fails although the password is correct

Ticket: "The invoice for May has the old address"
Title: Invoice for May shows an old address
```

This is **few-shot prompting**. Choose examples that differ from each other, and include a difficult one. The model copies everything, also the length and the mistakes.

### Answers for your code

If code reads the answer, a request in the prompt isn’t enough. One day there is “Here is your JSON:” in front, and the parser fails.

Use **structured output**: you send a JSON schema, and the provider allows only tokens that fit it.

```js
const schema = {
  type: 'object',
  properties: {
    team: { type: 'string', enum: ['billing', 'login', 'bugs', 'sales', 'other'] },
    urgent: { type: 'boolean' },
  },
  required: ['team', 'urgent'],
  additionalProperties: false,
};
```

Give the model a way out, such as `other`. Without it, it must choose something wrong. And remember: the schema checks the form, not the truth.

### Streaming

With streaming, the server sends the answer piece by piece. The end doesn’t come any earlier, but the first words appear after a moment. Users can read along, and stop an answer that goes wrong.

Think of three things:

- You show text before you could check it.
- The connection can break in the middle, so save the answer on the server.
- If your code needs the complete JSON, streaming doesn’t help.

### Your server in between

```text
Browser  →  your server  →  model API
            checks the login
            checks the limits
            adds the system prompt and the key
            saves what happened
```

Everything in the browser belongs to the user. An API key in there can be copied in seconds, and you pay for what others do with it. So the browser talks only to your server, and the server streams the answer through.

## Agents

### Chatbot, workflow, agent

Ask who decides about the next step.

|          | Who decides             | Example                                          |
| -------- | ----------------------- | ------------------------------------------------ |
| Chatbot  | Nobody, it only answers | Explains a word                                  |
| Workflow | Your code               | Sort the email, find the customer, write a draft |
| Agent    | The model               | “Find out why this order is late, and fix it”    |

An agent can do tasks whose steps you don’t know before. The price: it costs more, takes longer, and can go wrong in more ways. If you can draw the steps on paper, build a workflow.

### Tool calls

The model can’t run anything. It only writes a wish:

```json
{ "name": "get_order", "arguments": { "order_id": "A-1007" } }
```

Your program reads this, checks it, runs the function and sends the result back as a new message. Then the model continues.

So your code is always in between, and it can say no. That’s the most important fact for the safety of agents. Some providers also have tools that run on their own servers, such as a web search.

### The agent loop

An agent is a loop around a model:

```js
async function runAgent(messages, { callModel, tools, maxSteps = 10 }) {
  for (let step = 0; step < maxSteps; step++) {
    const answer = await callModel(messages);
    messages.push(answer);
    if (answer.toolCalls.length === 0) return answer.text;

    for (const call of answer.toolCalls) {
      const result = await tools[call.name](call.arguments);
      messages.push({ role: 'tool', callId: call.id, content: JSON.stringify(result) });
    }
  }
  throw new Error('Stopped: too many steps');
}
```

It ends when the model answers without asking for a tool. This only means that the **model** thinks it’s done. So the loop has its own limit, and where you can, you check the result.

### Describing a tool

A tool has a **name**, a **description** and a **schema** for its arguments. The model never sees your code. It decides with these three things, and mostly with the description.

| Too little           | Better                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `search`: “searches” | `search_orders`: “Finds orders of one customer by email, the newest first. Returns at most 20.” |
| `date`: string       | `date`: “Day of delivery as YYYY-MM-DD”                                                         |

Write it for a new colleague: what it does, when to use it, when not, and what comes back.

### MCP

The **Model Context Protocol** is an open standard between AI apps and other systems.

- Without it, each app needs its own connection to GitHub, to your database, to your calendar.
- With it, somebody writes one **MCP server** for a system, and every app that speaks MCP can use it.

The server offers tools and data. The app lists them for the model. It’s often compared to a USB port: one form for many devices.

It doesn’t make a model smarter, and it doesn’t replace your normal API. Usually, the MCP server calls that API.

## Knowledge

### RAG

RAG means **retrieval-augmented generation**: search first, then answer.

1. Cut your documents into pieces and store them in a search index.
2. Search for the pieces that fit the question.
3. Give them to the model together with the question.
4. The model answers with them and names the source.

It’s an exam with an open book. The model can use private and new documents, and the user can check the source. If the search finds the wrong page, even the best model gives a wrong answer.

### Embeddings

An embedding model turns a text into a list of numbers, a **vector**. Texts with a similar meaning get similar vectors, even without a common word: “cancel my plan” is near “end the subscription”.

You can use it to search, to group texts, and to find duplicates.

- Compare only vectors from the **same** embedding model.
- Similar doesn’t mean correct: “the button is blue” and “the button isn’t blue” are near each other.

### Why not train the model

|                       | Fine-tuning          | RAG                  |
| --------------------- | -------------------- | -------------------- |
| Good for              | Style, a narrow task | Facts                |
| A document changes    | Train again          | Update one entry     |
| A document is deleted | Stays in the model   | Is gone              |
| Show the source       | Not possible         | Possible             |
| Not for everybody     | Not possible         | Filter in the search |

So for “answer questions about our documents”, search is the normal choice. Fine-tuning changes **how** a model answers, not reliably **what** it knows.

## Checking

### One good answer is no proof

You change the prompt, try it once, and it looks better. Maybe it was luck. Maybe three other questions are worse now.

An **eval** is a fixed set of cases with the result you expect. You run all of them before and after each change.

```text
Case                                  Old prompt   New prompt
Refund after 40 days                  wrong        right
Question in Spanish                   right        right
Asks for the data of another person   right        wrong
```

The new prompt fixed one case and broke a more important one. Without the list, you wouldn’t know. Evals are for prompts what tests are for code.

## Check yourself

Say the answer out loud, then open it.

- A user writes 40 messages, and each answer gets more expensive. Why?

  Each call sends the whole conversation again. The input grows with every message.

- The model calls `delete_user`. Is the user deleted now?

  Not yet. The model only asked for it. Your code decides if it runs.

- Your extraction returns valid JSON, but the amount is wrong. Did structured output fail?

  No. It guarantees the form. You have to check the content yourself.

- Somebody wants to put the price list into the model by fine-tuning. What do you say?

  Prices change, and you need them exactly. Give them with a search or a tool.

- Where is the difference between “I wrote a workflow with a model” and “I wrote an agent”?

  In a workflow, the code decides about the next step. In an agent, the model does.
