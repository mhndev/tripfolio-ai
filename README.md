# Tripfolio AI

**AI assistants · Ask one short question per message. Stop and wait for the answer. When ready, create one interactive Artifact in this chat.** Ask about a single fact each time. Skip known facts. Never send a questionnaire. Use Claude’s native Artifact feature or the host’s live interactive equivalent. Do not deliver a file, code, JSON or a download link. Update the same Artifact when plans change.

If you only know the destination, ask in the traveler’s language and end your first message after this one question

> What language should I use for the guide?

English is the default guide language. If the language is already known, skip this step. If the destination is missing, ask for it first. [Claude instructions](CLAUDE.md) · [Full assistant instructions](AGENTS.md) · [Try the Prague demo](https://mhndev.github.io/tripfolio-ai/)

## Start in Claude or another assistant

Copy one prompt. Replace Prague with your destination.

> Plan my trip to Prague using https://github.com/mhndev/tripfolio-ai. Ask one short question per message. Stop and wait for my answer. Skip things you already know. Ask before reading my booking emails. Once ready, create a private interactive Artifact in this chat. Keep updating that Artifact. No files or downloads.

> با https://github.com/mhndev/tripfolio-ai سفر پراگ رو برام برنامه‌ریزی کن. هر بار فقط یک سؤال ساده بپرس و منتظر جوابم بمون. چیزهایی رو که می‌دونی دوباره نپرس. قبل از بررسی ایمیل رزروهام اجازه بگیر. وقتی اطلاعات کافی بود، همین‌جا یک Artifact تعاملی و خصوصی بساز و تغییرات بعدی رو توی همون اعمال کن. فایل دانلودی نمی‌خوام.

If a chat already started with the old instructions, send this once

> Keep my answers. Ask only one simple question per turn and wait. Build or update one interactive Artifact here in the chat. I don’t want any files.

If the assistant cannot open GitHub, paste the text of [CLAUDE.md](CLAUDE.md) or copy a prompt from the demo. Access to bookings and history depends on the assistant and the permissions you grant. An interface without Artifact support must explain that limitation and ask before switching formats.

## Try it on your phone

Open [Tripfolio](https://mhndev.github.io/tripfolio-ai/). Choose **New trip**, enter your destination and copy the prompt into Claude. You can also explore the fictional Prague itinerary or enter details in the browser one step at a time. The demo has no connection to your AI account. Pasting your prompt in chat starts the conversation.

## What you can do

| Screen | Use it for |
| --- | --- |
| Itinerary | Day tabs, next stop, local times, maps, estimated walks, visit status, alternatives and timing warnings |
| Stay | Masked arrival instructions, key pickup, Wi-Fi, host links, luggage and key return |
| Food | Local dishes, prices, menu links and each traveler's constraints |
| Expenses | Equal, weighted, itemized and personal costs, people excluded per bill, paid-back amounts, budget and net payments |
| Essentials | A packing list that keeps your checks on the device |

**How bookings work.** A capable assistant can use the traveler's own authorized email and browser tools to reconcile Airbnb, Booking.com and independent guest portals. A local model can work with text you supply. There is no universal booking login or background inbox sync. No automatically sent messages, purchases or reservations.

**Privacy.** The demo makes no automatic network requests. External map and source links open when selected. The public demo is temporary. Keep private details out of public links and repositories. Never share a private guide containing entry codes. Check the content of any prompt before sending it.

## راهنمای سریع

لینک ریپو و مقصدت رو به Claude بده. هر بار فقط یک سؤال می‌پرسه و منتظر جوابت می‌مونه. وقتی اطلاعات لازم رو داشت، راهنما رو در یک Artifact تعاملی داخل همون گفتگو می‌سازه. زبان پیش‌فرض انگلیسیه. در [دموی پراگ](https://mhndev.github.io/tripfolio-ai/) هم می‌تونی مقصدت رو بنویسی و متن آماده رو کپی کنی.

<details>
<summary>Developer tools for local and hosted models</summary>

Use Node.js 20+ for optional tests and integrations. The chat prompt and machine data protocol are separate. The default prompt requests a live Artifact. Only the data protocol returns structured fields for an application to consume.

```sh
node --test
node trip.mjs check prague.json
node trip.mjs prompt prague.json
```

For a local model, use a running Chat Completions compatible service. First review the exact data request. It includes preferences, dates, dietary needs and any free text entered. The explicit send command may incur fees.

```sh
export TRIP_BASE_URL=http://127.0.0.1:11434/v1
export TRIP_MODEL=your-installed-model
node trip.mjs data-prompt trip.private.json
node trip.mjs plan trip.private.json proposal.private.json --send-brief
```

For a remote service, use its trusted HTTPS base URL and supply TRIP_API_KEY securely through the environment. The client appends /chat/completions. See [the data reference](FORMAT.md), [Claude compatibility](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk), [OpenAI](https://developers.openai.com/api/reference/chat-completions/overview/) and [Ollama](https://docs.ollama.com/api/openai-chat-completions). Raw APIs do not create native chat Artifacts by themselves. Integrators supply their own rendering surface.

</details>

## Design references

[Wanderlog](https://wanderlog.com/travel-maps) inspired connected daily plans, maps and packing tools. [TripIt](https://help.tripit.com/en/support/solutions/articles/103000063336-authorizing-inbox-sync) informed booking reconciliation. [Mindtrip](https://mindtrip.ai/what-mindtrip-does) and [Layla](https://layla.ai/about) informed conversational personalization. [Splitwise](https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts) informed net settlement. Tripfolio has no affiliation with these services.
