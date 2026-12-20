# Stacked

**When do the little payments collide?** Stacked puts every pay-in-4 plan on one calendar with your paychecks, bills and weekly spending, and shows the first day the balance goes below zero.

Live: https://aayush10shah-tech.github.io/stacked/

## What it does
- Splits each purchase into four payments two weeks apart and lists their dates.
- Runs a 70-day register: paychecks, bills, spending, payments and fees.
- Switch a plan off to see what changes.
- Try one more purchase: it shows what happens if you buy today, and the first start date (within four weeks) that leaves no day below zero.
- Choose whether a same-day paycheck posts before or after payments.

## How it works
`src/money.ts` is a small deterministic simulation in whole cents. React draws it. There is no server, no account, no network call and no AI in the app. Tests: `npm test`.

## Limits
An educational model, not financial advice. It assumes four equal payments with the first at purchase, one fee per payment that leaves the balance negative, and monthly bills every 30 days. Real lenders and banks differ: they may decline a payment, charge late fees, cap overdraft fees or charge none. The $35 default fee is an editable example, not any particular bank's price. All sample data is synthetic.

## Run it
```
npm install
npm run dev
```

## Third-party and reused work
New for the Global FinTech Innovation Challenge 2026. Reused from my earlier projects: the MIT license file, TypeScript config and GitHub Pages workflow. Libraries: React, Vite, Vitest. Fonts: Fraunces and IBM Plex Mono (SIL OFL).

## AI assistance
This project was made by Aayush Shah with the assistance of Claude Code. Claude was used to propose the idea, write the code and test features, and draft the write-up, slides and demo video.
