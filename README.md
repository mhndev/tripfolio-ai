# Tripfolio AI

**[Open the Prague demo or start a trip](https://mhndev.github.io/tripfolio-ai/)** · [Download the project](https://github.com/mhndev/tripfolio-ai/archive/refs/heads/main.zip) · [AI instructions](AGENTS.md)

The live demo opens on a phone. Choose **Files → Offline HTML copy** before leaving the page to keep changes. Treat the downloaded copy as private.

**Turn one destination into an offline trip guide for your group.** Get daily routes, local food for different diets, a private arrival guide, packing checks and an expense ledger that works down to the last cent.

**For AI assistants** · When a traveler gives you this link and a destination, start the interview in [AGENTS.md](AGENTS.md). Use [FORMAT.md](FORMAT.md) to return their private trip. Ask only for missing details. English is the default guide language.

## Start in any chat

Copy this and change Prague to your destination.

> Plan my trip to Prague using https://github.com/mhndev/tripfolio-ai. Read AGENTS.md first. Ask only what you need, confirm your guesses and build my private offline guide. Ask before reading my booking emails.

> با https://github.com/mhndev/tripfolio-ai سفر پراگ رو برام برنامه‌ریزی کن. اول AGENTS.md رو بخون. فقط سؤال‌های لازم رو بپرس، حدس‌هات رو با من تأیید کن و راهنمای آفلاین خصوصی بساز. قبل از بررسی ایمیل‌های رزرو ازم اجازه بگیر.

A link works with assistants that can open GitHub. For a model without browsing, attach AGENTS.md and FORMAT.md or use the standalone brief below. The repo itself cannot connect an account, see past chats or read your inbox.

## Try it without an account

1. [Download the standalone planner](https://raw.githubusercontent.com/mhndev/tripfolio-ai/HEAD/index.html). Save the file as index.html and open it in a browser with JavaScript enabled. If the link shows code, use GitHub’s download button on [index.html](index.html). You can also download the repository ZIP and open that file. No web server, package install or API key is needed.
2. Explore the fictional three-day Prague sample in English or Persian. For Prague you can reuse sightseeing ideas on your own dates. Review holiday hours and route estimates. Select **New trip** to start with your own dates, travelers, split weights, food and walking limits. The sample never populates your ledger.
3. Choose **Ask AI to plan**. Review the brief, then copy it to your assistant. Paste the returned JSON under **Files** and choose **Import**. The brief works even if the model cannot open this repo. A model without web access can suggest a draft. Verify changing facts separately.
4. Save **Offline HTML copy** for the road and **Private JSON backup** for later edits. Export before switching trips, browsers or devices. Open HTML in a real browser, as some mobile file previews disable JavaScript. Map directions and external sources need internet.

## What you can do

| Screen | Use it for |
| --- | --- |
| Itinerary | Day tabs, next stop, local times, maps, estimated walks, visit status, alternatives and timing warnings |
| Stay | Masked arrival instructions, key pickup, Wi-Fi, host links, luggage and key return |
| Food | Local dishes, prices, menu links and each traveler's constraints |
| Expenses | Equal, weighted, itemized and personal costs, people excluded per bill, paid-back amounts, budget and net payments |
| Essentials | A packing list that keeps your checks on the device |

**How bookings work.** A capable assistant can use the traveler's own authorized email and browser tools to reconcile Airbnb, Booking.com and independent guest portals. A local model can work with text you supply. There is no universal booking login or background inbox sync. No automatically sent messages, purchases or reservations.

**Privacy.** Index.html works on your device. It makes no automatic network requests. Clicking a map or source opens that provider. The current trip is saved in browser storage when available. On GitHub Pages the session is temporary. Download your own copy before leaving. Private exports and browser storage are plain text. Hiding fields is for shoulder privacy only. Clearing local edits does not erase the embedded original or downloaded copies. Do not commit trips, receipts, entry codes or API keys. Use one designated keeper of the current file, as simultaneous edits do not sync. Review shared devices, downloads and backups.

## Local and hosted models

ChatGPT, Claude, Muse, Gemini and local chat tools can all use plain text and JSON if their interface supports it. A model's tools and context window determine what it can retrieve. For custom software, use the same [contract](FORMAT.md) over files or standard input. No vendor SDK is required.

Optional Node.js 20+ commands, run from a trusted copy of this project

```sh
node --test
node trip.mjs check prague.json
node trip.mjs build prague.json demo.private.html
node trip.mjs prompt trip.private.json > brief.private.txt
# Give the brief to your model. Save just the JSON response.
node trip.mjs apply trip.private.json answer.json updated.private.json
node trip.mjs build updated.private.json guide.private.html
```

For direct access to a Chat Completions compatible service, first export your own trip and review the prompt. Change the model to one you have installed. For example, with a running Ollama server

```sh
export TRIP_BASE_URL=http://127.0.0.1:11434/v1
export TRIP_MODEL=your-installed-model
node trip.mjs prompt trip.private.json
node trip.mjs plan trip.private.json proposal.private.json --send-brief
node trip.mjs build proposal.private.json proposal.private.html
```

For a hosted model, set TRIP_BASE_URL to its trusted HTTPS base URL and supply TRIP_API_KEY securely through the environment. The client appends /chat/completions. Check your provider's [OpenAI](https://developers.openai.com/api/reference/chat-completions/overview/), [Claude compatibility](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk) or [Ollama](https://docs.ollama.com/api/openai-chat-completions) documentation. Use the file workflow for other protocols. Inference may incur fees. Only the plan command sends the brief. It includes route, dates, preferences, dietary needs and any free text you put there. Avoid identifying or sensitive information. The API response cannot replace the ledger, stay, names or dates. Inspect the proposal before using it. Existing output files are never overwritten.

## Design references

[Wanderlog](https://wanderlog.com/travel-maps) inspired connected daily plans, maps and offline access. [TripIt](https://help.tripit.com/en/support/solutions/articles/103000063336-authorizing-inbox-sync) informed booking reconciliation. [Mindtrip](https://mindtrip.ai/what-mindtrip-does) and [Layla](https://layla.ai/about) informed conversational personalization. [Splitwise](https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts) informed net settlement. Tripfolio has no affiliation with these services.

## راهنمای سریع

[نسخهٔ آنلاین](https://mhndev.github.io/tripfolio-ai/) را باز کن یا فایل index.html را با مرورگر اجرا کن. برای دیدن نمونهٔ پراگ روی «فارسی» بزن. برای سفر خودت «سفر جدید» را انتخاب کن. زبان پیش‌فرض انگلیسی است. زمان و سقف پیاده‌روی هر نفر، محدودیت غذایی، روش رفت‌وآمد و سهم‌ها را مشخص کن. متن آماده را به هر مدل دلخواه بده و پاسخ JSON را از بخش «فایل‌ها» وارد کن. برای سفر بعدی یا تغییر دستگاه از فایل فعلی پشتیبان بگیر. اطلاعات واقعی سفر را در گیت‌هاب منتشر نکن.
