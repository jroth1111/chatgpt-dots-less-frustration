# Scheduled wakes

Two ChatGPT scheduled tasks keep the Dot going when nothing else wakes it. They catch what a finished worker's own notification missed, fill free slots from the Queue, and go over every row once an hour. They belong to no project, so a project needs no wake of its own: putting it in the Queue is enough.

| Wake | Runs | Does |
|---|---|---|
| Queue wake | every 10 minutes | one full pass |
| Queue sweep | every hour (the schedule has no start-minute setting, so it can fire with the Queue wake at :00; the later run waits for the first to end) | fills free slots, then goes down every row |

Each also covers for the other. Any pass does an overdue sweep, and either wake notices when the Queue's "Last wake" line has gone stale.

## What to save

Only the text below. Don't put a project's mandate, revisions, limits or holds in a wake, or copy the Dot's policy or the claim rules into it. Copies drift: once a prompt still sent workers to a batch that had been accepted the day before. A project's mandate and limits go in its Activity, word for word.

An automated approval check judges each launch against the mandate in hand. The "Authority" paragraph records that the user lets any wake fill slots for any queued project, each under its own mandate. Keep it only if the user chose wakes that launch work ([setup.md](setup.md) step 4); without it, wakes keep the Queue current and the Dot launches when the user tells it to. Install it only after the user has given that permission and the standing approval, with the dates they gave them. Ask first; never fill it in for them.

Queue wake:

> [Queue wake] Run one full pass, as your Dot Custom Instructions describe, over every project in the Queue of the Cloud Dispatch Ledger: <LEDGER_URL>. Follow its “Claiming a slot” rules for every launch. This wake belongs to no single project. At the start, replace the Queue wake’s part of the first line beginning “Last wake:” in the ledger’s Queue header with this genuine Queue wake’s scheduled date and time, with its time zone, and “Pass underway”; keep the sweep’s part unchanged. An appended run note is not an update to Last wake. Preserve other lines and prior run history, and read back the first line.
>
> Authority: on <DATE> the user authorised every wake to fill free cloud slots from that Queue, for any project in it, each within its own mandate, limits and holds. On <DATE> the user gave the standing approval recorded at the top of that Queue, for every project in it; don’t ask for what it covers. A project’s mandate, limits and holds are on its Queue row and in its Activity: read them before you launch, test or do any of its work. One project’s limits don’t apply to another.
>
> Launch only cloud subagents, with collaboration.spawn_agent, never Codex, with the model and mode your Dot Custom Instructions give. If the ledger or its rules can’t be read, launch nothing and report that once. Message the user only as those instructions say.
>
> At the end, replace the Queue wake’s part of that same first “Last wake:” line, keeping the sweep’s part, with the scheduled time and outcome, including which Dot step you took and what happened or why you took none, then read it back. Keep separate run history if useful; a log append alone does not count.

Queue sweep:

> [Queue sweep] For every project in the Queue of the Cloud Dispatch Ledger, <LEDGER_URL>, do the sweep in step 6 of your Dot Custom Instructions, whether or not every slot is full. Start by writing the time as the sweep’s on the Queue’s “Last wake” line. Then settle finished workers and fill the free slots first, under its “Claiming a slot” rules. After that, go down the rows from the top, saving each one before you open the next. If a worker finishes partway, settle it, refill its slot and go back to the next row. This wake belongs to no single project.
>
> Authority: on <DATE> the user authorised every wake to fill free cloud slots from that Queue, for any project in it, each within its own mandate, limits and holds. On <DATE> the user gave the standing approval recorded at the top of that Queue, for every project in it; don’t ask for what it covers. A project’s mandate, limits and holds are on its Queue row and in its Activity: read them before you launch, test or do any of its work. One project’s limits don’t apply to another.
>
> Launch only cloud subagents, with collaboration.spawn_agent, never Codex, with the model and mode your Dot Custom Instructions give. If the ledger or its rules can’t be read, launch nothing and report that once. Message the user only as those instructions say.
>
> Finish by writing the time on the “Last sweep” line, and adding what you changed to the sweep’s part of the “Last wake” line.

Both run in the Dot's own chat, cloud only, with no end date, in the user's time zone.

## Add a wake for one project

Only when the user asks for one. Look through the Scheduled list first, paused tasks included, and match on the saved prompt, not the title. If several could match, stop and name them. Use the Queue wake's text, with "then report on [project]" in place of its last line. Never create a duplicate, or restart one the user paused or one that finished.

## Change a saved prompt

1. Claim the edit on the ledger's "Instruction edits" line, through the Dot. If someone else is named there, wait.
2. Open `https://chatgpt.com/scheduled/automation/<id>` and confirm the task, schedule and status. Then use `button[aria-label='Edit task']`.
3. Compare the current text with what you last read, and replace only the part being changed. Keep the schedule and paused state unless they are the change.
4. Save once, reload, open it again and compare the whole prompt. Mentions may come back as links or plain text, so compare the words.
5. Clear the line in the ledger.

Look for conditions that can never be met: a complete roster across projects, a verified platform limit, "if capacity is unknown, monitor only". Each one stops all launches on its own.

## Confirm it works

Saving proves only that the text is stored. Confirm each of these separately, and say which you couldn't see:

1. The saved task: prompt, interval, next run, timezone, status, chat.
2. A real wake: a new "Last wake" line in the Queue, with its time. A later "next run" time isn't a wake.
3. A launch from that wake: a claim that went through the gate, and the worker's name.
4. That worker's output, read at its destination.
5. A different reviewer's verdict on it.
6. The next launch after a worker finished, with nobody prompting.

Task pages can say "No runs yet" even when runs have happened, so use the ledger and the chat.

## Pause, resume, retire

Change only the task you identified, and read it back. Pausing stops future wakes, not running workers. Pausing one project means pausing it in the Queue, not pausing a wake. Retire by pausing, which keeps the history. Delete only if the user asks for deletion, and never report a pause as a deletion.
