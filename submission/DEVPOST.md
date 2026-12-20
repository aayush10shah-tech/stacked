# Devpost fields (ready to paste)

**Title:** Stacked
**Tagline:** See the day your pay-in-4 plans collide, before you add one more.
**Built with:** typescript, react, vite, vitest
**Links:** https://aayush10shah-tech.github.io/stacked/ and https://github.com/aayush10shah-tech/stacked
**Video:** https://youtu.be/YwK5X9MY0go
**Screenshots:** submission/screenshots/

## Description

## The problem
Pay in four makes a price look four times smaller. With several plans running, the payment dates overlap with bills and weekly spending, and it is hard to see which day the money runs out.

## What it does
Stacked puts every plan on one calendar with your paychecks, bills and spending, and names the first day the balance goes below zero. You can switch plans off, price one more purchase (it checks every start date in the next four weeks), choose whether a same-day paycheck posts first, and read every entry in the register.

In the built-in example, a made-up student with three plans goes below zero on February 12 with $105 in modeled fees. With the winter coat plan switched off, no day in the 70-day window goes below zero.

## How it works
A small deterministic simulation in whole cents (TypeScript), tested with Vitest, drawn with React as a static site. No server, no account, no AI inside the app, and nothing you type leaves the browser.

## Limits
Educational model, not financial advice. It assumes four equal payments with the first at purchase, one fee for each payment that leaves the balance negative, and monthly bills every 30 days. Real lenders and banks differ. All sample data is synthetic.

## Pre-existing work and resources
The app is new for this event. Reused from my earlier projects: the MIT license file, TypeScript config and GitHub Pages workflow. Libraries: React, Vite, Vitest. Fonts: Fraunces and IBM Plex Mono (SIL OFL). Video narration is synthetic (Kokoro).

## AI assistance
This project was made by Aayush Shah with the assistance of Claude Code. Claude was used to propose the idea, write the code and test features, and draft the write-up, slides and demo video.
