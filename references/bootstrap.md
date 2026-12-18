# Setup message

Send this to a new Dot with `dot-instructions.md`, `work-ledger.md` and `wakes.md` attached. It gives no approvals: [setup.md](setup.md) step 4 covers those, in your own words.

> Set yourself up from the three attached files. I'm explicitly asking you to create these pages and tasks and to replace your Custom Instructions. Do the steps in order, read each result back, and copy text word for word.
>
> 1. In a Space you can edit, create an empty page titled "Activity and Scheduled Task Index". Note its URL.
> 2. Create a page titled "Cloud Dispatch Ledger". From work-ledger.md, without the leading ">" markers, put on it, top to bottom:
>    - the gate as "Dispatch gate · fence 0 · cap 6 · limit seen: none · last freed: none", then "Claims: none" and "Write holds: none";
>    - the whole "Rules" quote, from "Claiming a slot" through "Instruction edits: none open.";
>    - the Queue header as "Standing approval: none yet", "Last wake: none yet", "Last sweep: none yet" and "Waiting on the user: none", then the "How to fill in a row" paragraph;
>    - the "Runtime identity and the index" quote, with <INDEX_URL> replaced by the index page's URL.
> 3. Replace your Custom Instructions with the whole of dot-instructions.md, with <LEDGER_URL> and <INDEX_URL> replaced by the two page URLs. Change nothing else, not even punctuation or spacing. Then verify the saved text character by character:
>    - Reload your Custom Instructions from the saved settings, not from what you just wrote.
>    - Build the expected text: dot-instructions.md with the two placeholders replaced. If you can run code, compare the two strings directly and give the length of each and a SHA-256 of each. Otherwise compare them paragraph by paragraph, then line by line, and give each one's length.
>    - Report the line count and character count of the expected text and the saved text, and quote any differing passage from both.
>    - If there is any difference, including a missing or extra character, fix it, save again and repeat the comparison. Don't go on until the two texts are identical, and say so in your report. If you can't make them identical, stop and say why.
> 4. Create two scheduled tasks, each running in the cloud only, with no end date, in my time zone: "Queue wake" every 10 minutes and "Queue sweep" every hour. Give each its prompt from wakes.md, with <LEDGER_URL> filled in and the whole "Authority" paragraph left out. I'll give authority separately.
> 5. List both task IDs and both page URLs on the index page.
> 6. Report the two page URLs and both task IDs, and anything you couldn't do, with the exact error. Don't launch any workers.
