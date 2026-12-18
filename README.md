# ChatGPT Dots, less frustration

![ChatGPT Dots, less frustration: a Dot in a Hawaiian shirt walks out of a messy office with a cocktail and a suitcase, saying "I'll finish it when I'm back."](assets/banner.png)

A skill for coding agents (Claude Code, Codex and others that read `SKILL.md` skills). It lets your agent hand a plan to your **ChatGPT Dot** and lets the Dot finish it unattended, without slots sitting idle, work stalling unnoticed, or results being called done before anyone checked them.

**ChatGPT Dots** are persistent, proactive personal AI assistants that you can leave running 24/7 while you do other things. A Dot has its own Custom Instructions and can launch cloud subagents (workers), edit ChatGPT pages and run scheduled tasks. Left running on big projects, a Dot tends to drift: it leaves worker slots empty while work is ready, loses track of what it launched, calls a step blocked that nobody tried, and reports a partial pass as the job done. This repo installs rules that stop that.

**It's for you if** you use a ChatGPT Dot with cloud subagents for real multi-step work (code, research, data) and want it to keep going and check its own results while you're away.

## What you get

- **How the Dot plans, assigns, verifies and recovers.** It lives in the Dot's Custom Instructions. Reference copy: [references/dot-instructions.md](references/dot-instructions.md).
- **One queue of every project, and who holds each worker slot.** It lives in a ChatGPT page, the **Cloud Dispatch Ledger**. Reference copy: [references/work-ledger.md](references/work-ledger.md).
- **What restarts the Dot when nothing else does.** Two scheduled tasks: the **Queue wake** (every 10 minutes) and the **Queue sweep** (hourly). Reference copy: [references/wakes.md](references/wakes.md).
- **How your coding agent sets up, briefs, checks and reports.** This skill: [SKILL.md](SKILL.md).
- **Drill cases for auditing all of the above.** [references/control-flow-checks.md](references/control-flow-checks.md).

The Dot never reads this repo. Its behaviour only changes once the rules are installed in ChatGPT. That's why the skill checks the installation before doing anything else.

## Requirements

- A ChatGPT plan with **Dots, pages, scheduled tasks and cloud subagents**.
- A coding agent that loads `SKILL.md` skills.
- For your coding agent to reach the Dot, a **browser-automation tool that can drive your signed-in ChatGPT session**. The agent uses it only to send the setup message and briefs, and to read the Dot's pages, settings and wakes for its checks. Without one, you send those yourself (setup by hand takes about 20 minutes, once) and the agent can only advise.
- The Dot itself needs no browser. It dispatches with its own tools: pages, scheduled tasks, Activities, the Library and cloud subagents.
- Optional: `gh` for read-only GitHub checks, and Node 21 or later to run the tests.

## 1. Install the skill

Clone the repo into your agent's skills folder. The folder name must stay `chatgpt-dots-less-frustration`, because it matches the skill's name.

```sh
# Claude Code (personal skills)
git clone https://github.com/jroth1111/chatgpt-dots-less-frustration ~/.claude/skills/chatgpt-dots-less-frustration

# Codex: use whichever skills folder your version reads
git clone https://github.com/jroth1111/chatgpt-dots-less-frustration ~/.agents/skills/chatgpt-dots-less-frustration
#   older versions read ~/.codex/skills/ instead
```

To check it loaded, restart the agent. In Claude Code, type `/chatgpt` and the skill should autocomplete. In Codex, run `/skills` and look for it.

If an agent installs the skill for you, it should stop after cloning, because a newly installed skill loads only after a restart. Restart the agent, then go on to step 2.

The skill never runs on its own. It starts only when you invoke it: `/chatgpt-dots-less-frustration` in Claude Code, or `$chatgpt-dots-less-frustration` in Codex.

## 2. Set up your Dot

Installing the skill changes nothing in ChatGPT on its own. Your Dot follows these rules only once three things exist in ChatGPT:

- **the Dot's Custom Instructions**, set to [references/dot-instructions.md](references/dot-instructions.md). You can view them at [chatgpt.com/settings/personalization?instructions=dot](https://chatgpt.com/settings/personalization?instructions=dot) (Settings → Personalization);
- two pages, the ledger and an index;
- two scheduled tasks.

The Dot builds all of these itself. You create the Dot and attach three files from this repo. Then you send it the [setup message](references/bootstrap.md). Last, you give it your approvals in your own words. Your agent can do the sending through your signed-in browser, asking first, or you can do it yourself. Manual steps are in [setup.md](references/setup.md) if you'd rather not let the Dot do it.

Start your agent and run:

```
/chatgpt-dots-less-frustration set up my Dot
```

The agent asks for your Dot's conversation URL and checks for five things:

1. the Dot;
2. its Custom Instructions;
3. the ledger page;
4. the index page;
5. both scheduled wakes.

If anything is missing, it asks before sending your Dot the setup message, lets the Dot build what's missing, then checks every item again itself. For anything the Dot couldn't do, it gives you the exact hand steps from [references/setup.md](references/setup.md), with your links filled in, and checks again once you've done them. It never records a permission you haven't given in your own words.

Prefer to do it by hand? Follow [references/setup.md](references/setup.md) directly.

Two choices are yours during setup:

- **Wakes with or without authority.** With the "Authority" paragraph, the wakes launch queued work and refill free slots without you. Without it, the Dot keeps the Queue up to date and launches only when you tell it to, for example "launch the queued steps for X".
- **Models.** The instructions default to GPT-6.3 Astra cloud subagents in Persistent mode, with GPT-6.2 Astra Max as the fallback. To change that, edit the sentence beginning "Every worker is a GPT-6.3 Astra cloud subagent" in the Custom Instructions.

## 3. Use it

```
/chatgpt-dots-less-frustration Here's my plan: …        # delegate and see it through
/chatgpt-dots-less-frustration status                    # read-only: where each project stands
/chatgpt-dots-less-frustration reprioritise: X before Y  # change the Queue
/chatgpt-dots-less-frustration audit and fix the control flow
```

Your agent writes one complete brief and sends it to the Dot. It confirms the work reached the Queue or a worker, then steps back. Reports lead with each project's accepted count and what's waiting on you.

## Terms

| Term | Meaning |
|---|---|
| Slot | One of the Dot's concurrent cloud workers. The cap defaults to 6. |
| Claim | A slot reserved in the ledger's gate before a worker is launched, so two passes can't over-fill it. |
| Gate | The block at the top of the ledger listing the cap, the claims and the write holds. |
| Fence | A number in the gate, raised on every change, so a stale writer can be detected. |
| Write hold | Keeps a destination (a branch, a folder) closed to others until someone has read what a stopped worker left there. |
| Queue | The ledger's ordered list of open projects. Each row lists every remaining step and its state. |
| Wake / pass | A scheduled run of the Dot. Each pass settles finished workers, fills free slots and updates the Queue. |
| Activity | The Dot's record of one project: its mandate, evidence and verdicts. The index page lists them. |
| "Waiting on the user" | The Queue line listing every decision or input the Dot needs from you. |

## Tests

The tests model the slot-claiming and queue-sharing rules offline and need no ChatGPT access:

```sh
node --test tests/*.test.mjs   # Node 21+
```

## Notes

- Every rule here comes from a failure seen in real use: idle slots, ghost claims holding slots for hours, untried "blockers", stale reasons copied forward, wakes that silently stopped, approvals narrowed to one file, and a disk filling up mid-run.
- ChatGPT's menus, model names and limits change. When the live product differs from these files, trust what you see and update your copies.
- Nothing here permits merges, deployments, spending or outbound messages on its own. Approvals are always yours.
- Not affiliated with OpenAI or Anthropic.

## License

MIT
