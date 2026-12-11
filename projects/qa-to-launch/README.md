# QA to launch

An interactive walkthrough of how I take one Salesforce Marketing Cloud email from brief to a scheduled send.

The email is **D29 · Cyber Week flash sale** for Lumara Cruises, the same fictional brand and guests as the [dynamic email demo](../dynamic-email-proof/). Brand, guests, offers, people and ticket numbers are fictional. The steps are the ones I follow on real sends.

## The eight steps

1. **Brief**: what we send, to whom, when, and how we measure it (clicks and purchases, with opens as a secondary signal).
2. **Test plan**: every rule written down, and five test profiles that cover all 13 branches, including the edge cases: no first name, credit at exactly $50.00 and at $49.99.
3. **Build & debug**: each profile run through the email's logic on dev data. The debug run catches a missing copy row for the Alaska segment.
4. **Test sends**: one proof per profile, sent to Litmus.
5. **Litmus**: six clients in light and dark mode. Catches a CTA button that loses its background in Outlook (fixed with a VML bulletproof button) and a logo that disappears in dark mode.
6. **QA checklist**: the same eight checks on every send. Catches an offer value that doesn't match the offer sheet.
7. **Sign-off**: one comment with every proof, tagged to the reviewers, then three approvals.
8. **Schedule**: scheduled on Wednesday, November 25 for Tuesday, December 1. That is six days early, so launch day is for watching results.

## Two ways to view it

- **Watch it (about 1 minute):** the simulation plays by itself, step by step, with a caption explaining each one. Pause, go back or skip with the buttons or the arrow keys and space. There's also a full-screen button for screen sharing. Link straight to it with `?play`: https://gygaty.github.io/projects/qa-to-launch/?play
- **Click through it yourself:** run each step and fix each issue yourself.

## How it's built

A single static HTML file with no dependencies. It works in light and dark mode, keyboard only and with reduced motion, and on phones.
