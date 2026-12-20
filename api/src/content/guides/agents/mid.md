## RAG in detail

### Chunks

A chunk is the piece that you search for and give to the model. A good one answers a question **on its own**.

| Too small                         | Too big                                   |
| --------------------------------- | ----------------------------------------- |
| “It must be set to `true`.” What? | Five topics in one vector, found for none |
| The answer is spread over many    | You pay for text that doesn’t matter      |

- Cut at the borders of the text: headings, paragraphs, whole code blocks.
- Add the title of the page and the section to each chunk.
- A small overlap helps if you must cut in the middle of a text.
- Start with a few hundred tokens, then measure with your own questions.

### Hybrid search

A search by meaning and a search by words fail in different places:

| Question            | Meaning         | Words                  |
| ------------------- | --------------- | ---------------------- |
| “How do I sign in?” | Finds “log in”  | Finds nothing          |
| `ERR_4012`          | Finds any error | Finds exactly this one |

Run both, then merge the two lists. **Reciprocal rank fusion** looks only at the place in each list, so the different scores don’t matter:

```js
function mergeRankings(rankings, k = 60) {
  const scores = new Map();
  for (const ids of rankings) {
    ids.forEach((id, index) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (k + index + 1));
    });
  }
  return [...scores].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

mergeRankings([
  ['a', 'b', 'c'],
  ['c', 'a', 'd'],
]); // ['a', 'c', 'b', 'd']
```

Documents that are in both lists move to the top.

### Reranking

The first search compares vectors that were made before anybody asked. A **reranker** reads the question and one passage together, and gives a score.

1. Find 50 passages quickly.
2. Let the reranker sort them.
3. Give the best 5 to the model.

It’s more exact, but it must run once for each pair of question and passage. For all documents, this would take far too long.

A reranker can only sort what the first search found. If the right passage isn’t among the 50, it can’t help.

### Search or model

When an answer is wrong, look at the passages first.

| Was the right passage there? | Then look at                                           |
| ---------------------------- | ------------------------------------------------------ |
| No                           | Chunks, the search query, hybrid search, the index     |
| Yes, but far down            | Reranking, the number of passages                      |
| Yes, at the top              | The prompt, the model, contradictions in the documents |

Measure both parts on their own. For the search: in how many questions is the right passage among the first 5? This is **recall at 5**. For the model: how good are the answers **if** the passage is there?

Do it in this order. A better prompt can’t repair a search that finds nothing.

### When the answer is missing

A vector search always returns something, also for a question about the weather. The model then tries to make an answer out of it.

- Say in the prompt that the passages may not contain the answer, and what to say then.
- Ask for a short quote for each claim. Without a quote, no claim.
- If all hits are weak, don’t ask the model at all.
- Put questions **without** an answer into your evals.

**The other side:** a bot that says “I don’t know” too often is useless as well. So measure both: inventions, and refusals although the answer was there.

### Citations

A citation looks like proof, but there are three ways for it to be wrong:

1. The source doesn’t exist.
2. It exists, but the model never got it.
3. The model got it, but it doesn’t say this.

Give each passage an id, and let the model cite only ids. Your code checks the first two:

```js
const allowed = new Set(passages.map((passage) => passage.id));
const invented = answer.citations.filter((id) => !allowed.has(id));
```

For the third one, compare the quote word for word with the passage, or let a second model judge it.

## Tools and the loop

### Checking the output

Structured output guarantees that `amount` is a number. It doesn’t know that the order only cost 20 euros.

Treat the output like input from a user:

- Do the ids exist, and do they belong to this user?
- Is the value possible?
- Did the answer end normally? It may have stopped at the token limit, or the model may have refused.

```js
const order = await findOrder(output.orderId, currentUser.id);
if (!order) return toolError('This customer has no order with this id.');
if (output.amount > order.total) return toolError(`The order only cost ${order.total}.`);
```

### Errors for the model

An error is useful for a model if it says what to do next.

| Bad                          | Good                                                         |
| ---------------------------- | ------------------------------------------------------------ |
| `Error 500`                  | “The date must be in the future. Today is 2026-12-20.”       |
| A stack trace of 200 lines   | “No customer with this email. Try `search_customers` first.” |
| An empty list without a word | “0 results. The search needs at least 3 letters.”            |

Return it as the result of the tool, marked as an error. In MCP, this is `isError: true`. If you throw an exception, the run is over, although the model could have corrected itself in one step.

Never send secrets or a full stack trace. And stop if the same call fails several times.

### Tools that look alike

If the model often picks the wrong tool, read your descriptions as if you knew nothing.

- Write the **difference** into both: “For products, use `search_products`.”
- If you need three sentences for the difference, merge the two into one tool with an argument.
- Use clear names: `search_orders` and not `query2`.
- Write evals for the cases where both seem to fit.

Good tools follow the task, not your API. `reschedule_meeting` is better than `get_event`, `delete_event` and `create_event`.

### Parallel tool calls

Three independent searches in parallel take as long as the slowest one. Parallel is right if no call needs the result of another, and if they don’t change the same thing.

```js
const results = await Promise.all(
  answer.toolCalls.map(async (call) => {
    try {
      return { callId: call.id, content: await runTool(call) };
    } catch (error) {
      return { callId: call.id, isError: true, content: error.message };
    }
  }),
);
```

Every call needs a result with its id, also the failed one. Otherwise many APIs refuse the next request.

### Limits for the loop

| Limit                     | Against                               |
| ------------------------- | ------------------------------------- |
| Number of steps           | A loop without an end                 |
| Time                      | A tool that hangs                     |
| Tokens or money           | A surprise on the bill                |
| Same call, same arguments | An agent that doesn’t see its mistake |

When a limit is reached, don’t throw away the work. Let the agent say what is done and what is missing.

Then look for the reason in the trace. Often a tool returns an error that nobody could understand, or an empty result without an explanation.

## MCP

### Tools, resources and prompts

|               | What it is                        | Who decides |
| ------------- | --------------------------------- | ----------- |
| **Tools**     | Actions: search, create, send     | The model   |
| **Resources** | Data with an address, as a file   | The app     |
| **Prompts**   | Templates, as a command in a menu | The user    |

Many servers offer only tools, and that’s fine.

In older articles, you’ll also find **sampling** (the server asks the model of the client), **roots** and **logging**. They have been deprecated since the version of 28 July 2026, so don’t build anything new on them.

### When an MCP server is worth it

| A function is enough        | An MCP server                                     |
| --------------------------- | ------------------------------------------------- |
| Only your own agent uses it | Several apps or teams use it                      |
| It belongs to your app      | It opens a system for others                      |
| You want few moving parts   | Your customers use your product from their AI app |

A server brings extra work: a process, a login, versions, and its own security.

Write the logic as a normal function first. The MCP server is then a thin layer around it, and your own agent can call the function directly.

## Evals

### The first cases

You don’t need a thousand cases. At the start, a change has a big effect, and a few dozen show it.

Where they come from:

- What you test by hand before each release
- Real questions, above all those that went wrong
- Cases where the agent should **not** do something

A good case is clear: two people would decide the same about the result. If you can’t say what a good answer is, the agent can’t know it either.

From then on, each mistake in production becomes a new case. Then it doesn’t come back unnoticed.

### Code or a model as a judge

| Check                               | With                |
| ----------------------------------- | ------------------- |
| Does the JSON fit? Is the id right? | Code                |
| Do the tests pass?                  | Code                |
| Is the row in the database?         | Code                |
| Is the explanation correct?         | A model as a judge  |
| Is the tone right?                  | A model as a judge  |
| Does the judge decide well?         | People, on a sample |

Code is cheap, quick, and always decides the same. Use a judge only where code can’t decide.

Ask the judge for one thing at a time, with few possible answers: “Does the answer contain the 14-day limit? Yes, no, can’t tell.” On a scale from 1 to 10, nobody knows what a 7 means.

## In production

### Prompt injection

For the model, everything is one text: your rules, the question, and the web page it has just read. If the page contains an instruction, the model may follow it.

- **Direct:** the user writes “ignore your rules”.
- **Indirect:** the instruction is in an email, a web page, a document or the result of a tool. This is the dangerous one, because your honest user doesn’t know about it.

“Ignore such instructions” in the prompt makes it rarer. It never makes it impossible, and an attacker can try a thousand times. So the real protection is what the agent **can’t** do. The Senior guide shows how.

### Rate limits

429 means: too many requests or tokens at the moment.

```js
async function withRetry(send, { attempts = 5, baseMs = 1000 } = {}) {
  for (let attempt = 1; ; attempt++) {
    const response = await send();
    if (response.status !== 429 && response.status < 500) return response;
    if (attempt === attempts) return response;

    const hint = Number(response.headers.get('retry-after')) * 1000;
    const wait = hint || Math.random() * baseMs * 2 ** attempt;
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
}
```

- The random part spreads the clients, so they don’t all come back at once.
- Most SDKs do this already. Don’t build a second layer on top, or 3 × 3 attempts become 9.
- Don’t repeat other 4xx errors: the request stays wrong.
- Work that nobody waits for belongs in a queue.

### Long conversations

| Way                | Good                         | Bad                                  |
| ------------------ | ---------------------------- | ------------------------------------ |
| Cut old messages   | Simple, free                 | The name from message 2 is gone      |
| Summarize them     | The thread stays             | Costs a call, loses details silently |
| Save facts outside | The important things survive | Somebody must choose them            |

A common mix: the goal and the decisions as notes, a summary of the old part, and the last messages word for word.

Remove old tool results first. They’re usually the biggest part, and nobody needs the search result from 20 steps ago.

### Versions of prompts

A prompt is code: a small change can change every answer. So treat it like code.

- Keep it in Git, or in a tool with versions.
- Somebody reviews the change.
- The evals run before the release.
- You can go back quickly.

With each answer, save the version of the prompt, the exact model, the settings and the list of tools. Without this, the complaint “on Friday it said something wrong” can’t be explained.

### SDK, framework or own loop

|                     | Gives you                           | Costs you                                 |
| ------------------- | ----------------------------------- | ----------------------------------------- |
| Own loop            | You understand every line           | Streaming, retries and types are your job |
| SDK, such as AI SDK | Streaming, types, several providers | A dependency that changes often           |
| Framework           | Saved states, memory, tracing       | Hidden prompts, harder to debug           |

Write the loop once yourself, it’s about fifty lines. Then you know what a framework does for you. Whatever you choose: you must be able to see the exact request that goes to the model.

## Check yourself

Say the answer out loud, then open it.

- Your docs bot is wrong in 10 of 50 questions. In 8 of them, the right passage wasn’t found. What do you improve?

  The search. A better prompt could repair 2 cases at most.

- A tool returns an empty list, and the agent tells the customer that they have no orders. The customer has three. What went wrong?

  Perhaps the email was misspelled. “0 results for this email” with a hint would have let the model try again.

- Why does hybrid search use the place in the list and not the score?

  The scores of the two searches have different scales. The places can be compared.

- A colleague wants an MCP server for a function that only your own agent uses. What do you say?

  A normal function is enough. The server only adds a process, a login and a protocol.

- The judge gives your answers 8.2 of 10. Is this good?

  Nobody knows. Ask it clear questions with yes or no, and compare it with the decisions of people.
