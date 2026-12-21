## From request to plan

### Problem before solution

A request such as “add an export button” is one possible answer to a problem you don’t know yet. Before you estimate, find the problem:

- **Who** needs it, and how many of them?
- **What** do they do with the result afterwards?
- **How often**, and what do they do today instead?

| Feature request             | Problem statement                                  |
| --------------------------- | -------------------------------------------------- |
| “Add address autocomplete”  | “30% of users leave checkout at the address step”  |
| “Export to Excel”           | “Managers rebuild the same weekly chart by hand”   |
| “Make the dashboard faster” | “Support waits 8 seconds for each customer lookup” |

With the problem you can compare several solutions, pick the cheapest one that works, and measure whether it helped. With only the request, “done” means “built”.

### A first small version

A minimum viable product exists to **learn** something with the least work: will people use it, will they pay, does the idea work at all? Test the riskiest assumption first.

- A landing page with a sign-up button can test demand before any product exists.
- A manual process behind a simple form can test a workflow before you automate it.
- “Version 1 with fewer features” is not the same: it still bets months on an idea that nobody has checked.

### When it is done

Acceptance criteria are concrete cases that anyone can check, agreed **before** work starts:

```text
Given a cart over $50
When the user checks out
Then shipping is free

Given a cart of exactly $50 and a coupon that brings it below $50
When the user checks out
Then shipping costs $5
```

Write the edge cases and the non-goals too (“no free shipping for international orders”). The hard questions come up early, when they are cheap to answer.

### Writing it down first

A one-page proposal is cheaper to change than code. It holds:

1. The problem and who has it.
2. The goal and the number that shows success.
3. The plan, and the options you considered.
4. Non-goals: what this work will not do.
5. Risks and open questions.

Share it with everyone it touches: product, design, support, and the teams whose systems you call.

## Measuring

### Numbers that matter

Decide before the launch which number should change, and measure it before and after.

| Good signs                                  | Vanity metrics                    |
| ------------------------------------------- | --------------------------------- |
| More completed checkouts out of all started | Total page views                  |
| Fewer support tickets about addresses       | All sign-ups ever                 |
| More users who still use it after a month   | Clicks on the new button on day 1 |

A vanity metric only grows, or grows for reasons that have nothing to do with your change.

### Activation and retention

- **Activation:** the share of new users who reach the first real value, for example the first finished quiz.
- **Retention:** the share of users who still come back after a week or a month.

If most new users leave, more sign-ups fill a leaking bucket. Improving activation and retention usually pays more than buying more traffic.

### Trusting an experiment

An experiment compares a group that sees the change with one that doesn’t. Don’t trust the result when:

- the groups are small, so random differences look like effects;
- someone looked every day and stopped on the first good day;
- the groups should be equal in size but aren’t: the setup is broken;
- twenty numbers were checked, and one looks significant by chance;
- the effect is novelty, and it fades after a week.

Decide the sample size and the main number in advance.

## Deciding what to build

### Prioritizing

Compare items with the same criteria, so the reasons are visible. **RICE** is one method:

```text
score = reach × impact × confidence ÷ effort
```

What a score can’t see: one item that blocks three others, one that removes a big risk, one that is worth much less next month (cost of delay). And the guesses inside it can look more exact than they are.

### Saying no

A feature costs more than its build: tests, support, and every later change must keep it working. For a request that only one customer needs:

1. Check whether a general version would help others too.
2. Check whether an API or a workaround already solves it.
3. If it is still a no, say it with the reason and an alternative.

A separate copy of the product for one customer multiplies all future work.

### Estimates

For unclear work, give a range and say what would change it:

- Split the work into parts you understand.
- Run a **spike**, a few hours of trying the unknown part, to turn a big unknown into a known one.
- Say “3 to 8 days, most likely 5”, and give a new estimate when you learn something.

One exact number for unclear work is a promise nobody can keep.

### Fixed date, too much scope

With a fixed date, scope is the lever: must-haves now, the rest later. Agree on the cut openly with the stakeholders.

Never cut quietly: tests, security, data correctness and accessibility. Those cuts come back as incidents. New people added late usually slow a project down at first.

## Living with the product

### You build it, you run it

The team that builds a product also runs it in production: alerts, incidents, fixes. When your team gets the alert at night, you care about logs, metrics, safe deploys and clear errors. The price is on-call work, so it needs time and good tools.

### Listening to users

- Ask about real past cases: “Tell me about the last time you exported data.” Questions about the future (“Would you use…?”) get polite guesses.
- Users often describe the solution they imagine. Find the problem behind it.
- A few loud voices in support can hide what most users do. Compare with usage data.

### Feature flags

A flag lets code go to production switched off, then on for 5% of users, then for everyone, and off again in seconds if it breaks.

Each flag doubles the paths through its code. Ten old flags mean many combinations that nobody tests. Give every flag an owner and a removal date.

### Removing a feature

Compare how many people use it with what it costs: support, tests, and slower changes nearby. If it goes:

1. Tell the users who depend on it first, with a date.
2. Offer an alternative and a way to export their data.
3. Give them time, and watch who still uses it before the end.

### Tech debt

Explain it in business terms with numbers: “Each change to payments takes three days instead of one and caused two incidents this quarter.” Then offer a concrete plan: “Two weeks to split this module, then changes take a day.” A steady share of time often works better than one big request.

### Telling people about a problem

When a release breaks something:

1. Tell support first, before users ask them.
2. Tell affected users what broke, what to do meanwhile, and when they will hear more.
3. Fix it, then write a postmortem without blame.

Early, honest and short keeps trust.

### The cost after launch

After launch, a feature still costs: support questions, servers, tests, library upgrades, docs, and the extra case that every nearby change must consider. That is why a feature that few people use can be expensive.

### A roadmap without a product manager

A roadmap is a set of bets on outcomes, not a list of dates.

| Now                 | Next                  | Later           |
| ------------------- | --------------------- | --------------- |
| Committed, detailed | Likely, roughly sized | Ideas, no dates |

Start from business goals, gather input from users, support and data, show where each item comes from, and review it with the business regularly. Say what you are not doing and why.

## Check yourself

Say the answer out loud, then open it.

- A manager asks for “a dashboard with all the data”. What is your first question?

  What decision they want to make with it. The answer tells you which three numbers matter.

- Sign-ups doubled after a campaign, but revenue stayed the same. What do you look at?

  Activation and retention. The new users probably never reached the value, or left after the first week.

- Your experiment showed +5% on day 2, so the team stopped it. What is wrong?

  Stopping at the first good result picks luck. Run it to the planned sample size.

- You have 40 feature flags, and half of them are older than a year. What is the risk?

  Untested combinations and dead code. A flag flipped by mistake can turn on something nobody remembers.

- The deadline is tomorrow, and tests for one part are missing. What do you tell the stakeholders?

  The truth and the options: ship that part later, or ship it untested and accept a named risk.
