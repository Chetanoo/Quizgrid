import { readGuide } from './guides.ts';
import type { TopicContent } from './types.ts';

// Texts use inline Markdown: `code`, **bold** and [links](https://example.com).
export const products: TopicContent = {
  slug: 'products',
  name: 'Products and architecture',
  sections: [
    {
      name: 'Owning a product',
      description: 'Problems, scope, numbers, priorities',
      color: 'blue',
      guide: readGuide('products/owning'),
      questions: [
        {
          key: 'products-o1',
          guideHeading: 'Problem before solution',
          text: 'A stakeholder asks for “an export to Excel button”. What do you ask before you estimate it?',
          explanation:
            'A request is often one possible solution to a problem you don’t know yet. If the data goes into Excel only to build the same chart every week, a report or a saved filter may serve better and cost less. The answers also change the estimate: one export a month is a different job from a daily sync.',
          options: [
            {
              text: 'Which Excel version they use, which colors the table needs, and which font the export should have',
            },
            {
              text: 'Nothing: a clear request needs no questions, so estimate it at once and put it on the board',
            },
            {
              text: 'Who needs the data, what they do with it afterwards, and how often; the real need may be a report',
              isCorrect: true,
            },
            {
              text: 'Which library the team prefers for Excel files, and whether the button goes left or right',
            },
          ],
        },
        {
          key: 'products-o2',
          guideHeading: 'Problem before solution',
          text: 'What is the difference between a problem statement and a feature request, and why does it matter which one you get?',
          explanation:
            '“Users abandon checkout at the address step” is a problem. “Add address autocomplete” is one answer to it. With the problem you can compare several answers, measure success and notice when the fix didn’t work. With only the request, “done” means “built”, not “helped”.',
          options: [
            {
              text: 'A problem says what hurts and for whom; a request names one fix and hides the better ones',
              isCorrect: true,
            },
            {
              text: 'A problem comes from users and a request from managers; requests from managers always go first',
            },
            {
              text: 'They are the same thing written in two styles; only the length of the text is different',
            },
            {
              text: 'A request is more precise, so it is always better: developers don’t need to know why it exists',
            },
          ],
        },
        {
          key: 'products-o3',
          guideHeading: 'A first small version',
          text: 'What is a minimum viable product really for, and what goes wrong when it is treated as “version 1 with fewer features”?',
          explanation:
            'The point is learning: will people use this, will they pay, does the idea work at all? Sometimes the cheapest test is a landing page or a manual process behind a simple form. A “small version 1” still assumes the idea is right and spends months on it before that is checked.',
          options: [
            {
              text: 'To save money on design; as a smaller version 1, it looks too plain, and nobody wants to use it',
            },
            {
              text: 'To ship a product without tests; as a smaller version 1, the missing tests are written later anyway',
            },
            {
              text: 'To show investors a demo; as a smaller version 1, it must also work for real users, which costs more',
            },
            {
              text: 'To test the riskiest assumption cheaply; as a smaller version 1, it takes months before anyone learns',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-o4',
          guideHeading: 'When it is done',
          text: 'How do you write acceptance criteria so that “done” means the same to you, the tester and the product manager?',
          explanation:
            'For example: “Given a cart over $50, when the user checks out, shipping is free.” Each case can be checked by anyone. Writing them first forces the hard questions early: what about $50 exactly, or a coupon that brings the cart below $50? Saying what is out of scope prevents the quiet growth of the task.',
          options: [
            {
              text: 'As a long description of the feature, written after the code is finished, so it matches what was built',
            },
            {
              text: 'As concrete, testable cases agreed before work starts, including edge cases and what is out of scope',
              isCorrect: true,
            },
            {
              text: 'As a list of the files and classes that will change, so the tester knows where to look for problems',
            },
            {
              text: 'As one sentence per feature, kept short on purpose, so that everybody can read it in a few seconds',
            },
          ],
        },
        {
          key: 'products-o5',
          guideHeading: 'Numbers that matter',
          text: 'Your feature has shipped. Which numbers show that it worked, and which ones only look good?',
          explanation:
            'Decide before the launch what should change: fewer support tickets about addresses, more completed checkouts, more users who come back. Measure it before and after. Totals that only grow, such as page views or all sign-ups ever, can rise while the product gets worse. They are called vanity metrics.',
          options: [
            {
              text: 'The number of commits and closed tickets in the sprint; bug reports and support tickets only look good',
            },
            {
              text: 'A change in the outcome it was built for; page views and total sign-ups only look good',
              isCorrect: true,
            },
            {
              text: 'The total number of users of the whole product; the numbers for this one feature only look good',
            },
            {
              text: 'How many people clicked the new button on the first day; numbers after the first week only look good',
            },
          ],
        },
        {
          key: 'products-o6',
          guideHeading: 'Activation and retention',
          text: 'What are activation and retention, and why does retention usually matter more than sign-ups?',
          explanation:
            'Activation is the moment a new user first gets what they came for, for example the first finished quiz. Retention is the share of users who still come back after a week or a month. If most new users leave, more sign-ups only fill a leaking bucket, and marketing money is lost.',
          options: [
            {
              text: 'Activation: users confirm their email; retention: the data is kept for a year; sign-ups are what investors ask for',
            },
            {
              text: 'Activation: the app starts quickly; retention: the app keeps users logged in; sign-ups measure both of them',
            },
            {
              text: 'Activation: a paid plan starts; retention: a discount keeps the plan; sign-ups matter more than both of them',
            },
            {
              text: 'Activation: new users reach the first real value; retention: they come back; without it, sign-ups leak away',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-o7',
          guideHeading: 'Prioritizing',
          text: 'You have ten requests and time for three. How do you prioritize, and what does a scoring method such as RICE leave out?',
          explanation:
            'RICE is reach times impact times confidence, divided by effort. It makes the reasons visible and comparable. But it can’t see that one item blocks three others, that one removes a big risk, or that one is worth much less next month. The guesses inside it can also look more exact than they are.',
          options: [
            {
              text: 'Compare value and effort with the same criteria; a score misses dependencies and risk',
              isCorrect: true,
            },
            {
              text: 'Do the requests of the most senior people first; a score is only needed when two of them disagree',
            },
            {
              text: 'Do the smallest requests first, so that more of them are finished; a score adds nothing to that',
            },
            {
              text: 'Take them in the order they arrived, which is fair to everybody; a score always leaves out nothing',
            },
          ],
        },
        {
          key: 'products-o8',
          guideHeading: 'Saying no',
          text: 'A big customer wants a custom feature that nobody else needs. How do you decide, and how do you say no?',
          explanation:
            'A feature costs more than its build: tests, support, and every later change must keep it working. Check if a general version would help others, or if an API or a workaround solves it. A no with a clear reason and an alternative keeps trust. A separate copy of the product multiplies all future work.',
          options: [
            {
              text: 'Always build it: a big customer pays for the team, so its wishes come before the product plan',
            },
            {
              text: 'Never answer the request: a polite silence keeps the customer happy and costs the team nothing',
            },
            {
              text: 'Weigh its value against the cost of keeping it; say no with a reason and an alternative',
              isCorrect: true,
            },
            {
              text: 'Build it in a separate copy of the product, so that the main code stays clean for everybody else',
            },
          ],
        },
        {
          key: 'products-o9',
          guideHeading: 'Estimates',
          text: 'The work is unclear, but you need an estimate. How do you give one, and how do you show how uncertain it is?',
          explanation:
            'A range such as “3 to 8 days, most likely 5” is honest. A spike is a few hours or a day of trying the unknown part, to turn a big unknown into a known one. Say what would move the estimate, and give a new one when you learn something. One exact number for unclear work is a promise nobody can keep.',
          options: [
            {
              text: 'Give one exact number of days, so that nobody doubts it, and work overtime if the number is too low',
            },
            {
              text: 'Refuse to estimate until all the details are known; a wrong estimate is worse than none at all',
            },
            {
              text: 'Take the estimate of the last similar task and double it, so that it is always safe whatever happens',
            },
            {
              text: 'Split the work, give a range, and spend a short spike on the biggest unknown; update it as you learn',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-o10',
          guideHeading: 'Fixed date, too much scope',
          text: 'The deadline is fixed, and the scope is too big. What can you change, and what must never be cut silently?',
          explanation:
            'Scope is the usual lever: must-haves now, the rest in a second step. Agree on it openly, so nobody is surprised on the day. Cutting quality instead creates bugs and data problems that cost more later and that nobody agreed to. New people late in a project usually slow it down at first.',
          options: [
            {
              text: 'Add more developers in the last weeks; cutting anything is never needed when the team is big enough',
            },
            {
              text: 'Cut or phase the scope with the stakeholders; never cut tests, security or data correctness quietly',
              isCorrect: true,
            },
            {
              text: 'Move the deadline without telling anyone; the stakeholders only care that the product is good',
            },
            {
              text: 'Ship everything and skip the tests for now; tests can be cut, but never a single feature that was asked for',
            },
          ],
        },
        {
          key: 'products-o11',
          guideHeading: 'You build it, you run it',
          text: 'What does “you build it, you run it” change for a developer who owns a product?',
          explanation:
            'When your team gets the alert at night, you care about logs, metrics, safe deploys and clear errors. The feedback loop is short: you see how users and the system react to your change. The price is on-call work, so the team needs time and tools for it.',
          options: [
            {
              text: 'The developer also does the sales and the marketing, so the product team needs no other departments',
            },
            {
              text: 'The team writes all its own tools from scratch, such as its own database and its own web server',
            },
            {
              text: 'The team also runs it in production: alerts, incidents and fixes, so it designs for running it',
              isCorrect: true,
            },
            {
              text: 'Nothing changes in daily work: an operations team still watches the product and handles every incident',
            },
          ],
        },
        {
          key: 'products-o12',
          guideHeading: 'Listening to users',
          text: 'How do you learn about real problems from users and support, and what in their words can mislead you?',
          explanation:
            '“Tell me about the last time you exported data” gives facts. “Would you use feature X?” gives polite guesses. Users often describe the solution they imagine, while the problem behind it is what you need. A few loud voices in support can hide what most users do, so compare with usage data.',
          options: [
            {
              text: 'Ask about real past cases and watch what they do; their proposed fixes and a loud few can mislead',
              isCorrect: true,
            },
            {
              text: 'Ask which features they would pay for in the future; real past cases are too old to help you decide',
            },
            {
              text: 'Build exactly what users ask for, word for word; what they say about a solution is never misleading',
            },
            {
              text: 'Count only positive feedback; complaints come from a small group that never stays anyway',
            },
          ],
        },
        {
          key: 'products-o13',
          guideHeading: 'Feature flags',
          text: 'When is a feature flag the right tool, and what does it cost when flags are never removed?',
          explanation:
            'A flag lets you deploy code switched off, turn it on for 5% of users, and turn it off in seconds if it breaks. But every flag doubles the paths through that code. Ten old flags mean many combinations that nobody tests. Give each flag an owner and a date to remove it.',
          options: [
            {
              text: 'For gradual releases and quick switch-offs; old flags leave dead branches and untested combinations',
              isCorrect: true,
            },
            {
              text: 'For storing user settings such as the theme; old flags are harmless: a disabled branch never runs',
            },
            {
              text: 'For hiding secrets in the code; old flags even make the bundle smaller after the compiler removes them',
            },
            {
              text: 'For every single line of new code; old flags are harmless as long as tests run with all flags on',
            },
          ],
        },
        {
          key: 'products-o14',
          guideHeading: 'Trusting an experiment',
          text: 'An experiment shows 3% more sales. When do you not trust the result?',
          explanation:
            'Small samples give random differences. Looking every day and stopping at the first good day picks luck. If the groups were meant to be equal but aren’t, something in the setup is broken. And if you check twenty numbers, one looks “significant” by chance. Novelty can also fade after a week.',
          options: [
            {
              text: 'When the test ran longer than a week; results from the first days are always the true ones',
            },
            {
              text: 'When the change was small; a small change in the product can’t move sales by three percent',
            },
            {
              text: 'When the sample is small, it was stopped early, the groups differ in size, or many numbers were tried',
              isCorrect: true,
            },
            {
              text: 'Never: an experiment with two random groups always gives a true result, whatever the size of the groups',
            },
          ],
        },
        {
          key: 'products-o15',
          guideHeading: 'Removing a feature',
          text: 'How do you decide to remove a feature, and how do you remove it without losing the users’ trust?',
          explanation:
            'Usage data shows who still depends on it, and the cost includes support, tests and slower changes elsewhere. Tell those users first, with a date, an alternative and a way to export their data. A quiet removal breaks someone’s work without warning, and they remember that.',
          options: [
            {
              text: 'Remove it the day you notice low usage; a warning only makes the remaining users angry for longer',
            },
            {
              text: 'Compare its use with its cost; before you remove it, announce it, offer a way out and give time',
              isCorrect: true,
            },
            {
              text: 'Never remove anything: every removal loses trust, so keep all features forever, whatever they cost',
            },
            {
              text: 'Hide it in the menu without telling anyone, and remove the code a year later when nobody asks',
            },
          ],
        },
        {
          key: 'products-o16',
          guideHeading: 'Tech debt',
          text: 'How do you explain tech debt to a product manager, so that it gets time on the roadmap?',
          explanation:
            '“Each change to payments takes three days instead of one, and caused two incidents this quarter” is a business argument. Offer something specific: “two weeks to split this module, then changes take a day.” A steady share of time for such work often works better than one big request.',
          options: [
            {
              text: 'By saying that clean code is a professional rule, and that the team needs a month to refactor everything',
            },
            {
              text: 'By not explaining it at all, and fixing it secretly inside other tasks, so that nobody has to decide',
            },
            {
              text: 'By showing the worst parts of the code; a product manager will surely understand the problem from them',
            },
            {
              text: 'In their terms: slower features, bugs and incidents it causes, with numbers, plus a small concrete plan',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-o17',
          guideHeading: 'Writing it down first',
          text: 'What belongs in a one-page proposal before work starts, and who should read it?',
          explanation:
            'One page is cheap to change, unlike code. Non-goals stop the task from growing. Options show you thought about alternatives. Readers are everyone it touches: product, design, support, and the teams whose systems you call. Their comments now are cheaper than surprises later.',
          options: [
            {
              text: 'The full code of the feature and its tests; the developer who writes it is its only reader',
            },
            {
              text: 'The problem, goal, plan, options, non-goals and risks; everyone the change affects',
              isCorrect: true,
            },
            {
              text: 'The list of tasks with hours for each one, for the manager who approves the budget',
            },
            {
              text: 'Screenshots of the new screens with short notes; the designer checks it, and nobody else',
            },
          ],
        },
        {
          key: 'products-o18',
          guideHeading: 'Telling people about a problem',
          text: 'A release broke something for 5% of users. Who do you tell, what, and when?',
          explanation:
            'Support hears about it first from users, so tell them before they guess. Affected users need to know it is known, what to do meanwhile, and when they will hear more. Honest, early and short wins trust. After the fix comes a postmortem without blame.',
          options: [
            {
              text: 'Support and the affected users, soon: what broke, the workaround, and when the next update comes',
              isCorrect: true,
            },
            {
              text: 'Nobody until the fix is out; a message about a problem only makes users trust the product less',
            },
            {
              text: 'All users of the product by email, with the technical details of the bug and the name of the developer',
            },
            {
              text: 'Only the management, a week later, in a report that explains why it was not the team’s fault',
            },
          ],
        },
        {
          key: 'products-o19',
          guideHeading: 'The cost after launch',
          text: 'What does a feature cost after launch, beyond the time to build it?',
          explanation:
            'Every feature becomes part of what must keep working: in tests, in each library upgrade, in support questions, in docs. It also makes nearby changes slower, because there is one more case to think about. That is why a feature that few people use can still be expensive.',
          options: [
            {
              text: 'Nothing: after the launch, a feature that works is finished and needs no more time from anybody',
            },
            {
              text: 'Only the price of the servers it uses, which you can read on the cloud bill each month',
            },
            {
              text: 'Only the bug fixes, which come in the first month and then stop completely for good',
            },
            {
              text: 'Support, servers, tests, upgrades, and the extra work it adds to every later change near it',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-o20',
          guideHeading: 'A roadmap without a product manager',
          text: 'Your product has no product manager. How do you build a roadmap that both the team and the business trust?',
          explanation:
            'A roadmap is a set of bets on outcomes, not a list of dates. “Now, next, later” is precise where you know a lot and loose where you don’t. Show where each item comes from: a goal, a support trend, usage data. Review it regularly with the business, and say what you are not doing and why.',
          options: [
            {
              text: 'Write down every idea of the team with exact dates for the whole year, and never change the list afterwards',
            },
            {
              text: 'Let each developer pick their favorite task; the people who write the code know the product best',
            },
            {
              text: 'Start from business goals, use input from users, support and data, plan now, next and later, and review it',
              isCorrect: true,
            },
            {
              text: 'Copy the roadmap of the biggest competitor, whose features are proven to be what users want',
            },
          ],
        },
      ],
    },
    {
      name: 'System design',
      description: 'The interview method and six classic cases',
      color: 'teal',
      guide: readGuide('products/design'),
      questions: [
        {
          key: 'products-d1',
          guideHeading: 'The first five minutes',
          text: 'The interviewer says “Design a link shortener”. What do you do in the first five minutes?',
          explanation:
            'The task is vague on purpose. Custom links? Expiry? Click statistics? 100 links a day or 100 million? The answers decide the design, and asking them is part of what is graded. Agree on a small scope and write the numbers where both of you can see them, then design for those.',
          options: [
            {
              text: 'Draw the full architecture with all the boxes at once, so that the interviewer sees your experience early',
            },
            {
              text: 'Ask about the features and the scale, agree on what is in scope, and write the numbers down',
              isCorrect: true,
            },
            {
              text: 'Pick the database and the programming language first; every later step depends on these two',
            },
            {
              text: 'Write the code for the shortening function, so that there is something working before the design starts',
            },
          ],
        },
        {
          key: 'products-d2',
          guideHeading: 'Requirements besides features',
          text: 'Which requirements besides features do you ask about, and how do they change the design?',
          explanation:
            'These are often called non-functional requirements. Two systems with the same features can look completely different: a slot that two people must never book twice needs one place that decides, while a like counter may be a few seconds behind. Asking shows that you know where the hard parts come from.',
          options: [
            {
              text: 'Only the color scheme and the fonts; the rest of the design is the same for every kind of system',
            },
            {
              text: 'Scale, speed, availability, consistency, cost; a booking needs strict consistency, likes don’t',
              isCorrect: true,
            },
            {
              text: 'The cloud provider alone; scale, speed and consistency can be added later without changing anything',
            },
            {
              text: 'Only the number of developers; a system for a big team always needs many services and a queue',
            },
          ],
        },
        {
          key: 'products-d3',
          guideHeading: 'Rough numbers',
          text: 'How do you get from “10 million users” to requests per second and storage, and which rough numbers should you know?',
          explanation:
            '10 million users with 5 actions a day are 50 million actions, divided by about 100,000 seconds, so about 500 per second on average, maybe 1,500 at the peak. Storage is items × size × years. Also good to know: a round trip inside a data center takes about half a millisecond, across an ocean about 100 ms.',
          options: [
            {
              text: 'Divide the users by 1,000: one server always handles exactly 1,000 users at the same time',
            },
            {
              text: 'Skip the numbers: in an interview, the exact count of requests never changes the design of a system',
            },
            {
              text: 'Multiply the users by 10 requests per second each, as if every user were active all day',
            },
            {
              text: 'Users × actions per day ÷ 86,400, times a peak factor; know that a day has about 100,000 seconds',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-d4',
          guideHeading: 'Unique codes',
          text: 'Short links: how do several servers create short codes that never collide?',
          explanation:
            'A server asks for a block of, say, 1,000 numbers and hands them out from memory, so the counter is asked rarely. Base 62 (a–z, A–Z, 0–9) turns a number into a short code: 7 characters give about 3.5 trillion codes. Random codes also work if a unique index rejects the rare duplicate and you try again. Shortened hashes collide.',
          options: [
            {
              text: 'Each server takes unique numbers from a shared counter in blocks and encodes them in base 62',
              isCorrect: true,
            },
            {
              text: 'Each server hashes the long URL and keeps the first six characters, which can never be the same twice',
            },
            {
              text: 'Each server picks six random characters and trusts that two servers never pick the same ones at once',
            },
            {
              text: 'Each server uses the current time in seconds as the code, which is unique as long as the clock is right',
            },
          ],
        },
        {
          key: 'products-d5',
          guideHeading: 'Caching reads',
          text: 'Short links: reads outnumber writes 100 to 1. Where do you cache, and what happens when a link is deleted?',
          explanation:
            'Most clicks can be answered from a CDN or a shared cache such as Redis, without touching the database. A deleted link must be removed from both, or it keeps working. A 301 is permanent: browsers keep it, you can’t take it back, and you don’t see those clicks. A 302 keeps you in control.',
          options: [
            {
              text: 'Only in the browser with a permanent redirect; on delete, the browser notices the change by itself',
            },
            {
              text: 'Nowhere: a database answers 100 reads per write without help, and a cache only makes deletes harder',
            },
            {
              text: 'In a CDN and a cache in front of the database; on delete, purge both, and redirect with 302, not 301',
              isCorrect: true,
            },
            {
              text: 'In the memory of each app server; on delete, the link stays until that server restarts, which is fine',
            },
          ],
        },
        {
          key: 'products-d6',
          guideHeading: 'One slot, one booking',
          text: 'Court booking: two people press “Book” for the same slot in the same second. How does the design make sure only one gets it?',
          explanation:
            'Both requests can pass a check in code before either saves, so the check must be inside the write. A unique index on court and start time, or an exclusion constraint for ranges, makes the database accept one insert and reject the other. The loser gets a clear message and a list of free slots.',
          options: [
            {
              text: 'The app checks if the slot is free and then saves it, and two checks can’t happen in the same second',
            },
            {
              text: 'The button is disabled after the first click, so a second person can’t press it any more after that',
            },
            {
              text: 'A queue sorts the two requests by time, and the frontend shows the result after a few seconds',
            },
            {
              text: 'The database decides: a unique rule on the court and the time, so the second insert fails',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-d7',
          guideHeading: 'Holding a slot',
          text: 'Court booking: a user holds a slot while paying. How do you hold it without blocking it forever?',
          explanation:
            'A row such as “held by Ann until 18:10” is safe: if Ann closes the tab, the time runs out and the slot is free again, also without a cleanup job, because queries treat old holds as free. A transaction kept open for minutes blocks the database. Local storage is only on Ann’s device.',
          options: [
            {
              text: 'Keep a database transaction open with a lock on the slot until the payment page sends its answer',
            },
            {
              text: 'Save a hold with an end time; an expired hold counts as free, and a paid one becomes a booking',
              isCorrect: true,
            },
            {
              text: 'Mark the slot as taken in the browser’s local storage, so other users can’t see it as free any more',
            },
            {
              text: 'Book it right away and refund the money if nobody pays; refunds are cheap for the provider',
            },
          ],
        },
        {
          key: 'products-d8',
          guideHeading: 'When the payment doesn’t answer',
          text: 'Checkout: the payment provider doesn’t answer in time. Did the customer pay, and how do you design for not knowing?',
          explanation:
            'A timeout says only that no answer arrived. The charge may have happened. The same idempotency key makes a retry safe: the provider returns the first result instead of charging twice. The order stays “pending” until a webhook or a status query tells you the truth, and a daily check compares your orders with the provider’s list.',
          options: [
            {
              text: 'No: a timeout means the payment failed, so the customer can safely pay again with a new request',
            },
            {
              text: 'Yes: a timeout means the provider is busy with it, so mark the order as paid and ship it',
            },
            {
              text: 'Maybe; mark the order pending, retry with the same key, and confirm via webhook or status check',
              isCorrect: true,
            },
            {
              text: 'Nobody can know, so cancel the order and ask the customer to call support to place it again',
            },
          ],
        },
        {
          key: 'products-d9',
          guideHeading: 'Order states',
          text: 'Checkout: why does an order have states such as created, paid and shipped, and who may move it between them?',
          explanation:
            "Only some moves make sense: paid → shipped, not shipped → created. Write each move as `update orders set status = 'shipped' where id = $1 and status = 'paid'`: if nothing changes, the move wasn’t allowed or already happened. Keep a history of the moves for support and audits.",
          options: [
            {
              text: 'A state machine; the server allows only valid moves, each with a condition on the current state',
              isCorrect: true,
            },
            {
              text: 'They are labels for the user interface; the browser may set any state for the user’s own order',
            },
            {
              text: 'They are kept for statistics only; any service may write any state, and the latest write is the truth',
            },
            {
              text: 'They exist for the email texts; a state can change in any direction whenever a new email is sent',
            },
          ],
        },
        {
          key: 'products-d10',
          guideHeading: 'Uploads',
          text: 'Photo sharing: why should uploads go straight to object storage, and how does your server stay in control?',
          explanation:
            'A 20 MB photo through your app server costs memory, time and bandwidth for nothing. With a presigned URL the server decides who may upload, where, how big and for how long, and the browser sends the file directly to storage. Afterwards an event or a call tells your server that the file is there, and a job checks it.',
          options: [
            {
              text: 'It saves your server the traffic; it hands out short-lived signed URLs with limits on size and type',
              isCorrect: true,
            },
            {
              text: 'It makes the photos public at once; your server gives each user the password of the storage account',
            },
            {
              text: 'It is cheaper only for tiny files; your server still receives each photo and checks it byte by byte',
            },
            {
              text: 'It avoids any limits; your server lets the browser upload to any address that the user types in',
            },
          ],
        },
        {
          key: 'products-d11',
          guideHeading: 'Image sizes',
          text: 'Photo sharing: you need each photo in four sizes. A background job, or resizing on request behind a CDN?',
          explanation:
            'With a job, every size exists before anyone asks, and views are fast, but a new size means processing all old photos again. On request, the first view of each size is slow, then the CDN serves it. The choice depends on how many sizes and formats you need and how often they change.',
          options: [
            {
              text: 'Resizing in the browser of each viewer; phones today are fast enough to scale big photos',
            },
            {
              text: 'Always the job: results of resizing on request can’t be cached, so every view costs CPU',
            },
            {
              text: 'A job when the sizes are fixed; on request, cached by the CDN, when sizes change often',
              isCorrect: true,
            },
            {
              text: 'Always on request: a background job can’t keep up when many photos are uploaded at once',
            },
          ],
        },
        {
          key: 'products-d12',
          guideHeading: 'Many devices',
          text: 'Chat: how does a message reach a user who has the app open on a phone and a laptop?',
          explanation:
            'Each open app keeps a WebSocket to a gateway server. A registry knows which gateways hold the connections of each user. After the message is saved, it is published to those gateways, which send it on. A device without a connection gets a push notification and loads the message when it opens.',
          options: [
            {
              text: 'The phone forwards each message to the laptop over Bluetooth, so the server sends it only once',
            },
            {
              text: 'Save it, then push it to every open connection of the user; offline devices get a push',
              isCorrect: true,
            },
            {
              text: 'Each device asks every minute for new messages, and the last device to ask gets it',
            },
            {
              text: 'The server sends it to the device the user logged in with first; the other one stays empty',
            },
          ],
        },
        {
          key: 'products-d13',
          guideHeading: 'Message order',
          text: 'Chat: how do you keep messages in order, and what does “in order” even mean in a group?',
          explanation:
            'Phone clocks are wrong by seconds or minutes, so they can’t give one order that everyone agrees on. A sequence number per conversation, given by the server or the database when the message is saved, does. All devices sort by it and see the same chat.',
          options: [
            {
              text: 'Each phone sorts by its own clock; the order is the one in which people pressed “Send” on their phones',
            },
            {
              text: 'The messages are sorted by length; the order is from the shortest message to the longest in the chat',
            },
            {
              text: 'Each user sorts the chat by sender name; the order is alphabetical, so it is the same for everyone',
            },
            {
              text: 'The server numbers each message per chat; the order is the one in which it accepted them',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-d14',
          guideHeading: 'Catching up',
          text: 'Chat: a phone was offline for an hour. How does it catch up without loading everything again?',
          explanation:
            'The sequence numbers make this simple: “give me chat 42 after message 1,830”. The server answers in pages, so a phone that was away for a month doesn’t load everything at once. For very long gaps, the app can load the newest page first and older pages only when the user scrolls up.',
          options: [
            {
              text: 'It loads the whole history of every chat again, and the app deletes the old copy on the phone',
            },
            {
              text: 'The phone remembers the last number it saw in each chat and asks for the messages after it',
              isCorrect: true,
            },
            {
              text: 'It waits for new messages only; the messages of the last hour are lost for that phone for good',
            },
            {
              text: 'It asks another phone of the same user to send it a copy of all chats over the local network',
            },
          ],
        },
        {
          key: 'products-d15',
          guideHeading: 'Building a feed',
          text: 'News feed: build each feed when someone posts, or when someone reads? What about an account with 10 million followers?',
          explanation:
            'Writing each new post into the feed lists of the followers makes reading fast. For an account with 10 million followers, one post means 10 million writes. So the usual answer is a mix: push posts of normal accounts, and merge posts of the few huge accounts when a feed is read.',
          options: [
            {
              text: 'Mostly when someone posts; posts of huge accounts are merged in at read time instead',
              isCorrect: true,
            },
            {
              text: 'Always when someone posts, also for huge accounts: writing 10 million copies is fast',
            },
            {
              text: 'Always when someone reads, by scanning every account the reader follows at that moment',
            },
            {
              text: 'Never build a feed: show the same global list of the newest posts to every user of the app',
            },
          ],
        },
        {
          key: 'products-d16',
          guideHeading: 'Notifications',
          text: 'Notifications: one event should reach a user by email, push and in the app. How do you avoid duplicates and respect their settings?',
          explanation:
            'One place reads the event and the user’s settings and decides the channels. A unique record per event, user and channel stops a retry from sending the same email twice. A queue per channel retries failures without blocking the others, and limits stop one user from getting 50 pushes in a minute.',
          options: [
            {
              text: 'Each feature sends its own emails and pushes directly, so that a slow channel never waits for another',
            },
            {
              text: 'Send every channel twice, so that one copy surely arrives, and let the phone hide the second one',
            },
            {
              text: 'Save the settings in each email template, so that the mail provider decides what the user gets',
            },
            {
              text: 'One service checks the settings, records each event, user and channel once, and sends through queues',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-d17',
          guideHeading: 'Search as you type',
          text: 'Search as you type in a shop: which parts does it need, and how fast must each one be?',
          explanation:
            'Suggestions feel instant below about 100 ms from typing to screen. The client waits a short moment after a key press and cancels outdated requests. A search index stores prefixes, so “pho” finds “phone” at once. Popular prefixes can be answered from a cache.',
          options: [
            {
              text: "One SQL query with `like '%text%'` on each key press; a second per answer feels fast to users",
            },
            {
              text: 'A full reload of the page on each key press; the browser cache makes it fast enough by itself',
            },
            {
              text: 'A short wait after typing, a prefix index, and a cache of common prefixes, all within 100 ms',
              isCorrect: true,
            },
            {
              text: 'A list of all products in the browser; the first load of 50 MB takes long, but only once',
            },
          ],
        },
        {
          key: 'products-d18',
          guideHeading: 'Rate limiting',
          text: 'A rate limiter for a public API: where does it run, how does it count, and what changes with several servers?',
          explanation:
            'The limit sits before the expensive work, keyed by API key or user. A token bucket allows short bursts and a steady rate. With ten servers that count alone, a client gets ten times the limit, so the counters go into Redis with atomic increments. Rejected calls get 429 and a `Retry-After` header.',
          options: [
            {
              text: 'In the browser of each client, per page; with several servers, nothing changes for the clients',
            },
            {
              text: 'In the database, per table; with several servers, each one counts alone and allows the full limit',
            },
            {
              text: 'At the gateway, per key, with a token bucket; with several servers, counters go in a shared store',
              isCorrect: true,
            },
            {
              text: 'In each endpoint, per function; with several servers, the limit is split by the number of developers',
            },
          ],
        },
        {
          key: 'products-d19',
          guideHeading: 'Finding what breaks first',
          text: 'The interviewer says “Now 100 times more users”. How do you find what breaks first?',
          explanation:
            'Usually the stateless app servers scale by adding copies. The parts with state break first: database writes, connections, one hot key, a single queue. Name it, then the fix: a cache for reads, a queue for spikes, splitting the data. Then look for the next limit.',
          options: [
            {
              text: 'Go through each part with the new numbers, find the first one that runs out, and fix that one first',
              isCorrect: true,
            },
            {
              text: 'Add more app servers until the numbers fit; app servers are always the part that breaks first',
            },
            {
              text: 'Switch every service to a different programming language that runs faster, starting with the slowest',
            },
            {
              text: 'Rewrite the system as microservices; a monolith can’t serve 100 times more users in any case',
            },
          ],
        },
        {
          key: 'products-d20',
          guideHeading: 'Ending well',
          text: 'How do you end a design interview, and which weak points of your design do you name yourself?',
          explanation:
            'Every design has limits, and the interviewer sees them. Naming them first shows judgment: “The database is the limit around X writes a second; then I would split it by user. Monitoring would watch Y.” A short summary of the decisions and their trade-offs ends the conversation well.',
          options: [
            {
              text: 'End with the strongest part only; naming weak points makes the interviewer doubt the whole design',
            },
            {
              text: 'Ask for the correct solution, so that you can compare it with your own design',
            },
            {
              text: 'Stop when the time is over; a summary only repeats what the interviewer has already seen',
            },
            {
              text: 'Sum up the trade-offs, and name the weak points, such as one database, with your next step',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Distributed systems',
      description: 'Calls over a network, consistency, events',
      color: 'sand',
      guide: readGuide('products/distributed'),
      questions: [
        {
          key: 'products-s1',
          guideHeading: 'A call is not a function',
          text: 'What changes when a function call becomes a call over the network?',
          explanation:
            'A function call either returns or throws, in nanoseconds. A network call takes milliseconds, may time out, may succeed on the other side while the answer gets lost, and talks to code that another team deploys on its own schedule. These are the classic fallacies of distributed computing: the network is not reliable, fast or free.',
          options: [
            {
              text: 'It can be slow, fail halfway or leave you unsure if it ran, and the other side changes on its own',
              isCorrect: true,
            },
            {
              text: 'Only the syntax: a network call is written with `await`, and everything else works like a function',
            },
            {
              text: 'It becomes faster: the work runs on another machine with its own CPU and its own memory',
            },
            {
              text: 'It becomes safer: a network call can’t change any data unless both sides agree on it first',
            },
          ],
        },
        {
          key: 'products-s2',
          guideHeading: 'Timeouts and unknown results',
          text: 'A call to another service times out. Did it run? What are the possible outcomes, and what do they mean for your code?',
          explanation:
            'From the caller’s side, all three look the same. So the operation must be idempotent, for example with an idempotency key, or you must be able to ask the other side what happened. Treating a timeout as “failed” and simply trying again is how customers get charged twice.',
          options: [
            {
              text: 'It never ran: a timeout always means the request was dropped, so a retry can never do anything twice',
            },
            {
              text: 'It ran completely: a timeout only means the answer was slow, so the code can go on as if it succeeded',
            },
            {
              text: 'It never arrived, it failed, or it ran and only the answer was lost; so retries must be safe to repeat',
              isCorrect: true,
            },
            {
              text: 'It ran halfway: the other service always rolls back such calls, so the code needs no special care',
            },
          ],
        },
        {
          key: 'products-s3',
          guideHeading: 'Retries',
          text: 'Why are retries dangerous, and what do backoff, jitter and a retry budget fix?',
          explanation:
            'If three layers each retry three times, one user request can become 27 calls to the slow service, just when it is overloaded. Backoff waits longer each time, jitter adds randomness so thousands of clients don’t retry in the same millisecond, and a budget allows retries only for, say, 10% of the traffic.',
          options: [
            {
              text: 'They make logs longer; backoff, jitter and a budget shorten the log lines of each retry',
            },
            {
              text: 'They are never dangerous; backoff, jitter and a budget only make the code look more professional',
            },
            {
              text: 'They hide bugs in your code; backoff, jitter and a budget run the tests again after each failure',
            },
            {
              text: 'They pile load on a struggling service; backoff, jitter and a budget spread and cap them',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-s4',
          guideHeading: 'Timeouts and unknown results',
          text: 'What does a timeout protect, and how do you choose its value along a chain of three services?',
          explanation:
            'Without a timeout, a hanging dependency holds your threads, connections and memory until you fall over too. If the outer call gives up after 2 seconds, an inner call allowed 5 seconds only wastes work nobody will read. Pass the remaining deadline along the chain, and base the values on measured response times.',
          options: [
            {
              text: 'It protects the other service from your requests; all three get the same long value, such as five minutes',
            },
            {
              text: 'It frees your waiting resources; the inner calls get a lower value, taken from one shared deadline',
              isCorrect: true,
            },
            {
              text: 'It protects nothing but the logs; the value is picked once by the framework and never needs changing',
            },
            {
              text: 'It makes calls faster; the innermost call gets the longest value, so it has time to finish its work',
            },
          ],
        },
        {
          key: 'products-s5',
          guideHeading: 'Circuit breakers',
          text: 'What does a circuit breaker do, and when does it make things worse?',
          explanation:
            'After many failures it “opens” and fails fast for some seconds, so the sick service can recover and your threads aren’t stuck waiting. Then it lets a few test calls through. If it counts the caller’s own bad requests, or one breaker covers many endpoints, it can cut off a healthy service for nothing.',
          options: [
            {
              text: 'It restarts a failing service by itself; it hurts when the service needs long to start again',
            },
            {
              text: 'It sends every call to two services at once; it hurts if both answer at the same time',
            },
            {
              text: 'It pauses calls to a failing service; it hurts when errors of the caller trip it',
              isCorrect: true,
            },
            {
              text: 'It blocks users who send too many requests; it hurts users on slow internet connections',
            },
          ],
        },
        {
          key: 'products-s6',
          guideHeading: 'Backpressure',
          text: 'What is backpressure, and what happens in a system without it?',
          explanation:
            'If a producer sends 1,000 items a second and the consumer handles 800, the difference piles up somewhere: in memory, in a queue, in open connections. Bounded queues, rejecting with 429 or 503, and pulling work instead of pushing it are forms of backpressure. Node streams have it built in.',
          options: [
            {
              text: 'A slow part makes the fast one slow down; without it, queues grow until memory runs out',
              isCorrect: true,
            },
            {
              text: 'Extra pressure on the database to make it faster; without it, the database works at half its speed',
            },
            {
              text: 'A way to send data backwards to the client; without it, the client can only receive and never send',
            },
            { text: 'A setting for the cloud network; without it, all requests use one router' },
          ],
        },
        {
          key: 'products-s7',
          guideHeading: 'Strong and eventual',
          text: 'Strong or eventual consistency: what does a user see with each one, in an example?',
          explanation:
            'With strong consistency, a read after a write always sees it, wherever it runs. With eventual consistency, copies catch up after a short time: your new comment shows on your phone, and on your laptop a second later. That is fine for comments and likes, not for a bank balance or a booking.',
          options: [
            {
              text: 'Strong: every read sees the latest write; eventual: another device may miss a comment for a second',
              isCorrect: true,
            },
            {
              text: 'Strong: data is saved twice; eventual: data is saved once, and nobody can ever notice the difference',
            },
            {
              text: 'Strong: writes are encrypted; eventual: writes are public until a nightly job encrypts all of them',
            },
            {
              text: 'Strong: the app never goes down; eventual: the app goes down every night for a short maintenance',
            },
          ],
        },
        {
          key: 'products-s8',
          guideHeading: 'CAP and PACELC',
          text: 'What does the CAP theorem really say, and why is “pick two of three” misleading?',
          explanation:
            'Partitions are not optional: networks fail. So the real question is what happens when they do. Either some nodes refuse requests (consistent, not available), or they answer with data that may be stale (available, not consistent). When the network is fine, nothing forces that choice.',
          options: [
            {
              text: 'A system can be fast, cheap and correct at most two at a time, and every database chooses its two at install',
            },
            {
              text: 'A system can have only two of three servers running at once, so the third always waits as a backup',
            },
            {
              text: 'During a network split, a system must choose consistency or availability; without a split, it can have both',
              isCorrect: true,
            },
            {
              text: 'A system must always drop one of the three properties forever, and most systems drop consistency',
            },
          ],
        },
        {
          key: 'products-s9',
          guideHeading: 'CAP and PACELC',
          text: 'What does PACELC add to CAP?',
          explanation:
            'P-A-C: on a Partition, choose Availability or Consistency. E-L-C: Else, choose Latency or Consistency. Waiting for replicas in other regions to confirm a write makes it consistent and slow. Answering from the nearest copy is fast and maybe stale. That choice is made every day, not only during failures.',
          options: [
            {
              text: 'A rule that every partition must be repaired within one second, or the system shuts down for good',
            },
            {
              text: 'Even without a network split, a system chooses between low latency and consistency',
              isCorrect: true,
            },
            {
              text: 'Two more properties, privacy and cost, which every system must also choose between at the start',
            },
            { text: 'A proof that consistency always matters more than availability in a system' },
          ],
        },
        {
          key: 'products-s10',
          guideHeading: 'Guarantees for one user',
          text: 'Which guarantees can you give one user without strong consistency for everybody, and how?',
          explanation:
            'Users rarely care if others see their change a second later, but they notice when their own change disappears after a reload, or when a refresh shows older data than before. Reading from the primary for a few seconds after a write, or remembering the last version they saw, solves both.',
          options: [
            {
              text: 'None at all: without strong consistency for everybody, no user can ever see their own latest change',
            },
            {
              text: 'Exactly the same as strong consistency, by caching each page in the browser of that user for a day',
            },
            {
              text: 'A full copy of the whole database on their device, which they sync once a week with the server',
            },
            {
              text: 'Reading their own writes and never going back in time, by routing them to fresh copies for a while',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-s11',
          guideHeading: 'Exactly once',
          text: 'Why is “exactly once” delivery impossible, and what do systems that promise it really do?',
          explanation:
            'If the consumer handled a message but its “done” got lost, the sender can’t tell this apart from a message that never arrived, so it sends again. “Exactly once” in practice means at-least-once delivery plus deduplication or idempotent processing, for example an id stored in the same transaction as the work.',
          options: [
            {
              text: 'It is possible with a fast network; such systems simply send each message over a faster connection',
            },
            {
              text: 'A lost “done” forces a resend; such systems deliver each message at least once and deduplicate',
              isCorrect: true,
            },
            {
              text: 'It is possible with a paid plan; such systems keep each message on two disks before they deliver it',
            },
            {
              text: 'It is impossible only in old systems; modern brokers deliver each message once without any extra work',
            },
          ],
        },
        {
          key: 'products-s12',
          guideHeading: 'Time and order',
          text: 'Why can’t you order events by the clocks of different machines, and what do you use instead?',
          explanation:
            'Two servers can be milliseconds or seconds apart, and NTP can move a clock backwards. An event can then look older than its cause. A counter from one place (a database sequence, a partition of a log) gives a clear order. Logical clocks, such as Lamport clocks, order events by what each node has seen.',
          options: [
            {
              text: 'Clocks drift and jump; use one sequence from a single writer, or logical clocks that count events',
              isCorrect: true,
            },
            {
              text: 'Clocks can only show seconds; use clocks with milliseconds, which never differ between two machines',
            },
            {
              text: 'Clocks are always right but slow to read; read them once at startup and add the time since then',
            },
            {
              text: 'Clocks depend on the time zone; use UTC everywhere, which makes all machines agree to the microsecond',
            },
          ],
        },
        {
          key: 'products-s13',
          guideHeading: 'Sagas',
          text: 'An order and a payment live in two services and must change together. Why is two-phase commit rare, and what is a saga?',
          explanation:
            'Two-phase commit holds locks in all participants until the coordinator decides, and most APIs, such as a payment provider, don’t take part in it anyway. A saga does local transactions one after another: create the order, charge the card, reserve stock. If a step fails, earlier steps are undone with compensating actions, such as a refund.',
          options: [
            {
              text: 'It is too new and not supported yet; a saga is one big transaction that covers both of the services',
            },
            {
              text: 'It needs two databases of the same brand; a saga copies one database into the other one every night',
            },
            {
              text: 'It is too fast to be reliable; a saga waits a fixed time between steps, so nothing can go wrong',
            },
            {
              text: 'It blocks everyone if the coordinator fails; a saga is a chain of local steps, each with an undo',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-s14',
          guideHeading: 'Sagas',
          text: 'A saga with a central coordinator, or services that react to each other’s events: what does each cost when step 3 of 5 fails?',
          explanation:
            'With orchestration, one component knows the steps, their state and what to undo. It is easy to follow and to change, but it is one more thing to run. With choreography, each service reacts to events, which keeps them loose, but nobody sees the whole flow, and failures halfway are hard to trace and fix.',
          options: [
            {
              text: 'A coordinator can never fail, so it costs nothing; events alone need no undo steps when a step fails',
            },
            {
              text: 'Both cost the same: step 3 of 5 can never fail when every service checks its input carefully first',
            },
            {
              text: 'A coordinator keeps the flow and each undo step in one place; with events, nobody sees the flow',
              isCorrect: true,
            },
            {
              text: 'Events alone are always safer; a coordinator must restart the whole saga from the first step again',
            },
          ],
        },
        {
          key: 'products-s15',
          guideHeading: 'Leaders and quorums',
          text: 'What is leader election for, and what goes wrong when two nodes both think they lead?',
          explanation:
            'Some work needs one owner: a scheduled job, the writer of a partition. A paused or cut-off leader may not know it was replaced and keep writing. A fencing token is a number that grows with each new leader. Storage rejects writes with an older number, so the old leader can do no harm.',
          options: [
            {
              text: 'It picks the fastest server for all requests; two leaders only share the load, which is good',
            },
            {
              text: 'It chooses which developer may deploy; two leaders only make the deploy take twice as long',
            },
            {
              text: 'A job must run on one node only; two leaders run it twice, unless storage checks a fencing token',
              isCorrect: true,
            },
            {
              text: 'It names the oldest server as the boss; two leaders are impossible, there is only one oldest',
            },
          ],
        },
        {
          key: 'products-s16',
          guideHeading: 'Leaders and quorums',
          text: 'Why do systems such as etcd run on an odd number of nodes, and what is a quorum?',
          explanation:
            'A decision needs a majority, so two halves of a split network can’t both decide. With 3 nodes the majority is 2, so one may fail. With 4 the majority is 3, so still only one may fail. With 5, two may fail. That is why clusters of this kind have 3, 5 or 7 nodes.',
          options: [
            {
              text: 'A quorum is a majority; 4 nodes survive one failure, like 3, so the fourth adds only cost',
              isCorrect: true,
            },
            {
              text: 'An odd number is needed for the load balancer; a quorum is the list of all nodes that are online',
            },
            {
              text: 'Even numbers break the config file; a quorum is the node with the most free memory',
            },
            {
              text: 'Odd numbers make elections faster; a quorum is a backup node that only starts when another fails',
            },
          ],
        },
        {
          key: 'products-s17',
          guideHeading: 'Caches on many servers',
          text: 'Several servers cache the same data. How do you invalidate it, and how wrong may it be in the meantime?',
          explanation:
            'A time to live sets the upper limit of staleness. A message such as “product 42 changed” lets each server drop its copy at once, but messages can be late or lost, so keep the time limit too. Prices in a cart may need to be fresh, a product description can be minutes old.',
          options: [
            {
              text: 'Never invalidate it: once something is in a cache, it stays correct as long as the server runs',
            },
            {
              text: 'Restart all servers after each change; the data is correct again once the last server is back',
            },
            {
              text: 'Let each server ask the others before every read, so that no cache can ever hold old data',
            },
            {
              text: 'Expire it after a time and send a change event to every server; decide per data how stale it may be',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-s18',
          guideHeading: 'Changing an event',
          text: 'A service publishes “OrderPlaced”. What happens to its consumers when the event’s shape changes?',
          explanation:
            'Events are an API, and you often don’t know all consumers. Adding an optional field is safe if consumers ignore what they don’t know. Renaming or removing breaks them, possibly days later when an old event is read again. A schema registry can check changes, and a second version can run beside the first until everyone has moved.',
          options: [
            {
              text: 'Nothing ever: consumers read events as plain text, so a different shape can’t break any of them',
            },
            {
              text: 'Renamed or removed fields break them; add optional fields only, or publish a second version',
              isCorrect: true,
            },
            {
              text: 'They update themselves: the broker translates the old shape into the new one for each consumer',
            },
            {
              text: 'They stop and wait: the broker holds events until every consumer has new code',
            },
          ],
        },
        {
          key: 'products-s19',
          guideHeading: 'Event sourcing',
          text: 'What is event sourcing, and when is it worth its price?',
          explanation:
            'An account is then not a balance column but the list “deposited 100, withdrew 30”. You can rebuild any past state and add new views later. The price: every query needs a projection built from events, old events must stay readable forever, and the model is unfamiliar to most developers.',
          options: [
            {
              text: 'You store only the latest state and delete old rows; worth it in every app to save disk space',
            },
            {
              text: 'You store every change as an event and derive the state; worth it when history and audits are central',
              isCorrect: true,
            },
            {
              text: 'You send every change by email to the team; worth it when the team is small and reads every message',
            },
            {
              text: 'You log every click in the browser; worth it only for analytics on the client side',
            },
          ],
        },
        {
          key: 'products-s20',
          guideHeading: 'CQRS',
          text: 'What is CQRS, and how is it different from simply reading from a replica?',
          explanation:
            'Command Query Responsibility Segregation. The write side checks rules on a model built for changes. Read models are built for screens, often denormalized, sometimes in another store such as a search index, and updated from events. A replica gives more of the same; CQRS gives different shapes, with a delay to handle.',
          options: [
            {
              text: 'It is another name for a replica; both copy the same tables to a second server for reading',
            },
            {
              text: 'It means every query runs twice, once on each server, and the faster answer wins the race',
            },
            {
              text: 'It is a security rule that blocks reads during writes, while a replica allows both at once',
            },
            {
              text: 'Writes and reads get different models shaped for each job; a replica copies the same tables',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Reliability and operations',
      description: 'Targets, incidents, deploys, failure, cost',
      color: 'orange',
      guide: readGuide('products/reliability'),
      questions: [
        {
          key: 'products-r1',
          guideHeading: 'SLI, SLO and SLA',
          text: 'What are an SLI, an SLO and an SLA? Give one example of each.',
          explanation:
            'The indicator is what you measure, such as the share of requests answered fast and without error. The objective is your own target for it over a period. The agreement is a promise to customers with a penalty, so it is set looser than the objective, to leave room before money is lost.',
          options: [
            {
              text: 'Three names for the same uptime number, used by different teams: 99.9%, 99.9% and 99.9% again',
            },
            {
              text: 'A measure, a target and a contract: fast requests, 99.9% of them a month, refunds below 99.5%',
              isCorrect: true,
            },
            {
              text: 'Kinds of servers: one for logs, one for metrics, and one that serves the website to users',
            },
            {
              text: 'Three stages of a project: the idea, the prototype, and the first version that goes to production',
            },
          ],
        },
        {
          key: 'products-r2',
          guideHeading: 'Error budgets',
          text: 'Why is 100% availability the wrong target? What is an error budget, and what happens when it is used up?',
          explanation:
            'Users can’t tell 99.99% from 100%, because their own network fails more often, but the cost of each nine grows fast. With an SLO of 99.9%, the remaining 0.1% is a budget for risk: deploys, experiments, migrations. While budget is left, ship fast. When it is used up, the team works on reliability first.',
          options: [
            {
              text: 'It is too easy to reach; the budget is money for new servers, and when it is gone the team buys fewer',
            },
            {
              text: 'It is the right target for every product; the budget is the number of bugs a team may write per sprint',
            },
            {
              text: 'Users can’t tell the last nine; the budget is allowed failure, and when it’s used up, risky releases stop',
              isCorrect: true,
            },
            {
              text: 'It is impossible to measure; the budget is the time for meetings, and when it is gone meetings stop',
            },
          ],
        },
        {
          key: 'products-r3',
          guideHeading: 'Counting nines',
          text: 'How much downtime per month do 99.9% and 99.99% allow, and what does the extra nine cost?',
          explanation:
            'A 30-day month has 43,200 minutes, and 0.1% of that is 43 minutes; 0.01% is about 4 minutes. In 4 minutes nobody gets paged, logs in and fixes anything, so every failure must be handled automatically: redundant parts, failover, safe deploys. That is why each nine costs much more than the one before.',
          options: [
            {
              text: 'About 43 minutes and about 4 minutes; the extra nine costs automatic failover for everything',
              isCorrect: true,
            },
            {
              text: 'About 9 hours and about 1 hour; the extra nine costs nothing: better servers make up the difference',
            },
            {
              text: 'About 43 seconds and about 4 seconds; the extra nine costs one more server in the same data center',
            },
            {
              text: 'About 3 days and about 7 hours; the extra nine costs one more person who watches the dashboards',
            },
          ],
        },
        {
          key: 'products-r4',
          guideHeading: 'Alerts',
          text: 'What should wake someone up at night, and why do alerts on high CPU often wake people for nothing?',
          explanation:
            'A server at 90% CPU that answers fast is fine. An alert should mean “users are hurting now, act now”, for example when errors use up the monthly budget much faster than normal. Causes such as CPU, disk or queue length belong on dashboards and in tickets, not in a page at 3 a.m.',
          options: [
            {
              text: 'Symptoms users feel, such as errors that burn the error budget; high CPU often hurts nobody',
              isCorrect: true,
            },
            {
              text: 'Every warning in the logs, so that nothing is missed; high CPU is the only alert that is always real',
            },
            {
              text: 'Nothing at all: all alerts can wait until the morning, when the whole team can look at them together',
            },
            {
              text: 'Every deploy of every team, so that someone watches it; high CPU alerts only fire during deploys',
            },
          ],
        },
        {
          key: 'products-r5',
          guideHeading: 'The four golden signals',
          text: 'What are the four golden signals, and what does each one tell you?',
          explanation:
            'They come from Google’s SRE book. Latency: how long requests take, with failed ones counted apart. Traffic: how much demand there is. Errors: the share of requests that fail. Saturation: how close the most limited resource is to full. If you can watch only four things, watch these.',
          options: [
            {
              text: 'CPU, memory, disk and network: the four parts of a server that fail first, in this exact order',
            },
            { text: 'Users, sessions, pages and clicks: numbers for the monthly marketing report' },
            {
              text: 'Latency, traffic, errors, saturation: how slow, how busy, how broken, how full',
              isCorrect: true,
            },
            {
              text: 'Logs, metrics, traces and alerts: the four tools that every team must buy before it goes live',
            },
          ],
        },
        {
          key: 'products-r6',
          guideHeading: 'During an incident',
          text: 'Production is down. What are the first steps, and who does what during the incident?',
          explanation:
            'An incident lead coordinates and decides; others investigate, and someone writes updates for support and users. The first goal is mitigation: roll back, turn off a flag, add capacity. The deep cause can wait for the postmortem. One channel with a timeline keeps everyone on the same page.',
          options: [
            {
              text: 'Everyone debugs on their own laptop in silence, and the first person who finds the bug tells the others',
            },
            {
              text: 'Name one lead, open one channel, stop the harm first, find the cause later, and update people often',
              isCorrect: true,
            },
            {
              text: 'Find the root cause first and write the fix with tests, even if the site stays down for a few hours',
            },
            {
              text: 'Wait for the cloud provider to fix it; most outages come from the provider and pass by themselves',
            },
          ],
        },
        {
          key: 'products-r7',
          guideHeading: 'Postmortems',
          text: 'What makes a good postmortem, and why should it blame no one?',
          explanation:
            'If people fear punishment, they hide the details that explain the failure. The useful question is “why did the system let this happen?” A good postmortem shows what happened when, how many users it hit, what made it possible, what went well, and a few actions with owners and dates.',
          options: [
            {
              text: 'The name of the person who made the mistake, so that it doesn’t happen again with the same person',
            },
            {
              text: 'A short apology to the users and nothing else; details are only needed for incidents that cost money',
            },
            {
              text: 'A copy of all logs from that day, so that anyone can read through them later and find the cause',
            },
            {
              text: 'A timeline, impact, causes and actions with owners; without blame, people say what really happened',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-r8',
          guideHeading: 'Deploy strategies',
          text: 'Rolling, blue-green and canary deploys: how does each one work, and what does each cost?',
          explanation:
            'Rolling needs no extra servers, but for a while old and new versions run together. Blue-green needs a second full environment, and switching back is instant. A canary sends a small share of traffic to the new version and compares its errors and latency, which needs good metrics to be worth anything.',
          options: [
            {
              text: 'All three stop the old version, install the new one and start it; they differ only in their names',
            },
            {
              text: 'Rolling swaps copies one by one; blue-green flips all traffic to a second setup; canary tries a few users',
              isCorrect: true,
            },
            {
              text: 'Rolling deploys at night, blue-green during the day, canary on the weekend when traffic is low',
            },
            {
              text: 'Rolling is for databases, blue-green is for frontends, and canary is only for mobile apps in the stores',
            },
          ],
        },
        {
          key: 'products-r9',
          guideHeading: 'Rollback or fix forward',
          text: 'A deploy went wrong. Roll back or fix forward, and what can make a rollback impossible?',
          explanation:
            'Going back to the last good version is usually the fastest way to stop the harm. It fails when the new version did something the old one can’t handle: dropped a column, wrote data in a new format, sent emails or charged cards. That is why schema changes are split into steps that work with both versions.',
          options: [
            {
              text: 'Roll back when you can; it is impossible after a migration that changed data or after messages went out',
              isCorrect: true,
            },
            {
              text: 'Always fix forward; a rollback is impossible in every system: old code can’t run a second time',
            },
            {
              text: 'Always roll back; nothing can make it impossible: a deploy never changes anything except code',
            },
            {
              text: 'Wait a day and decide then; a rollback is only impossible when the team has gone home for the day',
            },
          ],
        },
        {
          key: 'products-r10',
          guideHeading: 'Deploy is not release',
          text: 'Why should deploying code and releasing a feature be two separate steps?',
          explanation:
            'With feature flags, code can be in production for days before anyone sees it. Turning it on for 1%, then 10%, then everyone is a release, and turning it off takes seconds, without a new deploy. Deploys become boring and frequent, and a feature launch no longer depends on a deploy that day.',
          options: [
            {
              text: 'Deploys are done by developers and releases by managers, who may never work together',
            },
            {
              text: 'A deploy is only for the backend and a release is only for the frontend, so they need two teams',
            },
            {
              text: 'Two steps are slower, which gives the testers more time; the risk of each step stays the same',
            },
            {
              text: 'Code goes out switched off and is turned on later for some users, so each step is small and safe',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-r11',
          guideHeading: 'Graceful degradation',
          text: 'The recommendation service of a shop is down. What does graceful degradation look like here?',
          explanation:
            'Decide in advance which parts are essential and which are extras. An extra that fails should get a short timeout and a fallback: cached results, a simple default, or nothing. A product page without recommendations still sells. A page that waits 30 seconds for them doesn’t.',
          options: [
            {
              text: 'The whole shop shows an error page until the recommendations are back, so the data stays consistent',
            },
            {
              text: 'The page waits for the recommendations as long as needed, so that the customer gets the full page',
            },
            {
              text: 'The page shows bestsellers or hides that block, and search and checkout keep working',
              isCorrect: true,
            },
            {
              text: 'The shop moves all customers to a waiting room, so that the recommendation service can restart',
            },
          ],
        },
        {
          key: 'products-r12',
          guideHeading: 'Recovery targets',
          text: 'What are RPO and RTO, and how do they decide your backups and failover?',
          explanation:
            'The recovery point objective is how far back in time you may lose data, for example 5 minutes. The recovery time objective is how long you may be down, for example 1 hour. A nightly backup means up to a day of lost data. Five minutes needs continuous log shipping or a replica, and tested restores.',
          options: [
            {
              text: 'Two tools for backups that run in the cloud; they decide which provider you use, and nothing else in the setup',
            },
            {
              text: 'The read and the write speed of the disk; they decide how big the database server must be',
            },
            {
              text: 'How much data you may lose and how long a restore may take; they decide if nightly copies are enough',
              isCorrect: true,
            },
            {
              text: 'Two kinds of bugs in the restore code; they decide how many tests the backup script needs',
            },
          ],
        },
        {
          key: 'products-r13',
          guideHeading: 'Losing a region',
          text: 'A whole region of your cloud provider goes down. What does it take to survive that, and is it worth it?',
          explanation:
            'Surviving a region means copying data across regions, keeping enough capacity there, moving traffic with DNS or a global load balancer, and testing it, all of which costs money and complexity. Many products choose several availability zones in one region, which covers the common failures much cheaper.',
          options: [
            {
              text: 'Data copied to another region, a way to move traffic, and practice; often several zones are enough',
              isCorrect: true,
            },
            {
              text: 'Nothing: a region never fails completely, so the question only comes up in interviews, not in practice',
            },
            {
              text: 'A second account at the same provider in the same region, which keeps working when the first one fails',
            },
            {
              text: 'A bigger server in the same region, which has more power and so survives what smaller ones can’t',
            },
          ],
        },
        {
          key: 'products-r14',
          guideHeading: 'Single points of failure',
          text: 'What is a single point of failure, and how do you find them in a diagram of your system?',
          explanation:
            'Go through each box and arrow and ask “what if this disappears?” One database primary, one load balancer, one DNS provider, one region, an expired certificate, or the one person who knows how deploys work. Then decide which ones are worth a second copy.',
          options: [
            {
              text: 'The most expensive server in the diagram; find it by comparing the prices on the monthly cloud bill',
            },
            {
              text: 'The newest service in the system; find it by sorting the repositories by the date they were made',
            },
            {
              text: 'The part with the most lines of code; find it by counting the lines in each folder of the repository',
            },
            {
              text: 'A part whose failure stops everything; find each one that exists once, including people and providers',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-r15',
          guideHeading: 'Load shedding',
          text: 'When do you drop requests on purpose, and which ones go first?',
          explanation:
            'An overloaded server that tries to serve everyone often serves no one in time. Rejecting some requests early, with 503 or 429, keeps the rest fast. Rank traffic by value: a checkout is worth more than a prefetch, a logged-in user more than a crawler, a first try more than a retry.',
          options: [
            {
              text: 'Never: every request must be served, even if each one then waits a minute for its answer',
            },
            {
              text: 'When overload would slow everything down; drop background work and retries before checkouts',
              isCorrect: true,
            },
            {
              text: 'At random every evening, to test the system; the slowest requests, payments, go first',
            },
            {
              text: 'Whenever a user sends more than one request a minute, starting with the users who pay the most',
            },
          ],
        },
        {
          key: 'products-r16',
          guideHeading: 'Planning for a peak',
          text: 'How do you prepare the system for a known peak, such as Black Friday?',
          explanation:
            'A load test shows which part breaks first. Automatic scaling takes minutes and doesn’t help a database or a third-party limit, so add capacity ahead and warm caches. Stop risky deploys for the period. Agree which extras can be turned off, and who is on call.',
          options: [
            {
              text: 'Do nothing special; automatic scaling handles any peak, also when the database is the limit',
            },
            {
              text: 'Load test it, add capacity early, freeze risky changes, and agree what to turn off',
              isCorrect: true,
            },
            {
              text: 'Deploy a large new feature the night before, so that customers find something new on the day',
            },
            { text: 'Turn off monitoring during the peak; alerts only distract a busy team' },
          ],
        },
        {
          key: 'products-r17',
          guideHeading: 'Chaos engineering',
          text: 'What is chaos engineering, and what must be true before you try it?',
          explanation:
            'You predict “if one database replica dies, requests keep working”, then kill one and watch. Start small, in staging or with a small share of traffic, during working hours, with a stop button. If you can’t see the system’s health clearly, the experiment only creates outages.',
          options: [
            {
              text: 'Letting developers deploy without reviews; you need a team that is brave enough to accept bugs',
            },
            {
              text: 'Writing code without any plan; you need a deadline that is close enough to leave no time for one',
            },
            {
              text: 'Deleting production data at random; you need permission from the users whose data gets deleted',
            },
            {
              text: 'Controlled tests that break things on purpose; first you need monitoring and a way to stop',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-r18',
          guideHeading: 'Cloud cost',
          text: 'How do you keep the cloud bill under control, and which costs surprise teams most often?',
          explanation:
            'Tag every resource with its team, show each team its own costs, and alert when they jump. Servers are usually expected. The surprises are traffic out of the cloud, NAT gateways, logs and metrics that grow with every new line of logging, and test environments that nobody turned off.',
          options: [
            {
              text: 'Owners and budget alerts per team; data leaving the cloud, log volume and idle resources surprise most',
              isCorrect: true,
            },
            {
              text: 'One person reads the bill once a year; server prices surprise teams most, with new prices each day',
            },
            {
              text: 'Turn off all servers at night; the price of the code editor surprises teams most, year after year',
            },
            {
              text: 'Use only the free tier forever; nothing can surprise a team that never pays for anything in the cloud',
            },
          ],
        },
        {
          key: 'products-r19',
          guideHeading: 'On call',
          text: 'What makes being on call sustainable, and which signs show that it is broken?',
          explanation:
            'A healthy rotation has enough people that each shift comes rarely, pages that need a human, and a runbook for each alert. Broken signs: the same alert every week without a fix, people too tired to work the next day, and only one person who can solve real problems.',
          options: [
            {
              text: 'One expert always on call; signs of trouble are vacations with nobody to answer',
            },
            {
              text: 'Pages for every log warning; signs of trouble are quiet nights, which mean the alerts are broken',
            },
            {
              text: 'Few useful pages and enough people; signs of trouble are the same page every week',
              isCorrect: true,
            },
            {
              text: 'No on-call at all; signs of trouble are only visible in the yearly report about user complaints',
            },
          ],
        },
        {
          key: 'products-r20',
          guideHeading: 'Toil',
          text: 'What is toil, and how do you decide what to automate?',
          explanation:
            'Restarting a stuck job by hand every week, copying data for each new customer, rotating keys manually: these grow with the product and teach nothing. Compare the time it takes per month with the cost of automating it, and add the risk of mistakes in the manual version.',
          options: [
            { text: 'Any hard work, such as design; automate the design work first' },
            {
              text: 'Work that only seniors can do; automate it so that juniors can leave the company without risk',
            },
            {
              text: 'Meetings with users; automate them with a chatbot, so the team never needs to talk to anyone',
            },
            {
              text: 'Manual, repeated work that grows with usage; automate what is frequent or error-prone',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Architecture decisions',
      description: 'Boundaries, trade-offs, change over time',
      color: 'silver',
      guide: readGuide('products/decisions'),
      questions: [
        {
          key: 'products-a1',
          guideHeading: 'Architectural decisions',
          text: 'Which decisions count as architecture, and which don’t?',
          explanation:
            'A useful test is the cost of changing your mind. Splitting the system into services, choosing how they talk, picking the main database, deciding where state lives: all of these are hard to undo. The name of a function or the choice of a date library is easy to change, so it rarely needs an architecture discussion.',
          options: [
            {
              text: 'Those that are expensive to change later, such as boundaries and data stores; not names of variables',
              isCorrect: true,
            },
            {
              text: 'Every decision a senior developer makes; decisions by juniors are never part of the architecture',
            },
            {
              text: 'Only the choice of the cloud provider; everything else in the system is a detail of the implementation',
            },
            {
              text: 'Only what appears on a diagram with boxes and arrows; anything that can’t be drawn is not architecture',
            },
          ],
        },
        {
          key: 'products-a2',
          guideHeading: 'Decision records',
          text: 'What is an architecture decision record, and what does it contain?',
          explanation:
            'Months later, people ask “why did we do this?” An ADR answers in a page: what we knew, what we chose, what it costs, and what else we considered. It is not edited afterwards; a new record replaces an old one. Kept next to the code, it shows how the thinking changed.',
          options: [
            {
              text: 'A recording of the meeting where the decision was made, kept as a video for new team members',
            },
            {
              text: 'A database table that logs each deploy, with the commit, the time and the name of the developer',
            },
            {
              text: 'A short note per decision: the context, the choice, its consequences and the options left out',
              isCorrect: true,
            },
            {
              text: 'A list of all libraries with their versions, which the build tool generates on every single run',
            },
          ],
        },
        {
          key: 'products-a3',
          guideHeading: 'Comparing options',
          text: 'How do you compare two options in a design review, so that the decision is more than taste?',
          explanation:
            'First agree on what matters for this case: maybe latency, cost and how well the team knows it, not everything at once. Compare both options on those points. Where you are guessing, a short spike gives real numbers. Also ask how easy the decision is to reverse: easy ones can be made fast.',
          options: [
            {
              text: 'Pick the option with more stars on GitHub; the number of users settles every technical question',
            },
            {
              text: 'Name the qualities that matter here, rate both against them, and test the biggest unknown',
              isCorrect: true,
            },
            {
              text: 'Let the most senior person in the room decide alone, to keep the review short and avoid arguments',
            },
            {
              text: 'Choose the newer technology every time, so that the team learns something new from each project',
            },
          ],
        },
        {
          key: 'products-a4',
          guideHeading: 'Coupling and cohesion',
          text: 'What are coupling and cohesion? Give an example of each going wrong.',
          explanation:
            'High coupling: service A reads the tables of service B, so B can’t change its schema without breaking A. Low cohesion: a `utils` module where dates, prices and emails live together, so every change touches it. Aim for parts that change for one reason and depend on each other through small, stable interfaces.',
          options: [
            {
              text: 'How fast two services talk, and how many servers one service runs on; a slow network and one server',
            },
            {
              text: 'How many developers own a module, and how often they meet; a missing owner and a cancelled meeting',
            },
            {
              text: 'The length of a file and the number of its comments; a file of 3,000 lines and no comments',
            },
            {
              text: 'How much parts depend on each other, and how well a part holds together; shared tables, a `utils` dump',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-a5',
          guideHeading: 'Modular monolith',
          text: 'What is a modular monolith, and how do you stop its modules from growing into each other?',
          explanation:
            'It keeps the simple deploy and the in-process calls of a monolith, but with borders inside. A lint rule or package boundaries stop imports of another module’s internals, and no module touches another one’s tables. If a module later needs to become a service, its border is already there.',
          options: [
            {
              text: 'Many small apps deployed together on one server; each module may still read all other modules’ tables',
            },
            {
              text: 'One deployable app with clear modules; each has a public API and its own tables, checked by tools',
              isCorrect: true,
            },
            {
              text: 'An old monolith split into folders by file type; modules grow together, and nothing can stop that',
            },
            {
              text: 'A monolith with one module per developer; each developer agrees by email not to touch the others',
            },
          ],
        },
        {
          key: 'products-a6',
          guideHeading: 'Bounded contexts',
          text: 'What is a bounded context, and how does it help to find the borders between services?',
          explanation:
            'The idea comes from domain-driven design. In shipping, a “product” has a weight and a size; in the catalog, it has photos and a description. Each area keeps its own model and words. Borders drawn along such areas tend to be stable, because the people and rules behind them are different.',
          options: [
            {
              text: 'An area where each word has one meaning; where the meaning changes, a border is likely',
              isCorrect: true,
            },
            {
              text: 'A limit on the number of lines in a service; when a service reaches it, it is split in two parts',
            },
            {
              text: 'A security zone in the network; services in different zones can’t call each other at any time',
            },
            {
              text: 'A folder for all shared types; every service imports it, so the borders between them disappear',
            },
          ],
        },
        {
          key: 'products-a7',
          guideHeading: 'Bounded contexts',
          text: '“Customer” means something different to sales, billing and support. What do you do about it in the code?',
          explanation:
            'One giant `Customer` with 80 fields couples every team to every other one: a change for billing can break support. Instead, sales has a lead, billing an account with payment data, support a contact with tickets. They share an id, and code at the border translates between them.',
          options: [
            {
              text: 'Build one `Customer` class with every field that any team needs, so that all of them share one truth',
            },
            {
              text: 'Let each team rename the word in its code, so that the word “customer” no longer appears anywhere',
            },
            {
              text: 'Ask the three teams to agree on one meaning, and keep only the fields that all of them really use',
            },
            {
              text: 'Give each area its own model with its own fields, linked by an id and translated at the borders',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-a8',
          guideHeading: 'Conway’s law',
          text: 'What does Conway’s law say, and how can you use it on purpose?',
          explanation:
            'Three teams that rarely talk tend to build three parts with narrow interfaces, and one team builds one tightly connected thing. If you want independent services, give each one a team that owns it end to end. This is sometimes called the inverse Conway maneuver.',
          options: [
            {
              text: 'Each new developer doubles the speed of a team; hire more developers to finish a late project sooner',
            },
            {
              text: 'Every system becomes slower over time; rewrite each system from scratch every three years',
            },
            {
              text: 'Systems copy the communication of the teams that build them; shape teams around the system you want',
              isCorrect: true,
            },
            {
              text: 'Code that is not tested breaks within a year; write tests for every line before you write the code',
            },
          ],
        },
        {
          key: 'products-a9',
          guideHeading: 'Moving a part out',
          text: 'When is it worth moving a part out of a monolith, and which part do you move first?',
          explanation:
            'A separate service costs network calls, deploys and monitoring, so it needs a reason: it scales differently, changes much faster, or another team owns it. A part with clear borders and few calls into the rest, such as sending emails or creating PDFs, is a good first step. The core comes last, if at all.',
          options: [
            {
              text: 'Always, as soon as the monolith has more than ten files; start with the core, which matters most',
            },
            {
              text: 'Never: a monolith can grow forever, and moving parts out is a trend that passes after some years',
            },
            {
              text: 'When it needs its own scaling, deploys or team; start at the edge, with few dependencies',
              isCorrect: true,
            },
            {
              text: 'When a new developer joins the team; start with the part that the new developer knows the least',
            },
          ],
        },
        {
          key: 'products-a10',
          guideHeading: 'Strangler fig',
          text: 'What is the strangler fig pattern, and how do you replace an old system with it?',
          explanation:
            'The name comes from a plant that grows around a tree until the tree is gone. A proxy or router sends each request to the old or the new system. Feature by feature, traffic moves to the new one, and each step can be checked and reversed. In the end, the old system has nothing left to do.',
          options: [
            {
              text: 'Put a router in front, move one feature at a time to the new system, and remove the old part last',
              isCorrect: true,
            },
            {
              text: 'Turn the old system off on one day and the new one on, after a long weekend of moving all the data',
            },
            {
              text: 'Run both systems with the same users and let them choose which one they prefer for each task',
            },
            {
              text: 'Copy the code of the old system into the new repository and change its language file by file',
            },
          ],
        },
        {
          key: 'products-a11',
          guideHeading: 'Rewrites',
          text: 'A team wants to rewrite the whole system from scratch. What do you ask before you agree?',
          explanation:
            'A full rewrite stops new features for months, while the old system still needs fixes and keeps changing. The old code also contains years of handled edge cases that nobody remembers. Often the real problem can be solved step by step, with the strangler fig pattern or by refactoring the worst parts.',
          options: [
            {
              text: 'Which programming language they want to use; choosing the language is the hardest part',
            },
            {
              text: 'How many developers they need; a rewrite is only a question of enough people and time',
            },
            {
              text: 'Nothing: if the team wants a rewrite, the old code is bad and replacing it is always right',
            },
            {
              text: 'What problem it solves, why small steps won’t do, and who runs the old system meanwhile',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-a12',
          guideHeading: 'Build or buy',
          text: 'Login, search, payments and email: build or buy? How do you decide for each one?',
          explanation:
            'Payments and email delivery are full of rules, fraud and edge cases that providers have solved for years. Login is similar, especially with passwords and social logins. Search depends: a provider is fine at first, but a shop that wins by its search may need its own. Count the price, the lock-in and the exit path.',
          options: [
            {
              text: 'Build all four yourself: owning every line of code is the only way to control quality',
            },
            {
              text: 'Buy what is not your product’s edge and is hard to get right; build what makes you different',
              isCorrect: true,
            },
            {
              text: 'Buy all four from the cheapest provider, and switch providers every year to keep prices low',
            },
            {
              text: 'Build login and payments, too important for security to trust anyone, and buy the other two',
            },
          ],
        },
        {
          key: 'products-a13',
          guideHeading: 'Lock-in',
          text: 'What is vendor lock-in, and when is it fine to accept it?',
          explanation:
            'Every useful service creates some lock-in, and avoiding it fully means building everything yourself on the lowest common denominator. Accept it where the provider saves you a lot, keep your data exportable, keep the provider behind your own small interface where cheap, and know roughly what leaving would cost.',
          options: [
            {
              text: 'A contract that forbids you to leave; it is never fine, and every provider must be easy to replace',
            },
            {
              text: 'The cost of leaving a provider; fine when its value is higher and you can still get your data out',
              isCorrect: true,
            },
            {
              text: 'A bug that blocks the login of users; it is fine as long as the provider fixes it within a day',
            },
            {
              text: 'A lock on a database row; it is fine for writes, and it is released at the end of the transaction',
            },
          ],
        },
        {
          key: 'products-a14',
          guideHeading: 'Calls or events',
          text: 'Direct calls or events between services: what does each choice do to coupling and to failures?',
          explanation:
            'A direct call is simple and gives an answer now, but if the other service is down or slow, so are you. An event in a queue lets the consumer handle it later, so one service can be down without breaking the other. The price: eventual consistency, duplicate deliveries to handle, and harder debugging.',
          options: [
            {
              text: 'Calls are always faster and safer; events are only used when the network doesn’t support HTTP',
            },
            {
              text: 'Events need both sides to be up at the same moment; calls work even when the other side is down',
            },
            {
              text: 'There is no difference; both create exactly the same coupling and fail in exactly the same way',
            },
            {
              text: 'Calls need both sides up and answer at once; events let them fail apart, but results come later',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-a15',
          guideHeading: 'Distributed monolith',
          text: 'What is a distributed monolith, and how do you recognize one?',
          explanation:
            'It has the costs of microservices, such as network calls and many deploys, without their benefit, independence. Signs: a change needs releases of four services in a fixed order, a shared database, one slow service makes all the others slow. A monolith running in several copies is just a scaled monolith.',
          options: [
            {
              text: 'Services that can’t change or deploy alone: they ship together, share tables and call in chains',
              isCorrect: true,
            },
            {
              text: 'A monolith that runs on several servers behind a load balancer; you see it by its number of servers',
            },
            {
              text: 'A set of services in different clouds; you recognize it by the different providers on the bill',
            },
            {
              text: 'A monolith written in several languages; you recognize it by the many file extensions in the repo',
            },
          ],
        },
        {
          key: 'products-a16',
          guideHeading: 'A shared database',
          text: 'Why is a database shared by several services called an anti-pattern, and when is it acceptable?',
          explanation:
            'Once two services read the same table, its schema is a contract that nobody owns, and nothing stops one from changing the other’s data. A read-only copy for reports, a short phase during a migration, or two services owned by the same team are common exceptions.',
          options: [
            {
              text: 'It is always slower than one database per service; it is acceptable only on the most expensive plans',
            },
            {
              text: 'It makes backups impossible; it is acceptable when every service writes into a separate column',
            },
            {
              text: 'It ties all services to one schema; acceptable for reports or during a migration',
              isCorrect: true,
            },
            {
              text: 'It breaks SQL transactions; it is acceptable when all services are written in the same language',
            },
          ],
        },
        {
          key: 'products-a17',
          guideHeading: 'Contract tests',
          text: 'Another team depends on your service. How do contract tests protect both teams?',
          explanation:
            'With consumer-driven contracts, the consumer records the requests it sends and the fields it reads. Your pipeline replays them against each change, so you learn before deploying that renaming a field breaks someone. It is faster and more focused than full end-to-end tests across both systems.',
          options: [
            {
              text: 'Both teams sign a paper contract, and a lawyer checks every release of the service before it ships',
            },
            {
              text: 'Your team runs the other team’s whole application in its tests, including its database and its UI',
            },
            {
              text: 'The other team tests your service in production every hour and sends an email when something breaks',
            },
            {
              text: 'The consumer writes down what it uses, and your CI checks every change against that',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'products-a18',
          guideHeading: 'Fitness functions',
          text: 'What is a fitness function in architecture? Give an example of one that runs in CI.',
          explanation:
            'The idea comes from evolutionary architecture: rules written as code keep holding while the system changes. Import rules, a bundle size limit, a maximum response time in a load test, or Quizgrid’s own test that fails when the right answer is too often the longest option are all fitness functions.',
          options: [
            {
              text: 'A test of how fast the developers type, which runs in CI and blocks a merge when they type too slowly',
            },
            {
              text: 'An automatic check of an architecture rule, such as “features never import each other’s internals”',
              isCorrect: true,
            },
            {
              text: 'A formula for the monthly cloud bill, which CI uses to pick the cheapest region for each deploy',
            },
            {
              text: 'A workout plan for the on-call team, which CI sends out after every night with an incident',
            },
          ],
        },
        {
          key: 'products-a19',
          guideHeading: 'Documentation people read',
          text: 'How do you document architecture so that people actually read it?',
          explanation:
            'The C4 model uses four zoom levels: the system and its users, its containers such as apps and databases, the components inside, and the code. The first two are often enough. Keep diagrams as code in the repository, so they change with the system, and link the decision records that explain the why.',
          options: [
            {
              text: 'In one long document of 200 pages, written once at the start of the project and then kept unchanged',
            },
            {
              text: 'Only in the heads of the senior developers, who explain it again to each person who asks them',
            },
            {
              text: 'Short, close to the code, with a few diagrams at different zoom levels and records of decisions',
              isCorrect: true,
            },
            {
              text: 'In comments above every function, so that the architecture is visible in each file of the code',
            },
          ],
        },
        {
          key: 'products-a20',
          guideHeading: 'Where to start',
          text: 'You join a team with a messy system. How do you decide what to fix first?',
          explanation:
            'Messy code that nobody touches costs little. Code that changes every week and breaks often costs a lot: version history shows these hotspots. Ask the people who work there what hurts. Then put tests around that part and improve it step by step, while delivering features, not instead of them.',
          options: [
            {
              text: 'Find where changes and bugs pile up, ask what slows the team most, and add tests there first',
              isCorrect: true,
            },
            {
              text: 'Start with the oldest file in the repository; age is the best sign of what needs fixing',
            },
            {
              text: 'Propose a full rewrite in your first week, while you still see the system with fresh eyes',
            },
            {
              text: 'Fix the code style everywhere first, so the whole system looks the same before real work starts',
            },
          ],
        },
      ],
    },
  ],
};
