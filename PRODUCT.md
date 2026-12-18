# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js, React, Tailwind and Base UI, as set by this starter. Sign-in through the company's own identity provider.

## Users

Colleagues at one company who track internal requests: people who raise them (editors) and people who read them (viewers). A few admins manage who may do what. (Inferred from the sample app; replace with the real audience.)

## Product Purpose

A request tracker that shows what is open, in progress and done, so nobody has to ask in chat. Success: everyone can see the status of a request without asking. (Inferred; replace with the real purpose.)

## Capabilities and Constraints

- Sign in with a verified company email; first sign-in has no access until an admin grants a role.
- List, filter, create and change the status of requests.
- Admins grant roles on the users page.
- Data lives in the database named in `docs/data.md`.

## Scope

In: viewing, filtering, creating and updating requests; role management.
Out: file attachments, comments, notifications, public access, anything outside the company.
Who may use it: people whose verified email is on an allowed company domain and who an admin has given a role.

## Evidence on Hand

Twelve invented sample requests in `src/server/db/schema.ts`. No real data is in this repository.

## Product Principles

1. Plain words over jargon.
2. Dense, scannable tables over decoration.
3. Access is decided by the server, never by hiding a button.

## Accessibility & Inclusion

Pages must pass the automated WCAG A and AA scan in the browser tests.
