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

## Lessons from running a Dot

Everything below was seen while running a real Dot full time across a dozen projects. Each item says what happened, then what this skill's rules now do about it.

### Launching and slots

- **A rule that can never be met stops everything.** Rules that asked for an account-wide worker count or a verified platform limit meant nothing launched for hours, because a Dot sees only its own workers. The ledger's gate is now the count, and a platform refusal is the only limit signal.
- **One unknown claim froze unrelated work.** Now an unknown claim costs only its own slot and blocks only its own destination.
- **Ghost claims held slots for hours.** One claim sat at "submitting" for about four hours with no launch call ever made, and claims with no ID could never be closed. Now the attempt ID goes in the worker's name. A claim with no launch call is removed at once, and one missing from the roster twice, 10 minutes apart, is removed.
- **The claims list drifted from the real workers,** for example eight claims against five live workers. Every pass now checks claims against `list_agents`.
- **Stalled workers kept their slots.** Once all six were frozen for about 85 minutes, and a worker that had missed its proof held a slot for five hours. Every claim now records when its next proof is due. A missed proof means stopping the worker and freeing the slot.
- **A message in the middle of a launch made the Dot drop it.** A message saying "no new work" stopped it refilling slots, and long work of its own delayed a launch. Now it finishes every launch first, a message never ends a pass, and it fills slots before starting long work.
- **Free slots sat idle with ready work, and the Dot couldn't name the rule that stopped it.** A free slot with ready work now counts as a fault, and the gate's "last freed" time shows how long a slot has been idle.
- **Two passes could race for the last slot.** Claims are one `patch_page` write, guarded by the hash just read, with a fence number that only goes up.

### Sharing slots between projects

- **One project took every slot for hours.** Ranking by queue order starved low-ranked projects, re-prioritising changed nothing, and a new project always beat one that had waited longer. Now there is a sharing order: "first", then "next", then the project with no worker for longest, then the most ready work per worker. Each claim records why it was chosen.
- **Slots were busy on work that couldn't count.** Steps waiting on the user's sign-off held slots while another project had ready work. Steps that can count now go first.
- **Steps were too small.** A separate brief and review for every small batch kept one project slow. Sizing steps to about one worker run roughly tripled its rate.

### Blocked work

- **Steps were marked blocked without a real try.** A missing package, a read-only folder or no checkout counted as blocked, and when a worker finally tried, it installed everything in minutes. "Blocked" now needs a recorded try with the exact error.
- **Blockers were copied forward without anyone checking them again.** "Files missing" was copied forward although the files were in the Library, and a hold protected a branch that didn't exist. A blocker is now a dated observation, retested after an hour or when what it waits on changes.
- **Freeing a resource didn't unblock its steps** until someone asked hours later. Now every step waiting on that resource is retested in the same pass.
- **The disk filled and the Dot deleted nothing "to be safe".** Now it frees rebuildable space first, and workers delete their own caches and scratch files before they end.
- **One blocked item held up unrelated work.** A missing input now blocks only the work that needs it.
- **Steps waited "after" something no step would ever produce.** An "after" must now name a listed step, claim or hold.
- **Work was "ready" because its inputs were listed, but workers couldn't open them.** Chat attachment links expire. Inputs are now opened and hash-checked before launch, and kept in the Library.
- **"Keep slots busy" was met with busywork.** Tries were token gestures, tests were skipped or deleted so they passed, and work was split for show. The rules now judge by accepted, independently verified work, and full slots are only a means.
- **The same approach kept failing review.** After a third failure, a fresh worker on the same approach no longer counts as a change.

### The Dot's own steps

- **Steps only the Dot can take, such as email or a connected computer, were put off indefinitely.** Passes run back to back, so "between passes" never came. Each such step is now marked with when it became ready, and every pass takes the oldest one. Rereading it doesn't count as taking it.

### Approvals and the user

- **A broad approval was recorded narrowly.** "Approve all" became one file, and a project waited about nine hours. Approvals are now recorded at full width in the user's words, with a standing approval at the top of the Queue.
- **"Approve all" was also read as covering a merge.** Merging, deploying, money, contacting people, credentials and unrecoverable deletion now need the user to name them.
- **The Dot asked for things it already had,** such as re-uploading a file it had already saved. It now looks first.
- **A safety refusal was parked silently and paraphrased,** and an old refusal was carried forward after the missing evidence turned up. The exact refusal text now goes on "Waiting on the user", and a refusal covers only the evidence it saw.
- **Items waited on the user for days, some too vague to act on.** Each is now an exact action, with what it unblocks, in one ranked daily message.
- **The Dot took a supervisor's message as the user's direction.** Those messages are now tagged.
- **Limits the Dot or a worker invented were treated as the user's.** They no longer count as bans.

### Progress and proof

- **Busy looked like progress.** Partial passes were reported as finished, and "completed" appeared when nothing had launched. Each project now has a completion test and an accepted-out-of-total count. Saved, launched, delivered, passed review and accepted are reported as separate facts.
- **Counts sat at "unknown", or didn't add up.** An unknown count is now a ready step, and a row's parts must add up.
- **Updates hid what mattered.** There was no word on a stalled project and no finish estimate, and the Dot said it needed nothing while seven items waited on the user. Updates now open with accepted out of total, what's left and when it should finish.
- **"Done" and "uploaded" weren't proof.** A narrow check passed where a full checkout found hundreds of failures, and a review cited an older revision. A different worker now reviews the exact revision or hash, and a narrow check never stands in for the whole.

### Models and workers

- **The preferred model was refused, and slots sat at zero for hours** while the Dot waited for the user. Now it uses the user's named fallback, probes the preferred model on every wake and switches back once it's admitted.
- **The refusal text named "Codex", although the Dot had launched correctly.** An error naming Codex from the subagent tool now counts as a refused launch, not a wrong route.
- **A model name copied into the wake prompts outlived the user's decision.** The prompts now point to the instructions instead.
- **A worker launched without a mode inherited the Dot's,** and the launch receipt doesn't show it. Every launch now sets the model and mode, and both are recorded.
- **Messaging an ended worker left it stuck.** The saved work now goes to a new worker.

### Wakes

- **The wakes stopped writing for about three hours.** The Dot ran catch-up passes but never opened the saved prompts. On a stalled wake it now opens the saved prompt and schedule and fixes any contradiction.
- **"Last wake" looked stuck because the prompts added notes to it instead of replacing it.** Now each wake replaces its own part of the line.
- **Per-project wake prompts drifted and contradicted each other.** One rule said "if unknown, monitor only". "This project only" wording made the platform's approval check refuse launches for other projects. Two generic wakes now serve the whole Queue, with the authority stated in each prompt.
- **The scheduler can't set a start minute, and a task's page can say "No runs yet" when the task has run.** Use the "Last wake" line instead.

### Instructions and copies

- **Rules kept only in a local file or a chat message never reached the Dot.** The Dot never reads this repo, so each rule has one live home in ChatGPT.
- **The instructions grew with patches,** with the same rule in four places, and one rewrite quietly weakened several rules. Changes now replace old wording instead of adding to it. Before installing a rewrite, run the cases in [control-flow-checks.md](references/control-flow-checks.md) blind against the old version and the new one.
- **Copies drifted, and "updated" meant only the local files.** Live text is now reread and compared exactly after every save.
- **Two editors changed the instructions at once.** An "Instruction edits" line on the ledger now works as a lock.
- **The ledger bloated** to 36,000 characters of history. History now lives in each project's Activity. The gate's "limit seen" field also grows with every refused model probe, so trim it if it gets long.

### The ChatGPT app

- **Pages read stale.** A first load can show an older ledger, and a chat can open partway up. Reload, read the gate twice a minute apart, and never accept a lower fence.
- **Uploads above about 5 MB failed despite a larger stated limit.** Parallel uploads stalled, and a failed upload left the message unsent in the composer. Send parts of about 4 MB, one at a time, and confirm each message actually went.
- **The desktop app can flip to another mode about 30 seconds after a send,** which stalls the Dot. Click **Stay**.
- **The Dot's chat also holds your personal tasks.** A supervisor must never touch them or leave drafts, and the Dot fills its slots before starting long personal work.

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
