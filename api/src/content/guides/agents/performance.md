## Cost

### The price of a call

| Part               | Price                                 |
| ------------------ | ------------------------------------- |
| Input              | The normal price                      |
| Input from a cache | A fraction, often a tenth or less     |
| Output             | Several times the input price         |
| Thinking           | Like output, also if you don’t see it |

In a chat with short questions, the output decides. In an agent, it’s mostly the input, because the whole history goes along at each step.

Read the numbers from the answer of the API, and save them with each call. Guessing is always wrong.

### Why long runs get expensive

Each step reads everything before it. With 3,000 tokens at the start and 1,000 more per step:

| Steps | Input in total |
| ----- | -------------- |
| 10    | 75,000 tokens  |
| 30    | 525,000 tokens |

Three times as many steps, seven times as many tokens. The cost grows with the **square** of the steps.

```js
function totalInput(steps, start = 3000, perStep = 1000) {
  let total = 0;
  for (let step = 0; step < steps; step++) total += start + perStep * step;
  return total;
}
```

What helps, in this order:

1. Fewer steps: better tools, parallel calls.
2. Smaller tool results.
3. Prompt caching. In this example, it saves about 80% of the input cost.
4. A summary in the middle. But it breaks the cache once.

### Cheap models that cost more

|                          | Big model | Small model |
| ------------------------ | --------- | ----------- |
| Price per token          | 10        | 1           |
| Steps                    | 8         | 40          |
| Input tokens             | 52,000    | 900,000     |
| Cost per run             | 520       | 900         |
| Solved                   | 95%       | 60%         |
| Cost per **solved** task | 547       | 1,500       |

The numbers are an example, but the effect is real. Weaker models take detours, and each detour makes the history longer. Then somebody has to repair the 40% that failed.

So compare the cost per solved task, on your own evals. For single, simple calls, the small model almost always wins.

### Routing

Easy questions go to a small model, hard ones to a big one. It’s worth it if many are easy **and** you can recognize them.

- Start with rules: the kind of task is often known before. Titles go to the small model, code to the big one.
- A model as a router costs time and money too, and it makes mistakes.
- Build a **step up**: the small model tries, code checks, the big one takes over if it failed.

Test the router on its own. The expensive mistake is a hard question that looks easy, because nobody notices the bad answer.

**Caching:** two models have two caches. If you switch in the middle of a conversation, the new one starts from zero.

### Batch jobs

Send many requests at once, and get the results later, usually within 24 hours and for about half the price.

| Fits                       | Doesn’t fit                     |
| -------------------------- | ------------------------------- |
| Sort 50,000 old tickets    | A chat                          |
| Summaries for the next day | An agent that needs each answer |
| A big run of evals         | Anything with a person waiting  |

- The results can come in another order. Use your own id for each request.
- Some requests fail or expire. Collect them, and send them again.
- Batches often have their own limits, so they don’t take anything away from your users.

### Limits per user

The provider sees one key and not your users. So you count yourself, **before** each call:

```js
const spent = await spentToday(user.id);
if (spent >= user.dailyBudget) {
  return res.status(429).json({ message: 'Your limit for today is reached.' });
}
```

- Per request: the maximum length of input and output
- Per run: the steps
- Per user and day: money or tokens
- For everybody together: an emergency brake, with an alarm at 80%

If one user causes half of the bill, find out why. It can be an attack, a script in a loop, or your best customer, who needs another plan.

## Caching

### Prompt caching

The provider keeps the finished work on the **beginning** of your prompt. If the next request starts with exactly the same text, this part is cheaper and quicker.

```text
1. Tools                     always the same
2. System prompt             always the same
3. Documents                 the same for this conversation
4. Conversation so far       only grows at the end
5. New question              changes each time
```

| Typical numbers (December 2026) |                                          |
| ------------------------------- | ---------------------------------------- |
| Reading from the cache          | 10% of the input price, or less          |
| Writing into it                 | Often 25% extra                          |
| How long it lives               | Minutes, up to some hours for more money |
| Minimum length                  | About 500 to 4,000 tokens                |

The details differ by provider and model, and they change. Some need a mark in the request, others do it by themselves. The principle is the same everywhere: an equal beginning.

This is the reason why the history should only grow at the end. Who changes message 3 pays for everything after it again.

### A cache that never hits

Take two requests that follow each other, and find the **first** difference.

- The time or the date in the system prompt
- The name of the user at the top
- Tools in another order each time
- JSON whose fields change their order
- An old message that was cut or summarized
- Another model, or other settings for thinking
- The prompt is shorter than the minimum
- The next request came too late

```js
function firstDifference(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return { index: i, before: a.slice(i - 20, i), a: a.slice(i, i + 40), b: b.slice(i, i + 40) };
}
```

Save the number of cached tokens for each call, and watch the share. If it falls suddenly, somebody has changed the beginning of the prompt.

### Reusing answers

A **semantic cache** compares the new question with old ones and returns the old answer if they’re similar enough. It saves the whole call.

The danger is in the word “similar”:

| New question               | Old question                | Same answer?    |
| -------------------------- | --------------------------- | --------------- |
| “Opening hours?”           | “When are you open?”        | Yes             |
| “Cancel my order”          | “Can I cancel an order?”    | No              |
| “Is the red one in stock?” | “Is the blue one in stock?” | No              |
| “Where is my package?”     | The same, from another user | **No, private** |

Use it only for general questions with one answer for everybody. Let the entries expire, and delete them when the source changes. Try a list of fixed answers for the most common questions first. It’s simpler, and somebody has checked them.

## Waiting time

### First token and last token

|                     | Time to the first token | Time until the end |
| ------------------- | ----------------------- | ------------------ |
| A long input        | Longer                  | A bit longer       |
| The input is cached | Shorter                 | A bit shorter      |
| Much thinking       | Much longer             | Longer             |
| A long answer       | No effect               | Much longer        |
| A smaller model     | Shorter                 | Shorter            |

For a chat, the first number counts: people accept a long answer if it starts soon. For JSON that your code waits for, only the second one counts. There, a shorter output is the best lever: leave out fields that nobody needs.

Look at the slowest 5% too, not only at the average.

### A faster agent

Open a trace and see where the two minutes go.

| You see                              | Then                              |
| ------------------------------------ | --------------------------------- |
| Many small steps in a row            | One tool for the whole task       |
| Independent calls, one after another | Parallel calls                    |
| A tool takes 8 seconds               | An index, a cache, a timeout      |
| Long thinking before easy steps      | Less thinking, or a smaller model |
| A long start at each step            | Prompt caching, a shorter history |

Fewer steps is the biggest lever, because each step is a full call.

Then make the waiting easier: show what the agent is doing, show parts of the result early, and let the user do something else. Two minutes with visible progress feel shorter than 40 seconds with a spinner.

### How much thinking

More thinking costs time and money, and from some point on, it brings nothing.

| Setting | Quality | Cost | Time |
| ------- | ------- | ---- | ---- |
| Low     | 81%     | 1    | 4 s  |
| Medium  | 90%     | 2.2  | 11 s |
| High    | 91%     | 5    | 30 s |

In this example, medium is the right choice. Your numbers will be different, so measure with your own evals, and run each setting several times.

Different steps may need different settings: little for sorting, much for a plan. But on some models, a change in the middle of a conversation breaks the cache.

### Rush hour

Limits usually count requests **and** tokens per minute. Calculate the peak:

```text
500 users × 8,000 tokens = 4,000,000 tokens in the first minute
```

If your limit is 1 million, the rest must wait. Plan how:

1. A **queue**, with people before background jobs.
2. The user sees that it takes a moment.
3. Shorter prompts. At some providers, cached tokens count less or not at all.
4. Move what can wait into the night or into a batch.
5. Ask for a higher limit weeks before, not at 9 a.m.

Test it with a load test against a fake model that answers slowly. Then you find the weak points of your own app without paying for tokens.

## Search

### How many chunks

| Chunks of 500 tokens | Tokens per question | Is the right one there? |
| -------------------- | ------------------- | ----------------------- |
| 5                    | 2,500               | Often                   |
| 20                   | 10,000              | A bit more often        |

Four times the cost for a bit more chance, and 19 wrong passages that distract. At some point, the answers get worse again.

Try 3, 5, 10 and 20 with your evals. If the right passage is often at place 12, don’t send 20. Improve the order with a reranker.

### Approximate search

An exact search compares the question with **every** vector. For 10,000 that’s fine, for 10 million it isn’t.

**HNSW** connects each vector with its neighbors. The search starts somewhere and walks to closer and closer ones. It can miss a good hit, because it doesn’t look everywhere.

| Setting in pgvector    | More of it means                             |
| ---------------------- | -------------------------------------------- |
| `hnsw.ef_search`       | Better hits, slower search (default 40)      |
| `m`, `ef_construction` | A better index, more memory, longer to build |

Measure **recall**: search 100 questions exactly and with the index, and compare the hits. An index that finds 95% of them in 5 ms is usually better than 100% in 2 seconds.

With few vectors, leave the index out. Exact search is simpler and misses nothing.

### Millions of vectors

Ten million vectors with 1,536 dimensions:

| Stored as                    | Memory |
| ---------------------------- | ------ |
| 4 bytes per number           | 61 GB  |
| 2 bytes (`halfvec`)          | 31 GB  |
| 1 bit (binary)               | 2 GB   |
| 4 bytes, only 256 dimensions | 10 GB  |

The index comes on top. The trick for the small ones: search roughly, then sort exactly.

1. Take 100 hits with the small version, which is in memory.
2. Read the exact vectors of these 100 from the disk.
3. Sort them, and keep the best 10.

Shorter vectors only work if the embedding model was made for it. And ask first if you need all ten million: old versions and duplicates can go.

## Your own model

### API or own server

A GPU costs the same per hour, busy or not. An API costs only what you use.

| For an API               | For your own server           |
| ------------------------ | ----------------------------- |
| Little or uneven load    | High load around the clock    |
| You need the best models | An open model is good enough  |
| A small team             | People who know how to run it |
| A quick start            | Data must not leave the house |

The hidden costs: somebody on call, updates, a second server for failures, and hardware for the peak that is bored at night.

A calculation: your server costs 2,000 a month. If the same open model costs 0.30 per million tokens at an API, you need more than 6 billion tokens a month until it pays off. Open models are also offered as an API. That’s often the best middle way.

### Memory for a model

Parameters × bytes per parameter. For 27 billion parameters:

| Precision | Memory for the model |
| --------- | -------------------- |
| 16 bit    | 54 GB                |
| 8 bit     | 27 GB                |
| 4 bit     | About 14 GB          |

On top comes the **KV cache**, the memory for the context. It grows with the length of the text and with each parallel request. So a 4-bit version really takes 17 GB and more, and fits on a card with 24 GB.

If it doesn’t fit, a part runs on the processor, and everything gets many times slower. A shorter context is then better than a slower model.

**Quantization** rounds the parameters. 8 bit is hardly noticeable, 4 bit costs a little quality, and below that it gets worse quickly. Test it on your own tasks.

## Watching

### Numbers that matter

| Number                            | Tells you                        |
| --------------------------------- | -------------------------------- |
| Cost per run, and per solved task | Is it worth it?                  |
| Time, average and slowest 5%      | Who is waiting too long?         |
| Steps per run                     | Is the agent running in circles? |
| Failed tool calls, per tool       | Which tool is broken or unclear? |
| Share of cached tokens            | Is the cache working?            |
| Handovers and stopped runs        | Where does it fail?              |
| A sample of judged answers        | Is the quality falling?          |

**Wakes you up at night:** many runs fail, the cost per hour explodes, or the agent tries something forbidden.

**Can wait until morning:** the quality falls slowly, one tool got slower.

An agent can fail without any error: status 200, a polite answer, and it’s wrong. That’s why a sample of the answers belongs to the numbers.

### Suddenly more expensive

Split the cost until you find the part that changed:

```text
cost = runs × steps per run × tokens per step × price per token
```

| What grew       | Common reasons                                           |
| --------------- | -------------------------------------------------------- |
| Runs            | More users, a script, retries                            |
| Steps per run   | A tool fails, a new tool confuses, another model version |
| Tokens per step | A tool returns more, longer documents, more tools        |
| Price per token | The cache no longer hits, more thinking                  |

Then put a trace from before next to one from today. If you pinned the model version and save the versions of prompt and tools, you find it in minutes.

“Nobody changed anything” usually means: nobody changed the **prompt**. But the data, the tools, the users and the model can all change without you.

## Check yourself

Say the answer out loud, then open it.

- You put the current time at the top of the system prompt. What does that cost you?

  The whole cache. The beginning is different in each request. Put it at the end.

- An agent costs 0.40 per run and solves half of the cases. What does a solved case cost?

  At least 0.80, plus the work of people on the failed half.

- The average answer takes 3 seconds, but users complain. What do you look at?

  The slowest 5%. The average hides those who wait for 40 seconds.

- A vector search with a filter returns only 4 hits, although you asked for 20. Why?

  The index picked its candidates first, and the filter removed most of them afterwards.

- You have a card with 24 GB. Does a model with 70 billion parameters fit?

  Not really. Even with 4 bits it needs about 35 GB, without the context.
