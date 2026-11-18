# FinanceBud: one dashboard for every account

**Role:** Product owner (problem framing, requirements, design direction, prototype)
**Timeline:** 1 day, November 2026
**Built with:** AI-assisted product development ("vibe coding") using Claude
**Deliverables:** Product requirements document (PRD), 5 visual design directions, clickable web prototype

[Try the live prototype](PASTE-YOUR-NETLIFY-LINK-HERE)

---

# The problem

Cautious spenders can't see their whole financial picture, because their money is spread across apps that don't talk to each other.

A typical person has a checking account, two or more credit cards, a 401(k), an IRA or brokerage account, maybe some crypto, and a student or car loan. Each one has its own login and its own view. As a result, people:

- forget where some accounts are
- can't answer "what is my net worth today?" without a spreadsheet
- can't easily see how much came in and went out this month
- miss forgotten subscriptions, creeping spending and upcoming bills

**Opportunity:** a secure, read-only website that links every account automatically and turns it into one clear picture of net worth, cash flow, budgets and investments.

---

# Who it's for

I defined three personas, each with their own user journey through the product.

**Careful Casey, 25–34, young professional.** Checking, two credit cards, a student loan and a small brokerage account. Wants to stop overspending and build an emergency fund. Starts on the free plan and upgrades for budgets and goals.

**Scattered Sam, 30–50, multi-account investor.** 8+ accounts: 401(k), IRA, brokerage, crypto, mortgage, several cards. Wants one accurate net worth number and a clear view of their investments. A natural Premium customer.

**Household Hannah, 30–55, family money manager.** Manages money with a partner and wants a shared view of household spending, bills and goals, while each partner keeps some accounts private.

---

# My process

I used an AI-assisted workflow, and I made the product decisions at every step.

1. **Discovery:** before any building, I worked through 17 clarifying questions, one at a time: market, data sources, account types, business model, platform, security, scale, metrics, personas and AI data handling.
2. **Requirements:** turned those answers into a full PRD covering the problem, metrics, personas and journeys, MVP scope, technical approach, UI style and 30 corner cases.
3. **Design exploration:** reviewed four visual directions (calm, data-rich, playful, dark) and combined two into the final look.
4. **Prototype:** built a clickable web prototype with sample data, tested it on desktop and phone sizes, and kept improving it based on feedback. One change, for example, was moving navigation to a collapsible sidebar.

---

# Key product decisions

**Security is not a paid feature.** I first considered making two-step verification Premium-only. I reversed that decision: putting security behind a paywall hurts trust, creates liability if a free account is hacked, and goes against what banking partners and industry norms expect. Two-step verification is now free and required for everyone, and Premium gets *extra* security perks such as passkeys and new-device alerts.

**Freemium with a clear reason to upgrade.** Free covers up to 3 linked accounts, the dashboard, spending insights and basic alerts. Premium (about $8/month or $80/year) adds unlimited accounts, budgets, goals, investment breakdown, household sharing and the AI assistant. There's a 14-day trial with no card required, and users who don't subscribe drop back to Free and keep their data.

**Scoping a large MVP honestly.** All 8 advanced features went into the MVP, so I split the build into three phases (foundation, planning, depth) so the team can ship in stages.

**An AI assistant that states facts, not advice.** "Ask Bud" is opt-in only. It can read transactions to answer questions like "How much did I spend on food last month?", but never sees account numbers or logins, and the AI provider may not store or train on the data. It explains the user's numbers and doesn't give personal investment advice, which keeps it clear of US financial-advice rules.

**Household sharing that respects privacy.** One Premium plan covers 2 adults, each with their own login, and each person chooses which accounts to share.

---

# Design

I wanted FinanceBud to feel friendly and encouraging, not like a trading terminal. After comparing four directions, I combined the **friendly, rounded layout** of one with the **modern dark look** of another.

- Net worth is always the largest thing on the screen.
- The wording is warm: "Up $2,140 this month. Nice work!" and "Only $20 left, careful!"
- It follows the user's light or dark system setting, with a manual switch.
- Colour always comes with an arrow or words, so meaning never depends on colour alone.

*(Add: screenshot of the design options canvas, then 01-dashboard.png and 10-dashboard-light-mode.png)*

---

# The prototype

A clickable web prototype using realistic sample data:

- **Home:** net worth, money in and out, investments, debts, budgets, a savings goal, a net worth chart, recent activity
- **Spending:** month-by-month categories; changing one transaction's category also updates matching transactions
- **Budgets and goals:** limits and savings targets you can edit
- **Investments:** how the money is spread, 12-month returns and yearly fund fees
- **Bills:** recurring charges, price increases and possibly forgotten subscriptions
- **Accounts:** a pretend secure linking flow, reconnecting an account, and adding assets by hand
- **Ask Bud:** the AI assistant, with an opt-in privacy screen
- Works on desktop and phones, in dark and light mode

[Try the live prototype](PASTE-YOUR-NETLIFY-LINK-HERE)

*(Add: /embed of the live prototype, plus 08-ask-bud-conversation.png, 06-bills-and-subscriptions.png, 13-phone-dashboard.png)*

---

# Edge cases I planned for

The PRD lists 30 edge cases. A few examples:

- **A bank connection breaks:** keep showing the last data with its date, flag "needs sign-in", and email a reconnect link.
- **Money moves between your own accounts:** count it as a transfer, not as spending or income.
- **A Premium user downgrades with 10 accounts:** keep all their data, and let them choose which 3 accounts keep syncing.
- **A partner leaves the household:** the shared view ends, and each person keeps only their own data.
- **A user asks the AI for investment advice:** give facts and general education only, and explain why.

---

# How I'll measure success

| Metric | Year-one target |
| --- | --- |
| Sign-ups | 1,000 users |
| Activation (links an account in week 1) | 70% |
| Weekly engagement | 40% |
| Premium conversion | 5–8% |
| 3-month retention | 60% |
| Satisfaction | 4.5 / 5 or higher |

Technical targets: dashboard loads in under 1 second, clicks respond in under 200 ms, and the site is up 99.9% of the time.

---

# What I learned and what's next

- **Asking questions first saves rework.** Answering 17 clarifying questions up front settled the scope before any building started.
- **AI speeds up building, but the judgment is still mine.** The most valuable moments were decisions, like reversing the plan to make two-step verification Premium-only and limiting the AI to facts.
- **Prototype early.** Seeing a clickable version quickly led to better feedback, such as moving navigation to a collapsible sidebar.

**Next:** Phase 1 of the real product (real sign-up with two-step verification and bank linking in Plaid's test environment), then native phone apps.

[Read the full PRD](PASTE-YOUR-PRD-LINK-HERE) · [Try the live prototype](PASTE-YOUR-NETLIFY-LINK-HERE)
