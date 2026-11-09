# How the legal pages are written

The Terms of use (`src/app/terms/page.tsx`) are the lawyer-reviewed text for Meet Well Limited,
effective 28 October 2026, copied word for word from Rasheed's PDF ("MEETWELL TERMS OF USE",
kept outside the repo). Never reword them. Any change to the wording goes to the lawyer first,
then onto the page, with a new "Last updated" and "Effective" date.

This file sets out how that text is put on the page, so later edits look the same.

## Layout

- `LegalPage` with `updated` and `effective` (both the lawyer's dates) and `capsHeadings`, which
  sets section headings in capitals as the lawyer's document does.
- Each numbered section is a `<section className="space-y-3">` with an `<h2>` like
  `1. Acceptance &amp; electronic contract formation` (written in sentence case in the code; the
  capitals come from CSS).
- Numbered clauses use run-in titles, bold, with the number: **1.1 Binding Agreement.** then the text.
  - `Para` for a clause that is one paragraph.
  - `Clause` for a clause with bullet points or several paragraphs.
- The lawyer's numbered lists (Prohibited conduct, Indemnification) are `<ol>`; bullet lists are `<ul>`.
- Section 18 (contact details) is a two-column definition list.

## Wording on the page

- The company name and RC number come from `COMPANY_NAME` and `COMPANY_RC` in `src/lib/config.ts`,
  and the support address from `SUPPORT_EMAIL`, so they always match the footer and Privacy notice.
- "Privacy Notice" and "Community Rules" are links to `/privacy` and `/community-rules`.
- Defined terms ("Terms", "Platform", "Card Content", "Wallet") are bold where they are defined.
- Inside bullet lists, the lawyer's bold lead-ins (Spark Refunds, Non-Response Guarantee, Partial
  Access Adjustments) stay bold.
- Statute names, amounts and other phrases the PDF puts in bold are plain text on the page, so the
  bold is kept for clause titles and defined terms and the page stays easy to scan.
- Figures are written as the lawyer wrote them: "fourteen (14) days", "₦50,000 (Fifty Thousand
  Nigerian Naira)", the naira sign, and statute names with their year and "(as amended)".
- Quotation marks use curly quotes (`&ldquo;` `&rdquo;`), apostrophes `&apos;`.

## Privacy notice

`src/app/privacy/page.tsx` has not been reviewed by the lawyer yet. It keeps the plain-language
style (sentence-case headings, no clause numbers) until a reviewed version arrives; then follow
this file for it too.
