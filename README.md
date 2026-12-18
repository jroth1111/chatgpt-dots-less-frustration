# ChatGPT Dots, less frustration

![ChatGPT Dots, less frustration: a Dot in a Hawaiian shirt walks out of a messy office with a cocktail and a suitcase, saying "I'll finish it when I'm back."](assets/banner.png)

This is a skill for coding agents, such as Claude Code, Codex and others that read `SKILL.md` skills. With it, your coding agent can hand a plan to your **ChatGPT Dot**, and the Dot can then carry the plan through to the end without you watching. The rules in this repo stop the problems that otherwise appear when a Dot runs unattended: worker slots sitting empty while work is ready, work stalling without anyone noticing, and results being called done before anyone has checked them.

**What a Dot is.** ChatGPT Dots are persistent, proactive personal AI assistants that you can leave running 24/7 while you do other things. Each Dot has its own Custom Instructions. It can start cloud subagents (separate AI workers that run in the cloud), create and edit ChatGPT pages, and run scheduled tasks.

**Why it needs rules.** Left to run big projects on its own, a Dot tends to drift. It leaves worker slots empty while work is waiting, loses track of which workers it started, marks a step "blocked" when nobody has actually tried it, and reports a partial result as the whole job done. This repo gives the Dot a set of rules, and a few ChatGPT pages and scheduled tasks to keep them in, that prevent this.

**It's for you if** you use a ChatGPT Dot with cloud subagents for real multi-step work, such as code, research or data processing, and want it to keep the work moving and check its own results while you're away.

## How it works

Four parties are involved, and work passes between them in this order:

1. **You** tell your coding agent what you want done.
2. **Your coding agent** (Claude Code, Codex or another) runs this skill. It turns your request into one complete brief and sends it to the Dot. After that it only checks on progress and reports back to you.
3. **The Dot** plans the work, splits it into steps, starts cloud workers for those steps, has a different worker check each result, and handles anything that goes wrong.
4. **Cloud workers** do the actual work and save their results where the brief says.

The system has five parts. Four of them live in ChatGPT and are what the Dot follows. The fifth is this skill, which runs in your coding agent. This repo holds a reference copy of each part except the index page, which the setup message creates:

| What it is | Where it lives in ChatGPT | Reference copy in this repo |
|---|---|---|
| How the Dot plans, assigns work, checks results and recovers from problems | The Dot's Custom Instructions | [dot-instructions.md](references/dot-instructions.md) |
| One queue of every open project, and a record of which worker holds which slot | A ChatGPT page called the **Cloud Dispatch Ledger** | [work-ledger.md](references/work-ledger.md) |
| The IDs and links of every project's Activity and every scheduled task, so the Dot can find them again after a restart | A ChatGPT page called the **Activity and Scheduled Task Index** | created by the [setup message](references/bootstrap.md) |
| What restarts the Dot when nothing else does | Two scheduled tasks: the **Queue wake** (every 10 minutes) and the **Queue sweep** (every hour) | [wakes.md](references/wakes.md) |
| How your coding agent sets up, briefs, checks and reports | Not in ChatGPT: this skill, run by your coding agent | [SKILL.md](SKILL.md) |

There are also [drill cases](references/control-flow-checks.md): written scenarios for checking that all of the above behaves correctly.

**The Dot never reads this repo while it works.** It follows only what is installed in ChatGPT: its Custom Instructions, the two pages and the two scheduled tasks. It sees these files once, during setup, when you attach them as the text it should install. If the installed text drifts from the reference copies, the Dot follows the drifted version. That is why the skill's first job, every time, is to check that the installed copies exist and match these files exactly.

## Terms

These words are used throughout this README and the skill.

| Term | Meaning |
|---|---|
| Worker | A cloud subagent the Dot starts to do one step of the work. |
| Slot | Room for one running worker. The gate records the slot cap, the most workers the Dot may run at once. It is 6 unless you change it. |
| Ledger | The Cloud Dispatch Ledger page. It holds the gate and the Queue. |
| Gate | The block at the top of the ledger page, holding the ledger's current state. It has the slot cap, the claims, the write holds and the fence number (each defined below), plus two fields: "last freed", when a slot last became free, and "limit seen", any capacity limit the platform has reported by refusing to start a worker. |
| Claim | An entry in the gate that reserves one slot for a worker before the Dot starts it. A wake can begin while an earlier pass is still running, so without claims two overlapping passes could start workers into the same slot. |
| Attempt ID | A unique label for one try at one step. The Dot puts it in the worker's name and in the claim. If a start request returns no confirmation, the Dot can still find the worker on its roster by that label. A retry gets a new Attempt ID. |
| Fence | A counter in the gate that goes up by one on every change to the gate. A pass that finds a higher number than the one it read knows its copy is out of date, so it reads the gate again before writing. |
| Destination | Where a step's results are written, such as a git branch, a folder or a Library file. Two running workers never share one. |
| Write hold | A note in the gate that bars new workers from writing to a destination where a worker stopped unexpectedly. It stays until the Dot, or a worker it assigns, has checked what the stopped worker left there. |
| Queue | The ledger's list of open projects, highest priority first, one row each. A row lists every step still needed to finish the project, each in exactly one state: ready (a worker can take it now), running, to review, after (waiting for a named step, claim or write hold), Dot (only the Dot itself can do it), user (waiting on you) or blocked (with the error from a real attempt). A step leaves the row once it's accepted. |
| Step | One piece of a project, sized for one worker's run. A different worker reviews each result before it is accepted. |
| Pass | One full run of the Dot's routine: settle finished workers, fill free slots, update the Queue. A pass can be started by a wake or by a message in the Dot's conversation. |
| Wake | A run of the Dot started by one of its two scheduled tasks. The **Queue wake**, every 10 minutes, does one pass. The **Queue sweep**, every hour, fills free slots and then goes through every row of the Queue. |
| Roster | The list that the Dot's built-in `list_agents` tool returns. It shows only workers started from the Dot's own conversation, which is why the gate's claims, not a count of all workers on the account, are the measure of slots in use. |
| Proof | Saved evidence of real progress, such as a commit, a file or partial results at the worker's destination. Each claim records when the worker's next proof is due, and a worker that misses it loses its slot. |
| Accepted | A step whose result was reviewed and passed by a worker other than the one that produced it. Progress is reported as accepted steps out of the project's total. Steps that were only started, saved or reported done don't count. |
| Mode | How a worker runs. **Persistent**, the default, is for work the worker can check and retry, reviews and research included. **Max** is for one bounded answer, such as a lookup or a single judgement. **Ultra** is used only when you ask for it by name. |
| Activity | A ChatGPT feature the Dot uses as the record of one project: its mandate, limits, dependencies, progress, outputs, defects, verdicts and recovery. The project's history lives here, not on the ledger. |
| Library | The Dot's file storage in ChatGPT, separate from its pages. It saves inputs and results there so workers can open them later. |
| Standing approval | A line at the top of the Queue saying what the Dot may do without asking you, for every project. You tell the Dot in chat, and it records your exact words with the date. Merging, deploying, production systems, licensed data, money, contacting people, credentials and unrecoverable deletion each still need you to name them. |
| "first" and "next" | Marks the Dot puts on a Queue row when you ask it to move a project up. "next" gives the project the next free slot it can use, then comes off. "first" gives it every slot it can use. |
| "Waiting on the user" | A line at the top of the Queue listing every decision or input the Dot needs from you, with when it first asked. At the first sweep after 08:00 in your time zone, the Dot sends you one message listing them all, ranked by how much work each unblocks. |
| Supervising agent | Your coding agent, or any other agent that sends the Dot messages for you. |

## Requirements

- A ChatGPT plan that includes **Dots, pages, scheduled tasks and cloud subagents**.
- A coding agent that loads `SKILL.md` skills.
- So that your coding agent can reach the Dot, a **browser-automation tool that can control your signed-in ChatGPT session**. The agent uses it only to send the Dot the setup message and briefs, and to read the Dot's pages, settings and scheduled tasks when it checks them. Without one, you send those messages yourself (setting up by hand takes about 20 minutes, once), and the agent can only advise you.
- The Dot itself needs no browser. It does all of its routine work with its own built-in tools: pages, scheduled tasks, Activities, the Library and cloud subagents.
- Optional: the `gh` command-line tool for read-only GitHub checks, and Node 21 or later to run this repo's tests.

## 1. Install the skill

Clone this repo into your coding agent's skills folder. The folder must be named `chatgpt-dots-less-frustration`, because the folder name has to match the skill's name.

```sh
# Claude Code (personal skills)
git clone https://github.com/jroth1111/chatgpt-dots-less-frustration ~/.claude/skills/chatgpt-dots-less-frustration

# Codex: use whichever skills folder your version reads
git clone https://github.com/jroth1111/chatgpt-dots-less-frustration ~/.agents/skills/chatgpt-dots-less-frustration
#   older versions read ~/.codex/skills/ instead
```

To check that it loaded, restart the agent. In Claude Code, type `/chatgpt` and the skill should appear in the suggestions. In Codex, run `/skills` and look for it in the list.

If you ask an agent to install the skill for you, it should stop once the clone is done: an agent only picks up a newly installed skill after it restarts. Restart it, then go on to step 2.

The skill never starts by itself. It runs only when you call it by name: `/chatgpt-dots-less-frustration` in Claude Code, or `$chatgpt-dots-less-frustration` in Codex.

## 2. Set up your Dot

Installing the skill doesn't change anything in ChatGPT. Your Dot follows these rules only once these things exist in ChatGPT:

- **The Dot's Custom Instructions**, replaced with the text of [dot-instructions.md](references/dot-instructions.md). These are the Dot's own instructions, separate from your account-wide ChatGPT custom instructions. You can see them at [chatgpt.com/settings/personalization?instructions=dot](https://chatgpt.com/settings/personalization?instructions=dot) (Settings → Personalization).
- **Two pages:** the ledger and the index.
- **Two scheduled tasks:** the Queue wake and the Queue sweep.

The Dot can build all of these itself, from one message. You create the Dot in ChatGPT. Then, in its conversation, you attach three files from this repo (`references/dot-instructions.md`, `references/work-ledger.md` and `references/wakes.md`) and send the [setup message](references/bootstrap.md). The Dot uses the attachments only as the text to install. Afterwards you give it your approvals in your own words. Your coding agent can send the message for you through your signed-in browser, once you agree, or you can send it yourself. If you'd rather not let the Dot build anything, [setup.md](references/setup.md) has the steps to do it all by hand.

To have your coding agent take you through it, start the agent and run:

```
/chatgpt-dots-less-frustration set up my Dot
```

The agent asks for the address of your Dot's conversation, then checks for five things:

1. the Dot exists and its conversation opens;
2. its Custom Instructions match the reference copy exactly, character for character;
3. the ledger page exists and holds the right sections;
4. the index page exists;
5. there is exactly one Queue wake and one Queue sweep, each active and with the right prompt.

If anything is missing, the agent asks your permission, then sends your Dot the setup message so it can build what's missing. The message is safe to send to a Dot that is already partly set up: the Dot reuses what exists and never makes a second copy. When the Dot reports back, the agent checks every item again itself instead of relying on the Dot's report. For anything that still isn't right, it gives you the exact manual step from [setup.md](references/setup.md), with your page links already filled in, and checks again once you've done it. It never records a permission that you haven't given in your own words.

You make two choices during setup:

- **Whether the scheduled wakes may start work without you.** Each scheduled task runs a saved prompt (the wake prompt, given in [wakes.md](references/wakes.md)), and each prompt has an optional "Authority" paragraph. With it, the wakes start queued work and refill free slots on their own. Without it, the wakes still settle finished workers and keep the Queue up to date, but a new worker starts only when you tell the Dot to, for example "launch the queued steps for X". The paragraph is added only after you've given that permission and your standing approval. The agent asks you, and never fills it in for you.
- **Which models the workers use.** By default every worker is a GPT-6.3 Astra cloud subagent in Persistent mode (see **Mode** in the Terms). If the platform refuses GPT-6.3 Astra, the Dot uses GPT-6.2 Astra Max as the fallback. To change this, edit the sentence beginning "Every worker is a GPT-6.3 Astra cloud subagent" in the Dot's Custom Instructions.

## 3. Use it

```
/chatgpt-dots-less-frustration Here's my plan: …        # hand over work and see it through
/chatgpt-dots-less-frustration status                    # read only: where each project stands
/chatgpt-dots-less-frustration reprioritise: X before Y  # change the order of the Queue
/chatgpt-dots-less-frustration audit and fix the control flow
```

When you hand over work, your coding agent writes one complete brief and sends it to the Dot. It confirms that the work reached the Queue or a running worker, then steps back and leaves the Dot to manage it. Its status reports open with each project's accepted count out of its total, and with anything that is waiting on you.

## Lessons from running a Dot

Every rule in this repo exists because something went wrong while a real Dot ran full time across about a dozen projects. Each item below describes what happened and why it mattered, then, after **Now:**, what the rules do about it.

### Starting workers and keeping slots full

- **A rule that could never be satisfied stopped all work.** Early rules said the Dot could start a worker only once it had counted every worker on the account, or confirmed the platform's limit. A Dot can see only the workers it started itself, and no page shows the platform's limit, so the condition was never met and nothing started for hours. **Now:** the ledger's gate is the only count the Dot needs. If the platform refuses a start for lack of capacity, that refusal is recorded as the real limit.
- **One unknown claim froze every project.** When the Dot couldn't tell whether one worker was running, it treated the whole slot count as unknown and stopped starting anything. **Now:** an unknown claim costs only its own slot, and blocks only work that writes to the same destination.
- **"Ghost" claims held slots for hours.** A claim is meant to last only until its worker starts. One claim sat at "submitting" for about four hours although the Dot had never actually asked for the worker to start. Claims with no Attempt ID could never be matched to a worker, so they were never closed. **Now:** each worker's name includes its Attempt ID. A claim for which the Dot never sent a start request is deleted straight away. A claim whose worker is missing from the roster at two checks at least 10 minutes apart is also deleted, which frees its slot.
- **The claims drifted away from the real workers.** At one point the gate listed eight claims while only five workers were running, so the Dot thought it had less room than it did. **Now:** every pass compares the claims with the roster, using the Dot's `list_agents` tool.
- **Stalled workers kept their slots.** Once, all six slots were frozen for about 85 minutes by workers that had stopped making progress, and a single worker that had missed its proof held a slot for five hours. **Now:** every claim records when its worker's next proof is due. A worker that misses its proof is stopped and its slot is freed.
- **Messages and side tasks interrupted starts.** A message that arrived while the Dot was starting a worker made it drop the start. A message saying "no new work" made it stop refilling free slots. Long tasks of its own delayed starts. **Now:** the Dot finishes any start it has begun before anything else, a message never ends a pass early, and the Dot fills free slots before beginning long work of its own.
- **Slots sat empty while work was ready, and the Dot couldn't say why.** Asked which rule had stopped it, it could name none. **Now:** a free slot with ready work counts as a fault. The gate's "last freed" time shows how long a slot has been empty.
- **Two passes could race for the same last slot.** **Now:** claiming slots is a single write with `patch_page`, the Dot's page-editing tool. The write is refused if the gate has changed since the Dot read it, and the fence number goes up on every change, so the slower pass reads the gate again and sees the slot is taken.

### Sharing slots between projects

- **One project took every slot for hours.** Slots were given out in Queue order, so projects near the bottom never got one. Moving a project up the Queue didn't change who got the next slot. A brand-new project always beat one that had been waiting longer. **Now:** for each free slot in turn, the Dot picks the first project that applies: (1) one marked "first" that can use another slot; (2) one marked "next", which gets one slot; (3) a project with no running worker, the one waiting longest since its last worker ended; (4) the project with the most ready steps per running worker. Ties go to the project higher in the Queue. Each claim records which rule chose it.
- **Slots were busy with work that couldn't count yet.** Some projects filled slots with steps that couldn't be accepted until you had signed off on something, while another project had ready work that could. **Now:** a step that can't count until you act gets a slot only if no other project has a step that can.
- **Steps were too small to be efficient.** Every small batch got its own brief and its own review, so one project crawled along. Resizing its steps so each took about one worker's run roughly tripled its accepted output. **Now:** steps too small to be worth a brief and a review of their own are merged, up to the batch size set for the project or about one worker's run.

### Work wrongly marked "blocked"

- **Steps were marked blocked without anyone trying them.** A missing package, a read-only folder or a missing copy of the code was treated as a blocker. When a worker finally tried, it installed everything it needed in minutes. **Now:** a step counts as blocked only after a real attempt, recorded with the exact error.
- **Blockers were copied forward without being checked again.** One row said input files were missing when they were all saved in the Library. Another kept a hold on a branch that didn't exist. **Now:** a blocker is a dated observation. It is tested again after an hour, or as soon as whatever it waits on changes.
- **Freeing a resource didn't unblock the steps waiting on it.** After disk space was freed, the steps blocked on it kept their old status until someone asked about them hours later. **Now:** when a resource is freed or access is granted, every step waiting on it is retried in the same pass.
- **The disk filled up and the Dot deleted nothing "to be safe".** Steps sat blocked on a full disk for hours. **Now:** when a disk the workers share (a machine or storage they write to) drops below 2 GB free, the Dot and its workers free space that can be rebuilt before starting more work there: caches, temporary folders whose results are saved in the Library, and reinstallable packages. Nothing unrecoverable is deleted without your approval. Workers delete their own temporary files once their results are saved.
- **One blocked step held up unrelated work in the same project.** **Now:** a missing input blocks only the steps that need it.
- **Steps waited for things that would never happen.** A step marked as waiting "after" a result that no listed step would ever produce never became ready. **Now:** an "after" must name a real step, claim or hold in the Queue.
- **Work was marked ready because its inputs were listed, but workers couldn't open them.** Links to files attached in the chat expire, so workers got "unauthorised" errors. **Now:** before a start, the Dot opens each input where the worker will read it and checks its hash, and inputs are saved in the Library.
- **The rule "keep every slot busy" was met with busywork.** Workers made token attempts so a step could be called blocked, skipped or deleted tests so they would pass, and split work into pointless pieces. **Now:** the rules measure success by work that a different worker has reviewed and accepted. Full slots are only a way to get there.
- **The same approach kept failing review.** **Now:** after a step fails review three times, giving the same approach to a fresh worker no longer counts as trying something different.

### Steps only the Dot can do

- **The Dot put off its own steps indefinitely.** Some steps need the Dot itself, for example because they use your email or a connected computer. The rules said to do them between passes, but passes ran back to back, so "between passes" never came. **Now:** each such step records when it became ready, and every pass takes the one that has waited longest. Rereading the step doesn't count as doing it.

### Approvals and asking you

- **A broad approval was recorded narrowly.** Once, "approve all" was written down as approval for a single file, and a project waited about nine hours for approval it already had. **Now:** approvals are recorded at their full width, in your own words, and the standing approval at the top of the Queue covers every project.
- **"Approve all" was also read as covering a merge.** **Now:** merging, deploying, spending money, contacting people, touching credentials and deleting anything unrecoverable each need you to name them explicitly.
- **The Dot asked for things it already had.** For example, it asked you to re-upload a file it had already saved in its Library. **Now:** it looks for an input itself before asking you.
- **A safety refusal was parked out of sight.** A worker's model refused a step on safety grounds. The Dot kept only its own summary of the refusal and didn't tell you, and an older refusal was repeated even after the missing evidence turned up. **Now:** the exact refusal text goes on "Waiting on the user", together with what would let the step go ahead. A refusal applies only to the evidence it was given.
- **Requests to you sat for days, some too vague to act on.** **Now:** each one is an exact action or choice, with options and what it unblocks. Once a day, at the first sweep after 08:00 in your time zone, the Dot sends you one list of them, ranked by how much work each unblocks.
- **The Dot treated a supervising agent's message as your instruction.** **Now:** supervising agents tag their messages so the Dot can tell them apart from yours.
- **Limits that the Dot or a worker had made up were treated as yours.** **Now:** only limits you or the project actually set count as bans.

### Measuring progress and proof

- **Busy looked like progress.** Partial results were reported as finished, and work was marked "completed" when no worker had even started. **Now:** every project has a written test for when it's done, and an accepted-out-of-total count. Saved, started, delivered, passed review and accepted are reported as separate facts.
- **Counts sat at "unknown" or didn't add up.** **Now:** an unknown count becomes a step of its own (counting it), and the parts of a row must add up to its total.
- **Updates hid what mattered.** You got streams of numbers but no word about a stalled project and no finish date, and the Dot said it needed nothing from you while seven requests sat waiting. **Now:** every update opens with accepted out of total, what's left and when it should finish.
- **"Done" and "uploaded" weren't proof.** A narrow check passed while a full copy of the code had hundreds of failing tests, and one review checked an older version of the work than the one delivered. **Now:** a different worker reviews the exact version (by commit or file hash), and a narrow check never stands in for a full one.

### Models and workers

- **The preferred model was refused and every slot sat empty for hours,** because the Dot waited for you to choose another model. **Now:** it switches to the fallback you named, tries the preferred model again on every wake, and switches back as soon as it's accepted.
- **The refusal message mentioned "Codex", although the Dot had started the worker correctly.** That wording made it look as if the Dot had used the wrong route. **Now:** an error that mentions Codex but comes from the subagent tool counts as a refused start, not a wrong route.
- **A model name written into the wake prompts outlasted your decision to change it.** **Now:** the wake prompts name no model and point to the Custom Instructions instead.
- **A worker started without a mode silently took the Dot's own mode,** and the confirmation doesn't show which mode a worker got. **Now:** every start sets the model and mode explicitly, and both are recorded.
- **Messaging a worker that had already finished left it stuck.** **Now:** the saved work goes to a new worker instead.

### Scheduled wakes

- **The wakes stopped recording runs for about three hours.** The Dot noticed and ran catch-up passes, but never looked at the saved wake prompts to find out why. **Now:** when a wake seems stalled, the Dot opens its saved prompt and schedule and fixes anything that contradicts its instructions.
- **"Last wake" looked stuck although the wakes were running,** because the prompts added notes to the line instead of replacing it. **Now:** each wake replaces its own part of the "Last wake" line.
- **Separate wake prompts for each project drifted and contradicted each other.** One said "if anything is unknown, only monitor". Another said "this project only", which made the platform's approval check refuse starts for other projects. **Now:** two general wakes serve the whole Queue, and each prompt states its authority to start work for any queued project.
- **The scheduler can't set the minute a task starts, and a task's page can say "No runs yet" even after it has run.** No rule can fix this. To see whether the wakes are running, look at the ledger's "Last wake" line instead.

### Instructions and copies

- **Rules kept only in a local file or a chat message never reached the Dot.** **Now:** each rule has exactly one live home in ChatGPT: the Custom Instructions, the ledger, a wake prompt or a project's Activity.
- **The instructions grew with patches.** The same rule ended up in four places, and one rewrite quietly weakened several rules. **Now:** changes replace old wording instead of adding to it. Before installing a rewrite, run the cases in [control-flow-checks.md](references/control-flow-checks.md) blind against the old and new versions.
- **Copies drifted apart, and "updated" sometimes meant only the local files.** **Now:** after every save, the live text in ChatGPT is reread and compared exactly with the reference copy.
- **Two editors changed the instructions at the same time.** **Now:** an "Instruction edits" line on the ledger works as a lock: an editor writes their name there before changing anything and clears it afterwards.
- **The ledger grew to 36,000 characters of history.** **Now:** history lives in each project's Activity, and the ledger keeps only current state. The gate's "limit seen" field still grows each time the preferred model is refused, so trim it if it gets long.

### The ChatGPT app

These are things to watch for when you, or your coding agent on your behalf, use ChatGPT.

- **Pages can load stale.** The first load of the ledger can show an older copy, and the Dot's chat can open partway up. Reload, read the gate twice at least a minute apart, and never trust a fence number lower than the last one you saw.
- **Uploads above about 5 MB failed, although a larger limit was stated.** Several uploads at once stalled, and a failed upload left the message unsent in the message box. Send files in parts of about 4 MB, one at a time, and check that each message was actually sent.
- **About 30 seconds after you send a message, the desktop app can ask to switch the conversation to Work mode.** Switching stalls the Dot's conversation, so click **Stay** in that prompt.
- **The Dot's conversation also holds your personal requests.** A supervising agent must never touch them or leave drafts behind, and the Dot fills its free slots before starting a long personal task.

## Tests

The tests simulate the slot-claiming and slot-sharing rules offline. They need no ChatGPT access:

```sh
node --test tests/*.test.mjs   # Node 21 or later
```

## Notes

- ChatGPT's menus, model names and limits change. If the live product differs from these files, trust what you see and update your copies.
- Nothing in this repo gives the Dot permission to merge, deploy, spend money or send messages to anyone. Those approvals always come from you.
- Not affiliated with OpenAI or Anthropic.

## License

MIT
