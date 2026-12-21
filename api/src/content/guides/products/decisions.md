## What architecture is

### Architectural decisions

A useful test: how expensive is it to change your mind later?

| Architecture                           | Not architecture                 |
| -------------------------------------- | -------------------------------- |
| How the system is split into parts     | Names of functions and variables |
| How the parts talk: calls or events    | Which date library you use       |
| The main data stores and who owns them | The layout of one screen         |
| Where state lives, how users log in    | The order of fields in a form    |

Expensive decisions deserve time and a written record. Cheap ones can be made quickly.

### Decision records

An architecture decision record (ADR) is a short note per decision, stored next to the code:

```markdown
# 12. Use PostgreSQL for answers and results

Status: accepted, 18 December 2026

## Context
One user, a few thousand answers a day, reports need joins.

## Decision
PostgreSQL on Neon, plain SQL with pg, no ORM.

## Consequences
SQL is written by hand. Migrations are plain files.

## Options considered
MongoDB (no joins for reports), SQLite (no hosted option we trust).
```

Records are not edited later. A new record replaces an old one, so the history of the thinking stays visible.

### Comparing options

1. Agree on the qualities that matter **for this case**: maybe latency, cost and how well the team knows it, not everything at once.
2. Rate each option against them, in a table everyone can see.
3. Where you are guessing, run a short spike and get real numbers.
4. Ask how easy the decision is to reverse. Easy ones can be made fast; hard ones deserve the extra day.

### Documentation people read

The **C4 model** describes a system at four zoom levels:

1. **Context:** the system, its users and the systems around it.
2. **Containers:** apps, services and databases, and how they talk.
3. **Components:** the main parts inside one container.
4. **Code:** usually left to the code itself.

The first two levels are often enough. Keep diagrams as code in the repository, so they change with the system, and link the decision records that explain why.

## Boundaries

### Coupling and cohesion

- **Coupling:** how much a change in one part forces changes in another. Low is good.
- **Cohesion:** how well the contents of one part belong together. High is good.

| Going wrong                                | Why it hurts                                 |
| ------------------------------------------ | -------------------------------------------- |
| Service A reads the tables of service B    | B can’t change its schema without breaking A |
| A `utils` module for dates, prices, emails | Every change touches it; nobody owns it      |

Aim for parts that change for one reason and talk through small, stable interfaces.

### Modular monolith

One deployable app, divided into modules with real borders:

- each module has a public API, such as an `index.ts`, and hides everything else;
- each module owns its tables, and no other module touches them;
- a lint rule or package boundaries enforce both in CI.

It keeps the simple deploy and the fast in-process calls of a monolith. If a module later needs to become a service, its border is already there.

### Bounded contexts

From domain-driven design: a bounded context is an area where each word has one meaning.

| Word     | Sales               | Billing                      | Support                   |
| -------- | ------------------- | ---------------------------- | ------------------------- |
| Customer | A lead with a deal  | An account with payment data | A contact with tickets    |
| Product  | A price and a pitch | A line on an invoice         | A version with known bugs |

Where the meaning changes, a border is likely. Give each area its own model, link them by an id, and translate at the borders. One giant `Customer` with every field couples all teams together.

### Conway’s law

**Systems copy the communication structure of the organizations that build them.**

Three teams that rarely talk build three parts with narrow interfaces. One team builds one tightly connected thing. Use it on purpose: if you want independent services, give each one a team that owns it end to end. This is sometimes called the inverse Conway maneuver.

## Changing a system

### Moving a part out

A separate service costs network calls, deploys, monitoring and on-call. It needs a reason:

- it scales very differently from the rest;
- it changes much faster, or much slower;
- another team owns it.

Start at the edge: a part with clear borders and few calls into the rest, such as sending emails or creating PDFs. The core comes last, if at all.

### Strangler fig

Named after a plant that grows around a tree until the tree is gone.

1. Put a router or proxy in front of the old system.
2. Build one feature in the new system and route its requests there.
3. Check it, and move the next feature.
4. When the old system has nothing left to do, turn it off.

Each step can be checked and reversed, and the business keeps running.

### Rewrites

Before you agree to a full rewrite, ask:

- Which problem does it solve, and how will we know it worked?
- Why can’t we get there step by step?
- Who keeps the old system running meanwhile, with its fixes and changes?
- How do we keep all the edge cases that the old code handles and nobody remembers?

A rewrite stops features for months and usually takes longer than planned.

### Where to start

In a messy system, mess that nobody touches costs little. Look for **hotspots**: code that changes often and breaks often. Version history shows them. Ask the team what slows them down most. Then put tests around that part and improve it step by step, while you still deliver features.

## Choices with long effects

### Build or buy

| Usually buy                               | Usually build                          |
| ----------------------------------------- | -------------------------------------- |
| Payments: rules, fraud, many countries    | What makes your product different      |
| Email delivery: reputation, spam rules    | Rules that are unique to your business |
| Login: passwords, social logins, security |                                        |

Search depends: a provider is fine at first, but a shop that wins by its search may need its own. Count the price, the lock-in and the way out.

### Lock-in

Lock-in is the cost of leaving a provider. Every useful service creates some. Accept it where the provider saves you a lot, but:

- keep your data exportable;
- put the provider behind your own small interface where that is cheap;
- know roughly what leaving would cost.

### Calls or events

| Direct calls                           | Events through a queue                          |
| -------------------------------------- | ----------------------------------------------- |
| Simple, with an answer right away      | The consumer handles them later                 |
| Both sides must be up at the same time | One side can be down without breaking the other |
| A slow dependency makes you slow       | Duplicates and order need handling              |
| Easy to debug                          | Harder to follow a request through the system   |

### Distributed monolith

The costs of microservices without their benefit. Signs:

- one change needs releases of four services in a fixed order;
- the services share a database;
- one slow service makes all the others slow;
- every request travels through a chain of synchronous calls.

A monolith that runs in several copies behind a load balancer is not one: it is simply a scaled monolith.

### A shared database

When two services use the same tables, the schema becomes a contract that nobody owns, and nothing stops one from changing the other’s data. Acceptable exceptions: a read-only copy for reports, a short phase during a migration, two services owned by the same team.

### Contract tests

With **consumer-driven contracts**, the consumer writes down the requests it sends and the fields it reads. The provider’s pipeline checks every change against those contracts, so the provider learns before deploying that renaming a field breaks someone. It is faster and more focused than end-to-end tests across both systems.

### Fitness functions

From evolutionary architecture: an automatic check that an architecture rule still holds while the system changes. Examples:

- features never import each other’s internals;
- the JavaScript bundle stays below 300 KB;
- the 95th percentile of a load test stays below 200 ms;
- in Quizgrid: a test fails when the right answer is the longest option in more than 40% of a topic’s questions.

## Check yourself

Say the answer out loud, then open it.

- Two services must always be deployed together. What does that tell you?

  They are one service split in two: a distributed monolith. Merge them, or cut the dependency.

- A new team wants to share your database “just for reading”. What do you offer instead?

  An API, an event stream, or a read-only copy for reports, so your schema stays yours.

- Your team decided on Kafka two years ago, and nobody remembers why. What was missing?

  A decision record with the context and the options. Write one now for the next decision.

- The `utils` folder has 4,000 lines and 60 importers. Which property is low?

  Cohesion. Split it by topic and move each part next to the code that uses it.

- Management asks to move everything to microservices this quarter. What is your first question?

  Which problem it should solve. Then pick one part at the edge and move only that one.
