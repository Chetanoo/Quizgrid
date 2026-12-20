## Choosing the shape

### Call, workflow or agent

Start with the simplest thing, and go on only if measurements force you to.

| Task                                       | Shape                           |
| ------------------------------------------ | ------------------------------- |
| Sort an email to one of five teams         | One call with structured output |
| Find the customer, write a draft, check it | Workflow                        |
| “Find out why this order is late”          | Agent                           |

An agent is right if three things are true: you can’t know the steps before, mistakes can be noticed and undone, and the result is worth the cost.

In an interview, the good answer is often “this doesn’t need an agent”.

### Five patterns

| Pattern                   | Problem                                     | Example                               |
| ------------------------- | ------------------------------------------- | ------------------------------------- |
| Chain                     | The steps are known                         | Outline, then text, then translation  |
| Router                    | Different kinds of input                    | Refund, technical question, complaint |
| Parallel                  | Independent parts, or several opinions      | Check code for security and for speed |
| Orchestrator with workers | The parts are known only after a first look | Change something in many files        |
| Writer with reviewer      | Clear criteria, and a second round helps    | A translation with fixed terms        |

Between two steps of a chain, put a check in code. It stops bad results early.

A reviewer without clear criteria only finds matters of taste, and the two go around in circles. So set a maximum of rounds.

### One agent or several

Several agents sound like a team. But they don’t share their context, and what isn’t in the handover is lost.

| Several agents are good for            | One agent is better for         |
| -------------------------------------- | ------------------------------- |
| Many independent questions at once     | One connected piece of work     |
| Separate rights: one reads, one writes | Steps that depend on each other |
| A review with fresh eyes               | Small tasks                     |

The price: many more tokens, longer searches for errors, and contradictions between the agents.

Don’t split by job titles such as “the architect” and “the tester”. Split by **context**: what must one of them know that the others don’t need?

### Prompt, RAG or fine-tuning

Ask what is missing.

| Missing                           | Solution      | A change takes |
| --------------------------------- | ------------- | -------------- |
| Clear instructions                | Prompt        | Minutes        |
| Facts, private or new             | RAG or a tool | Hours          |
| A fixed behavior at a large scale | Fine-tuning   | Days and more  |

Try them in this order. Fine-tuning needs hundreds of good examples, your own evals, and a new training for each new base model. A common good reason: a small, cheap model should do one narrow task as well as a big one.

They can be combined. Fine-tuning for the style doesn’t replace the search for facts.

### Where knowledge belongs

| Place                                 | For                             | When is it loaded?                           |
| ------------------------------------- | ------------------------------- | -------------------------------------------- |
| Instruction file, such as `AGENTS.md` | Short rules that always count   | In each session                              |
| Skill                                 | A guide for one kind of task    | Its description always, the rest when needed |
| Tool                                  | Actions and live data           | The definition, usually always               |
| Subagent                              | Separate work with much reading | In its own context                           |
| Code, a hook, a test                  | What must **never** be broken   | Not in the context at all                    |

The most common mistake is an instruction file with 500 lines. Everything in it costs attention in each session. Ask for each line: would the agent do it wrong without it?

“Never commit secrets” belongs in a check, not in a text.

## Answers from documents

### A docs bot from question to answer

1. **Understand.** Turn “and how do I change that?” into a full question, with the help of the conversation.
2. **Search.** By meaning and by words, only in documents this user may read.
3. **Sort.** A reranker brings the best few to the top.
4. **Answer.** Only from these passages, with sources, or “I don’t know”.
5. **Check.** Were the cited passages really among the hits?
6. **Save.** The trace and the feedback.

In front of it is a second process that keeps the index current.

Build it in this order: first a set of questions with the right passage, then the search, then the answers. Without the set, you don’t know if an idea helps. A useful comparison for an interview is the result **without** RAG: it shows what the search really brings.

### A fresh index

The index is a copy. For each chunk, save:

```sql
create table chunks (
  id           bigint generated always as identity primary key,
  document_id  bigint not null references documents (id) on delete cascade,
  position     integer not null,
  content      text not null,
  content_hash text not null,
  model        text not null, -- the embedding model
  unique (document_id, position)
);
```

- **Changed:** compare the hash, and calculate only the new vectors.
- **Deleted:** the chunks must go too. Here `on delete cascade` does it.
- **New embedding model or other chunks:** build a second index next to the old one, test it, switch. Old and new vectors can’t be compared.

Compare the index with the source regularly. A missed event otherwise stays unnoticed for months.

### Documents with permissions

What the model has read, it can tell. No prompt changes that. So the filter belongs **into the search**:

```sql
select c.id, c.content
from chunks c
join document_access a on a.document_id = c.document_id
where a.group_id = any ($1) -- the groups of the user, from the login
limit 20;
```

- The groups come from the login, never from the model.
- Rights change. If you copy them into the index, you must update them there too.
- A cache for answers must be separate for each set of rights.
- Titles and file names can be secrets too: “Layoffs 2027.pdf”.

### Where the vectors live

|                       | Postgres with `pgvector`         | Special vector database   |
| --------------------- | -------------------------------- | ------------------------- |
| Text, rights, vectors | In one place, in one transaction | A copy that you must sync |
| Filters               | Normal SQL                       | Its own language          |
| Operation             | You have it already              | One more system           |
| Very many vectors     | Gets difficult                   | Made for it               |

Start with Postgres if you have it. Most projects stay below some millions of vectors. Change when you have measured a limit, not before.

**Trap:** a vector index first searches and then filters. If only 10% of the rows fit the filter, of 40 candidates about 4 are left. In pgvector, `hnsw.iterative_scan` helps, or an index for just this part of the data.

## Connections

### MCP without sessions

Before, client and server agreed on a session at the beginning, and all requests had to find the same server. Since the version of **28 July 2026**, MCP is stateless:

- No `initialize`, no session id. Each request carries its version and its abilities.
- `server/discover` tells a client what a server can do.
- Any instance behind a normal load balancer can answer.

If a tool needs a state, it creates an id and returns it:

```text
create_basket()                        → { "basket_id": "bsk_a1b2c3" }
add_item({ basket_id, sku: "A-1" })    → { "items": 1 }
```

The model carries the id, your database holds the content. An id is a name, not a permission: check on each call that this user may use it. And say how long it lives, so that the model isn’t surprised by an error.

If a server needs to ask something in between, it answers “input required”, and the client sends the same request again with the answer.

### Login for an MCP server

Three roles, with OAuth 2.1:

| Role                 | Does                                |
| -------------------- | ----------------------------------- |
| Client               | The AI app, acts for the user       |
| Authorization server | Login and consent, issues the token |
| MCP server           | Checks the token, returns the data  |

1. The client calls without a token and gets 401, with a hint where the login is.
2. The user logs in and agrees.
3. The client gets a token that is made **for this MCP server**.
4. The server checks on each request: valid, not expired, made for me, enough rights?

The server must not accept tokens for others, and must not pass this one on. If it needs another API, it gets its own token there. Otherwise nobody can tell who is really calling, and one stolen token opens many doors.

A local server over stdio doesn’t need this. It takes its keys from the environment.

### Agents of other companies

|                        | MCP                  | A2A                                    |
| ---------------------- | -------------------- | -------------------------------------- |
| Connects an agent with | Tools and data       | Another agent                          |
| The other side         | Does what is called  | Decides by itself how to do it         |
| Unit                   | A call with a result | A task with a state, perhaps for hours |
| Found through          | The list of tools    | An **agent card**, a public JSON file  |

Version 1.0 of A2A came in March 2026, and both protocols now belong to the same foundation. They complement each other: an agent takes a task over A2A and uses its own tools over MCP.

Inside your own system, you rarely need it. There, a function call or a queue is simpler.

A foreign agent is also a source of foreign text. All the rules about injection count here too.

### Hiding the provider

A thin layer in your code is useful: one place for calls, retries, limits, costs and traces.

Don’t try to make all models the same. What really differs:

- How they follow a prompt
- How they use tools, and how often
- Settings for thinking, caching and structured output
- The style, and what they refuse

So the address is changed in an hour, and the prompts and evals take days. If you use only what all of them can do, you lose the best features of each one.

What really makes you independent are **your evals**. With them, you know within an hour if another model is good enough.

## Running it

### Long tasks

```text
POST /runs            → 202, { "id": "run_42" }
GET  /runs/run_42     → state, steps, result
POST /runs/run_42/cancel
```

1. The API saves the task and puts it into a queue.
2. A worker takes it, and saves each step.
3. The frontend shows the steps, with server-sent events or by asking every few seconds.

With this, a reload loses nothing, a deploy only interrupts, and the user can come back later. The worker checks between two steps if somebody has cancelled. At the end, send a message, because nobody looks at a page for 20 minutes.

### When the provider is down

Decide it on a quiet day:

| Level | What happens                                                         |
| ----- | -------------------------------------------------------------------- |
| 1     | A short timeout, a few retries                                       |
| 2     | After several failures: don’t ask for a minute (**circuit breaker**) |
| 3     | A second model, or the same one at a cloud service                   |
| 4     | The product without AI: search, forms, a person                      |
| 5     | Tasks that can wait go into a queue                                  |

Level 3 only counts if your evals ran with the second model too. Otherwise you replace a failure that everybody sees with bad answers that nobody sees.

Try it: switch off the provider in a test, and see what your product does.

### Personal data

**Send less.** To sort a complaint, the model needs no name and no address. Replace them before the call, and put them back afterwards.

**Clear up before the first request,** with somebody who knows the law:

- Is there a contract on data processing?
- In which region is the data processed and stored?
- How long is it kept, and who can read it?
- Is it used for training?

**Don’t forget your own copies:** traces, evals, the search index, the cache. If a user asks for deletion, it must disappear there too.

### Limits in code

```js
async function refund({ orderId, amount }, session) {
  const order = await findOrder(orderId, session.customerId);
  if (!order) return toolError('This customer has no such order.');
  if (order.refundedAt) return toolError('This order has already been refunded.');
  if (amount > order.total) return toolError(`The maximum is ${order.total}.`);
  if (amount > 100) return askPerson({ orderId, amount });

  return payRefund({ orderId, amount, key: `refund-${orderId}` });
}
```

The prompt may say the same things, so that the model explains them well. But the function decides.

Ask: what is the worst thing that happens if the model does the **opposite** of the prompt? If the answer is bad, a limit in the code is missing. A limit per day for all refunds together also protects you from a mistake that repeats.

### Releasing an agent

1. **Evals**, compared with the current version.
2. **Silent run:** the new version gets real questions, but only the old one answers. Tools that change something are switched off.
3. **1%, 10%, 50%, 100%.** At each step, look at errors, cost, handovers and complaints.

A user stays on the same version during a conversation.

The version is a **setting**: model, prompt and tools together. So you go back in seconds, without a deploy. And there is an emergency switch that takes away all tools that change something.

### Handing over to a person

Nobody wants to tell the story twice. The person gets:

- Who it is, and what they want
- What the agent found out and tried
- What is open
- The full conversation

Clear reasons for a handover: the customer asks for it, it’s about a lot of money or the law, somebody is upset, or there’s no progress after some attempts. The customer should never have to fight for a person.

Say honestly that a machine was answering and that a colleague takes over. From then on, the agent is silent. And save how the person solved it: that’s your next eval case.

### Is it worth the money

| Looks good, says little | Says something                     |
| ----------------------- | ---------------------------------- |
| Conversations           | Cases solved without a person      |
| Tokens                  | Full cost per **solved** case      |
| “95% correct”           | What the other 5% cost             |
| Time saved per answer   | Cases that came back within a week |

The full cost includes failed runs, checks by people and maintenance.

Measure the old way first. Without a number from before, nobody can say if it got better. And be honest about quality: an agent that ends conversations quickly also has a high “solved” rate, if you only count closed ones.

## Check yourself

Say the answer out loud, then open it.

- Your boss wants “a team of agents” that answers emails. What do you build first?

  One call that sorts them, with evals. Then you see which part really needs more.

- An employee leaves a project in the morning. In the afternoon, the bot still quotes its documents. Why?

  The permissions in the index are an old copy. Update them at once, or check the rights at search time.

- You run three instances of an MCP server. What did you need before July 2026, and what now?

  Before, all requests of a session had to reach the same instance. Now any instance can answer.

- The prompt says “never refund more than 100 euros”. Is this a limit?

  No, it’s a request. The function that pays must check it.

- Why is a swap of the model more than a change of the address?

  Prompts, tools and settings are adapted to the old model. You need to run the evals and repair what got worse.
