# Mind With Muscle

Next.js 16, React 19, Tailwind 4, Motion, Three.js. Data lives in SQLite through Node's built-in driver, so it needs Node 24.

    npm install
    cp .env.example .env.local   # then set ADMIN_PASSWORD
    npm run dev                  # website on /, admin on /admin
    npm run build && npm start

## Where things are

| What | File |
|---|---|
| Plans, prices, comparison table | `lib/plans.ts` |
| Plan finder questions and matching rules | `lib/quiz.ts` |
| Team, phone, email, social links | `lib/people.ts` |
| Loader and 3D plate | `components/PlateStage.tsx` |
| Legal pages, copied from the current site | `content/legal.json` |
| Admin | `app/admin/` |

The discount is set in Admin > Offer. It updates every price and the lettering on the red plate.

## Data

Everything is in `data/mwm.db`. Set `DATA_DIR` to move it. Rows with `sample=1` are made up for the demo; live rows are `sample=0`. The file must sit on a disk that persists, so a serverless host such as Vercel needs a hosted database instead (change `lib/db.ts`).

Website events hold no names, numbers or quiz answers. Answers are saved only with an application the visitor sends.

## Adding Razorpay

Applications are saved in `app/api/lead/route.ts`. Create the Razorpay order on the server from the plan id and `getOffer()`, never from a price sent by the browser, and mark the lead `joined` only after verifying the webhook signature. Prices are ranges today, so decide the exact price for each plan first.

## Adding AI suggestions

`getStats()` in `lib/stats.ts` returns the numbers the admin shows. Send that object to the model. It contains no personal data.
# mind-with-muscle
