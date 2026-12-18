# Setting up your ChatGPT Dot

A Dot can build most of its own setup. It can create pages, create and edit scheduled tasks, and edit its own Custom Instructions when you ask it explicitly. Only two things need you: creating the Dot, and giving the approvals in your own words. Setup takes one message and a few minutes. If the Dot can't do part of it, your coding agent tells you which part and gives you the hand steps for that part only.

ChatGPT's menus change, so labels may differ slightly. An agent with browser automation can send these messages for you, once you agree. It must never write an approval for you.

## 1. Create the Dot (you)

1. In ChatGPT, open **Dots** and create one. Any name works.
2. Make sure it has a Space it can create and edit pages in.
3. Copy the Dot's conversation URL. Your coding agent will ask for it.

## 2. Send the setup message

In the Dot's conversation, attach these three files from this repo:

- `references/dot-instructions.md`
- `references/work-ledger.md`
- `references/wakes.md`

Then send the message in [bootstrap.md](bootstrap.md) as written. The Dot will:

- find or create the index page and the ledger page;
- install its own Custom Instructions with both page links filled in, and check the saved text character by character;
- find or create the two scheduled wakes, without authority to launch work, and check their saved prompts the same way;
- list the task IDs on the index page;
- report back in a table: what it created, what it reused and what it couldn't do.

It launches nothing. The message is safe to send again: the Dot reuses whatever already exists and never makes a second copy.

## 3. Check what it built

Don't rely on the Dot's report alone. Your coding agent's step 0 checks every item again itself:

- the saved Custom Instructions match `references/dot-instructions.md` character for character, once the two links are filled in;
- both pages open and hold the right blocks;
- there is exactly one Queue wake and one Queue sweep, each active, cloud only, on its schedule and with the expected prompt.

For anything that still fails, the agent tells you what it saw and asks you to do that item by hand, with your page URLs and task names filled in:

| Failed item | Hand step |
|---|---|
| Index or ledger page | H1 |
| Custom Instructions | H2 |
| Either wake | H4 |

Then it checks those items again. It doesn't resend the setup message or try another route without asking you.

To look yourself, open the Dot's Custom Instructions at **https://chatgpt.com/settings/personalization?instructions=dot** (Settings → Personalization). They should match `references/dot-instructions.md` exactly, apart from the two links, and end with "Mark an Activity completed only when its whole scope is accepted."

## 4. Give your approvals (you)

These are yours alone. Send them in your own words.

1. **Standing approval:** what the Dot may do without asking. For example:

   > Standing approval: you may edit, save privately, run tests and push to private review branches. Ask before merging, deploying, spending money, contacting anyone, touching credentials or deleting anything that can't be recovered. Write this word for word, with today's date, on the Queue's "Standing approval" line and read it back.

2. **Wake authority (optional):** whether the wakes may launch queued work without you. To allow it:

   > I authorise every wake to fill free cloud slots from the Queue, for any project in it, each within its own mandate, limits and holds. Add the "Authority" paragraph from wakes.md to both wakes, with today's date for this authority and the date of my standing approval, and read both prompts back.

   Without it, the Dot keeps the Queue up to date and launches only when you tell it to.

## 5. Check it works

In your coding agent, run `/chatgpt-dots-less-frustration` with a small real plan, such as one change and its test. Then expect:

| Within | You should see |
|---|---|
| a few minutes | a Queue row for the project, listing its steps |
| a few minutes | a claim in the gate, then a worker's name on it |
| 10 minutes | the "Last wake" line updated by the Queue wake |
| the worker's run | its output saved where the brief said |
| after that | a verdict from a different worker |
| when a worker ends | the next launch, with nobody prompting |

If nothing is claimed after 10 minutes, check that "Last wake" changed. If it didn't, the wake isn't running or can't open the ledger. Also look at the Queue's "Waiting on the user" line. [wakes.md](wakes.md) has the fuller checklist ("Confirm it works").

## Keeping it in sync

These files are reference copies. Each rule has one live home: the Dot's Custom Instructions, the ledger, a wake prompt or a project's Activity. When you change a rule, change it in ChatGPT and in your copy together. The skill's step 0 compares the live text with these files whenever it does a full check.

## Doing it by hand

Use these steps instead of step 2, or for any part the Dot couldn't do. They take about 20 minutes. Keep a note of the ledger page and index page URLs as you go.

### H1. Create the two pages

Create both pages where the Dot can open and edit them, for example in a Space it has access to. Then ask the Dot to open each one and read back its first line. That proves it can reach them.

**The Activity and Scheduled Task Index.** Create an empty page titled "Activity and Scheduled Task Index". The Dot will list its project Activities and scheduled task IDs here. Copy its URL. This is `<INDEX_URL>`.

**The Cloud Dispatch Ledger.** It holds four blocks, top to bottom. Paste each from [work-ledger.md](work-ledger.md) without the leading `>` quote markers.

1. The gate, filled in for an empty start:

   ```
   Dispatch gate · fence 0 · cap 6 · limit seen: none · last freed: none
   Claims: none
   Write holds: none
   ```

2. The rules: everything in the "Rules" quote, from **Claiming a slot** through the "Instruction edits: none open." line.
3. The Queue header, filled in for an empty start, followed by the "How to fill in a row" paragraph from the "Queue" quote:

   ```
   Standing approval: none yet
   Last wake: none yet
   Last sweep: none yet
   Waiting on the user: none
   ```

4. The "Runtime identity and the index" quote, with `<INDEX_URL>` replaced by the index page's URL.

Copy the page's URL. This is `<LEDGER_URL>`.

### H2. Paste the Custom Instructions into ChatGPT

This is the step that changes how the Dot behaves. Cloning this repo, or invoking the skill, changes nothing in ChatGPT until this text is pasted into the Dot's own Custom Instructions. These are separate from your account-wide ChatGPT custom instructions.

1. Copy the instructions with your two URLs filled in. Run this from the repo folder, replacing the two example URLs with yours:

   ```sh
   sed -e 's#<LEDGER_URL>#https://chatgpt.com/your-ledger-page#' \
       -e 's#<INDEX_URL>#https://chatgpt.com/your-index-page#' \
       references/dot-instructions.md | pbcopy      # macOS; on Linux use: xclip -selection clipboard
   ```

   Or open [dot-instructions.md](dot-instructions.md), copy all of it, and replace `<LEDGER_URL>` and `<INDEX_URL>` by hand after pasting.
2. Open the Dot's Custom Instructions. On chatgpt.com go straight to **https://chatgpt.com/settings/personalization?instructions=dot**, or open **Settings → Personalization** and choose the Dot's **Custom instructions**. You need to be signed in to the account that owns the Dot.
3. Clear the box and paste. Check that no `<LEDGER_URL>` or `<INDEX_URL>` is left.
4. Optional: to use other models, edit the sentence beginning "Every worker is a GPT-6.3 Astra cloud subagent".
5. Save. Reload the page and check the saved text ends with "Mark an Activity completed only when its whole scope is accepted." If it was cut short, ChatGPT's limit has changed: tell your agent, and don't run the Dot on partial rules.

### H3. Record your standing approval

Tell the Dot, in your own words, what it may do without asking. For example:

> You may edit, save privately, run tests and push to private review branches. Ask before merging, deploying, spending money, contacting anyone, touching credentials or deleting anything that can't be recovered.

Ask it to write your words, with today's date, on the Queue's "Standing approval" line, and to read the line back. Skip this step if you want the Dot to ask every time.

### H4. Create the two scheduled wakes

These must come after H3. The wake prompts refer to your standing approval and its date.

In the Dot's conversation, create two scheduled tasks. Set each to run in the cloud only (not on a connected computer), with no end date, in your time zone:

| Task | Repeats | Prompt |
|---|---|---|
| Queue wake | every 10 minutes | the "Queue wake" quote in [wakes.md](wakes.md) |
| Queue sweep | every hour | the "Queue sweep" quote in [wakes.md](wakes.md) |

In each prompt:

- Replace `<LEDGER_URL>`.
- Decide about the **"Authority"** paragraph:
  - **Keep it** if you want wakes to launch queued work without asking. Put in today's date as the date you authorised wakes to fill slots, and the date from H3 as the date of the standing approval. If you skipped H3, delete the paragraph's second sentence, the one about the standing approval.
  - **Delete the whole paragraph** if you want the Dot to queue work but wait for you before launching it.

Ask the Dot to add both task IDs to the index page.
