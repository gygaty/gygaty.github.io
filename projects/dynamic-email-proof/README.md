# Dynamic flash-sale email: interactive proof

An interactive recreation of a personalised pre-cruise flash-sale email that I build and QA in Salesforce Marketing Cloud. It works like a testing proof: pick a subscriber and the email renders again with that person's data, the same way AMPscript personalises it when it is sent.

**Live demo:** https://gygaty.github.io/projects/dynamic-email-proof/

> The brand (Lumara Cruises), the passengers and the offers are fictional. The structure and the personalisation logic follow the production work.

## What it shows

| Module | Rule |
|---|---|
| Subject and preheader | Pulled from a copy table by drop and segment, with the first name added |
| Onboard credit banner | Shown only when the guest's remaining onboard credit is $50.00 or more |
| Rewards card offer | Shown only when the guest is not in the cardholder data extension (30,000 points = $300 onboard credit) |
| Countdown | Days from the send date to the sail date |
| Loyalty status | Badge from the loyalty tier, with a default badge for guests who have none |

The side panel names the rule behind each module and shows an AMPscript-style snippet of how it is built. You can also switch between Desktop and Mobile, turn cardholder status on or off, and move the onboard credit balance to watch the email change.

## My role in the production work

- Built the flash-sale email drops in Salesforce Marketing Cloud (AMPscript, HTML, content blocks).
- Built the dynamic logic: copy pulled by segment, the cardholder offer and the onboard credit banner.
- Did QA by sending tests from Marketing Cloud to Litmus for each subscriber profile, then reviewed rendering across email clients.

## Tech

HTML, CSS (container queries for the mobile layout) and vanilla JavaScript. No build step, dependencies, external fonts or tracking.
