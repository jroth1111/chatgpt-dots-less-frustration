# Setting up your ChatGPT Dot

You do this once, in about 20 minutes. Do the steps in order: later steps need the URLs and approvals from earlier ones.

ChatGPT's menus change, so a label here may differ slightly from what you see. An agent with browser automation can do each step for you, once you agree to it. It must not fill in an approval for you (steps 4 and 5).

Keep a note of three URLs as you go: the Dot's conversation, the ledger page and the index page. Your agent will ask for the Dot's URL on later runs. The other two are written into the Dot's instructions.

## 1. Create the Dot

In ChatGPT, open **Dots** and create one. Any name works. Open its conversation and copy that URL.

Check that it can launch cloud subagents and edit pages. Ask it: "Which tools can you use? Can you launch cloud subagents, create and edit pages, and create scheduled tasks?"

## 2. Create the two pages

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

## 3. Paste the Custom Instructions into ChatGPT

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

## 4. Record your standing approval

Tell the Dot, in your own words, what it may do without asking. For example:

> You may edit, save privately, run tests and push to private review branches. Ask before merging, deploying, spending money, contacting anyone, touching credentials or deleting anything that can't be recovered.

Ask it to write your words, with today's date, on the Queue's "Standing approval" line, and to read the line back. Skip this step if you want the Dot to ask every time.

## 5. Create the two scheduled wakes

These must come after step 4. The wake prompts refer to your standing approval and its date.

In the Dot's conversation, create two scheduled tasks. Set each to run in the cloud only (not on a connected computer), with no end date, in your time zone:

| Task | Repeats | Prompt |
|---|---|---|
| Queue wake | every 10 minutes | the "Queue wake" quote in [wakes.md](wakes.md) |
| Queue sweep | every hour | the "Queue sweep" quote in [wakes.md](wakes.md) |

In each prompt:

- Replace `<LEDGER_URL>`.
- Decide about the **"Authority"** paragraph:
  - **Keep it** if you want wakes to launch queued work without asking. Put in today's date as the date you authorised wakes to fill slots, and the date from step 4 as the date of the standing approval. If you skipped step 4, delete the paragraph's second sentence, the one about the standing approval.
  - **Delete the whole paragraph** if you want the Dot to queue work but wait for you before launching it.

Ask the Dot to add both task IDs to the index page.

## 6. Check it works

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
