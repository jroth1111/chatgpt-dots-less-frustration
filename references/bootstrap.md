# Setup message

Send this to the Dot with `dot-instructions.md`, `work-ledger.md` and `wakes.md` attached. It is safe to send to a Dot that is partly set up: the Dot reuses what already exists and creates only what is missing. It gives no approvals: [setup.md](setup.md) step 4 covers those, in your own words.

> Set yourself up from the three attached files. I'm explicitly asking you to create these pages and tasks and to replace your Custom Instructions. Do the steps in order, read each result back, and copy text word for word. Use your own tools: Pages (create_page, read_page, patch_page, edit_page), Custom Instructions (read_instructions, update_instructions) and Scheduled Tasks (create, get, update).
>
> Some of this may already exist from an earlier attempt. Before creating anything, look for it by its exact title or name. If it exists, reuse it and make it match; never create a second one. If you find more than one, use the oldest, delete nothing, and list the others in your report.
>
> 1. Index page. Find, or create with create_page in a Space you can edit, a text page titled "Activity and Scheduled Task Index". Note its URL.
> 2. Ledger page. Find, or create with create_page, a text page titled "Cloud Dispatch Ledger". Read an existing one with read_page first. If it already has claims or Queue rows, it is in use: change nothing on it and say so in your report. Otherwise, from work-ledger.md, without the leading ">" markers, make it hold exactly this, top to bottom, using edit_page for an existing page, then read it back with read_page:
>    - the gate as "Dispatch gate · fence 0 · cap 6 · limit seen: none · last freed: none", then "Claims: none" and "Write holds: none";
>    - the whole "Rules" quote, from "Claiming a slot" through "Instruction edits: none open.";
>    - the Queue header as "Standing approval: none yet", "Last wake: none yet", "Last sweep: none yet" and "Waiting on the user: none", then the "How to fill in a row" paragraph;
>    - the "Runtime identity and the index" quote, with <INDEX_URL> replaced by the index page's URL.
> 3. Custom Instructions. With update_instructions, replace your Custom Instructions with the whole of dot-instructions.md, with <LEDGER_URL> and <INDEX_URL> replaced by the two page URLs. Change nothing else, not even punctuation or spacing. Then verify the saved text character by character:
>    - Reload the saved text with read_instructions, not from what you just wrote.
>    - Build the expected text: dot-instructions.md with the two placeholders replaced. If you can run code, compare the two strings directly and give the length of each and a SHA-256 of each. Otherwise compare them paragraph by paragraph, then line by line, and give each one's length.
>    - Report the line count and character count of the expected text and the saved text, and quote any differing passage from both.
>    - If there is any difference, including a missing or extra character, fix it, save again and repeat the comparison. Don't go on until the two texts are identical, and say so in your report. If you can't make them identical, stop and say why.
> 4. Scheduled tasks. Find, or create with Scheduled Tasks create, two scheduled tasks, each running in the cloud only, with no end date, in my time zone: "Queue wake" every 10 minutes and "Queue sweep" every hour. If a task with that name exists, change it with update rather than creating another. Give each its prompt from wakes.md, with <LEDGER_URL> filled in and the whole "Authority" paragraph left out, unless an existing task already has that paragraph with its dates filled in: then keep that paragraph as it is. I'll give authority separately. Then read each saved definition with get and check that it is active, runs in the cloud only, has the right schedule, and that its prompt matches the expected text character by character, compared the same way as in step 3. Fix and check again until it does. If you can't, mark it failed and say why.
> 5. Index entries. With patch_page, make the index page list both task IDs and both page URLs, once each.
> 6. Report in this table, one row per item, and don't launch any workers:
>
>    | Item | Status | URL or ID | Detail |
>    |---|---|---|---|
>    | Index page | created, reused or failed | | |
>    | Ledger page | created, reused, in use or failed | | |
>    | Custom Instructions | identical or failed | | both lengths and SHA-256s, or the difference |
>    | Queue wake | created, updated or failed | | |
>    | Queue sweep | created, updated or failed | | |
>    | Index entries | done or failed | | |
>
>    For each failure, put the exact error or what you saw in Detail.
