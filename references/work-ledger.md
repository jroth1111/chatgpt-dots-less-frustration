# Cloud Dispatch Ledger: canonical rules

The live ledger is the page at <LEDGER_URL>. The Dot is its only writer. This file is the copy to install and compare against. Cloud runs can't read it, so a change here does nothing until the ledger has it too.

The ledger holds the Queue, who has a slot and who may write where, across every project. Each project's Activity holds its mandate, dependencies, progress, evidence and verdicts. Keep secrets and private source material out of the ledger.

## Gate

One block, state only. Rules go in the blocks below it, so editing a rule never touches a claim.

> Dispatch gate · fence N · cap 6 · limit seen: none · last freed: time
> Claims: ATTEMPT-ID (Work ID, destination, state, worker name); …
> Write holds: destination (Work ID); …

## Rules

Installed word for word under the gate:

> **Claiming a slot.** These rules cover every launch, reviews included. The gate above is the count: the Dot is the only dispatcher and every launch goes through it, so no wider census is needed.
>
> 1. **Count.** Settle first (rule 5), then count. Every claim listed in the gate takes one slot, whatever its state. Add any worker running in this conversation that isn't listed. Free slots = cap − claims. If a project, model or tool has its own limit, count only the claims it applies to; a new claim must fit every limit that applies. A claim with an unknown outcome takes its own slot and stops nothing else. No published platform limit means use the cap.
> 2. **Claim.** Check that each step's input, authority, destination and brief are in place. Then make one patch_page write to the gate, guarded by the expected_hash read_page just gave, that removes the claims you're settling, adds a write hold for each whose destination hasn't been read, adds one claim for each free slot you can fill now (Attempt ID, Work ID, write destination, state "launching", the time, when its first proof is due) and raises the fence by 1. Never claim a Work ID that already has a claim, whatever its row says, or two steps that write to one destination, or a step that writes to a destination under a write hold. Don't hold it back for a step that isn't ready: claim what is, then come back for the rest. If it's rejected because the gate changed, or with no reason given, reread and start again, three times at most; then record the error and leave launches to the next pass. If an approval check refuses it, record the reason. If the reason names a step, mark that step blocked and write the rest without it. If it names none, write the removals alone, then each claim alone, once each and unchanged, into slots that are then free: a refused claim blocks its step, and a refused removal keeps its claim and blocks no step. If the reason covers launching as a whole, launch nothing. Never send a refused part again. If you can't tell whether a write landed, reread and look for the Attempt IDs before writing again.
> 3. **Launch.** Launch each claim once, straight away, with collaboration.spawn_agent, passing the model, mode and brief, with its Attempt ID in the worker's name. Only the pass that wrote a claim may launch it; if the gate could have changed since, reread it and launch only if the claim is still there. Do nothing else until every launch has been called and its answer recorded. If a message arrives first, make the calls and then deal with it, unless it cancels, pauses or changes the scope of a step you haven't launched: then remove that claim and don't launch it.
> 4. **Record the answers,** all in one write. Launched: "admitted", with the worker's name and the time. Refused for capacity: nothing started, so launch no more in this pass, remove that claim and any you haven't launched, and note "limit seen" with the number of claims left and the time. Use that as the cap for one hour or, if no claims are left, try one launch in each pass until one is accepted, then fill the rest as usual. If the refusal names one project, model or tool, limit only its claims and carry on with the others. Refused for permission: remove the claim, mark the step blocked, and don't retry except as “Blockers” in the Dot instructions says. No answer: leave it "launching" and add "launch called, no answer".
> 5. **Settle.** Each time you remove a claim, write the time in the gate's "last freed", in the same write. Finished or failed: remove the claim, even if the work isn't accepted. "Launching" or "admitted" with no word: look for the Attempt ID with collaboration.list_agents in the conversation that launched it; another conversation's roster isn't a reading. If it's there, it's live. If it's missing after the launching pass ended, write "not in roster" and the time on the claim. If it's missing again at least 10 minutes later, it isn't running, so remove the claim in that pass. If the launching pass has ended and its conversation shows that no launch call was made, remove it at once. Except for a missed proof, below, silence, age or an interrupt alone never removes a claim. A worker that has missed its proof, as “Workers” in the Dot instructions says: stop it with collaboration.interrupt_agent if you can, and remove its claim either way. Its destination stays under write holds until the worker has stopped or left the roster. If it turns up running later, rule 1 counts it; stop it if its work has been relaunched. If that worker's roster can't be read, as when the pass that launched it was cut off, count it as stopped once an hour has gone by since its last saved proof, or its launch if there is none, with nothing new saved. If an approval check refused a removal for lack of evidence, that refusal covers only the evidence it saw: once the readings are recorded, ask again with them.
> 6. **Keep the write hold.** When a claim goes before its destination has been read, list the destination under write holds. Nobody else writes there until that worker has stopped or left the roster and someone has then read it and recorded what landed. A hold takes no slot and blocks nothing else. Give every hold a step on its project's row, to read its destination, so that it ends. If the brief and launch record don't say where it points, it ends once its worker has ended and the same work has been accepted at a known destination.
> 7. **Claims with no Attempt ID.** Settle these the same way, by the exact worker name. If there is no worker name either, keep the slot and ask the user once.
>
> Every change to the gate raises the fence, never reuses a number, and keeps all other claims and holds. Write every time with its time zone.
>
> Instruction edits: none open. (An agent changing this ledger's rules, your Dot instructions or a wake prompt writes its name and start time here first, and clears it when done. If someone else is named, wait. If the same name has been there for over an hour, ask the user once whether to clear it.)

## Queue

Under the rules. One ordered list of every open project, highest priority first, however many there are:

> Standing approval (user, when, which projects): what needs no question, and what still does
> Last wake: Queue wake, when it started, what it decided; sweep, when it started, what it decided
> Last sweep: time every row was last gone through
> Waiting on the user: each decision or input asked for, since when; …
>
> How to fill in a row. Queue order is the user's priority; the Dot instructions say which project gets a free slot. A step listed here isn't a launch: every launch goes through the gate. Each row gives the project, its Activity ID, the user message that authorised it and when, and its limits. Then:
> Mark: first or next, if set
> Done when: the completion test for the whole project
> Accepted: n of total, and what is counted; its parts must add up to n. If either number isn't known, counting it is a ready step
> Last progress: time and what it was
> Last worker ended: time
> Approvals: the user's own words, with the date
> Left: every step still needed to meet "Done when", in order, each with its Work ID, outcome and write destination. Many alike can share one line with their count and the next few to launch. Each step is in exactly one state:
> • ready: a worker can take it now, within its limits and approvals
> • running: Attempt ID, and whether it's building, or reviewing which exact output
> • to review: the exact frozen output
> • after: the Work ID of the step, or the claim or write hold, it waits for. An “after” naming anything else, such as a result no listed step will make or an approval nobody was asked for, is a gap: add the missing step, or put the step in its true state
> • Dot: only the Dot can do it, since when
> • user: what was asked, since when. A step that needs an approval not yet given goes here: ask, never try it first
> • blocked: what was tried, by which attempt or call, the exact error, when, and who can clear it
> A step with no recorded try isn't blocked; it's ready, and trying it is the work. A limit the user or project set counts without a try: quote it. A step leaves the list when it's accepted. A failed review puts it back to ready, with its count of HOLDs. A missed proof or a failed launch puts it back to the state it had, with its count of misses. Guard each row write with the expected_hash just read; if it's rejected, reread and make only your own change.
> Details, evidence, verdicts and packet-by-packet history stay in the project's Activity. Use neutral names for personal projects. Write every time with its time zone.

That paragraph is on the live page, above the rows. The Dot instructions say how the Dot fills slots from the Queue and how the user changes it.

## Why these rules

- **The gate is the count.** The Dot can list only the workers started from its own conversation, and no page shows a platform limit. A rule that needs an account-wide count or a verified limit can't be met, so nothing ever launches. Every launch goes through the gate, so its claims are enough.
- **An unknown costs one slot.** It doesn't make the total unknown.
- **Every claim can end.** The Attempt ID is in the worker's name so a lost launch can be found, or shown to be absent, in the roster of the conversation that started it.
- **A ghost is settled on evidence, within two wakes.** Once a claim marked "submitting" with no launch call held a slot for about four hours, because nobody wrote down the absent readings and an old refusal was carried forward.
- **A missing ID doesn't hold a slot forever.** The slot limit is our own, so the worst case of releasing a ghost is one launch the platform refuses. The write hold still protects its destination.
- **A slot and a destination are separate.** A dead worker gives back its slot. Its destination stays closed to others until someone has read what landed there.
- **A blocker needs a recorded try.** Once a project's full test run was down as blocked for want of a checkout and its dependencies. No worker had tried. The first one that did had every dependency installed within a minute or two. The state list leaves nowhere to write a blocker without its try.
- **One list, worked back from the finish.** The same day the second-ranked project's row said it had no work to assign, while it also said that none of its outcomes had been tallied. Any worker could have done the tally. Rows named the next check, not what was left. A list of every remaining step shows how far off the end is, and stops work that closes nothing.
- **One write can settle and claim several slots.** A launch used to take up to four guarded writes, one slot at a time. The guard on a single write already decides which pass may launch, and a lost launch is found by its Attempt ID either way.
- **A blocker is a dated observation.** Once a slot sat idle because a row said input files were missing. They had all been saved to the Library, and the old reason had been copied forward. Two other rows were out of date too: a hold on a branch that didn't exist, and finished work still listed as ready.
- **A full queue isn't progress.** Once all six slots were on one project at ten hourly readings in a row. That project always had more ready items than there were slots, so nothing prompted anyone to prepare work for the others. The second-ranked project's row didn't change for over ten hours. "Last sweep", "Last progress" and the order in the Dot instructions make that visible and stop it.
- **An approval is recorded at full width.** The same day a top-ranked project waited over nine hours for permission to edit one more file. "Approve all" was then written down as that one file.
- **A row says when the project is done.** Without a completion test, a pass on one part reads as the whole job.
- **The fence only goes up.** The guard compares the block's text. Without a rising number, a reserve followed by a release would restore the old text and let a stale decision through.

If someone launches workers outside this ledger, the platform's refusal is the signal: record it as "limit seen" and carry on under it.

## Runtime identity and the index

Installed word for word at the end of the ledger page:

> Runtime identity is not a launch, acknowledgement or verification receipt. Record generation, brief reference and evidenced configuration only when known. Keep evidence isolated by exact scope, Work/Attempt and candidate. Never transfer an actor, identity, source, version, count or verdict from another item, attempt or analogous example. Require explicitly matching evidence; otherwise record unknown and use a neutral role or description.
>
> Activity and Scheduled Task Index: <INDEX_URL>. Exact titles, Activity IDs and automation IDs are kept there, not here. Reference only; they are not dispatch rows.

## What a project's Activity records

- **Work:** Work ID, exact input revision, dependencies, write destination, acceptance checks, state, owner, Attempt ID, worker, the model and mode set at launch, the mode the worker reports, and environment.
- **Progress:** when it was last seen and, separately, the last proof; the next proof and when it's due; who recovers it and what it is waiting for.
- **Output:** destination, artifact ID and digest or commit, coverage, checks run, failures, reviewer, verdict. A verdict counts once per exact output, inputs and checks.
- **Inputs, for finite work:** expected, landed, opened by the worker, inspected, accepted, with the IDs missing at each stage and why. An upload isn't an inspection.

Write down the intended effect before it happens and the observed effect after reading it back. If a pass is interrupted, the next one resumes the unfinished step; it doesn't repeat the finished one or drop the rest.
