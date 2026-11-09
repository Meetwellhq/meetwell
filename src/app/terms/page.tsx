import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LegalPage } from "@/components/marketing/legal-page";
import { COMPANY_NAME, COMPANY_RC, SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Terms of use" };

// The lawyer-reviewed Terms of Use (Meet Well Limited, effective 28 October 2026),
// word for word. How this document is written (numbering, run-in clause titles,
// statute names, figures) is set out in docs/LEGAL_STYLE.md: follow it for any change.

const mail = (
  <a className="text-accent underline" href={`mailto:${SUPPORT_EMAIL}`}>
    {SUPPORT_EMAIL}
  </a>
);

const privacy = (
  <Link href="/privacy" className="text-accent underline">
    Privacy Notice
  </Link>
);

/** A numbered clause whose body is lists or several paragraphs. */
function Clause({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p>
        <strong className="font-semibold text-ink">
          {n} {title}
        </strong>
      </p>
      {children}
    </div>
  );
}

/** A clause whose text is one paragraph that may hold links. */
function Para({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <p>
      <strong className="font-semibold text-ink">
        {n} {title}
      </strong>{" "}
      {children}
    </p>
  );
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="October 28, 2026" effective="October 28, 2026" capsHeadings>
      <section className="space-y-3">
        <p>
          These Terms of Use (&ldquo;<strong className="text-ink">Terms</strong>&rdquo;) constitute a legally binding
          contract between you (whether as an individual or an authorized representative of a legal entity) and{" "}
          {COMPANY_NAME} ({COMPANY_RC}), a private limited company incorporated under the Companies and Allied Matters
          Act 2020 (CAMA 2020), operating from Lagos State, Nigeria (&ldquo;Company&rdquo;, &ldquo;Meetwell&rdquo;,
          &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;).
        </p>
        <p>
          These Terms govern your access to and use of our platform, website located at meetwell.me, mobile features,
          digital contact cards, messaging services, and mentorship marketplace (collectively, the &ldquo;
          <strong className="text-ink">Platform</strong>&rdquo;).
        </p>
      </section>

      <section className="space-y-3">
        <h2>1. Acceptance &amp; electronic contract formation</h2>
        <Para n="1.1" title="Binding Agreement.">
          By creating an account, publishing a digital card, entering an access code, or accessing someone&apos;s card
          on meetwell.me, you acknowledge that you have read, understood, and agreed to be bound by these Terms and our{" "}
          {privacy}.
        </Para>
        <Para n="1.2" title="Validity of Electronic Assent.">
          In accordance with Sections 84 and 93 of the Evidence Act 2011 (as amended), your electronic acceptance
          whether manifested by clicking &ldquo;I Agree&rdquo;, checking an opt-in box, creating an account, or using
          the Platform constitutes valid, enforceable, and admissible electronic consent equivalent to a written
          physical signature.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>2. Eligibility &amp; beta access</h2>
        <Para n="2.1" title="Age Requirement.">
          You must be at least 18 years of age and possess full legal capacity to enter into a binding contract under
          Nigerian law to use Meetwell.
        </Para>
        <Para n="2.2" title="Beta Access Protocols.">
          Meetwell is currently operating in Private Beta. Account creation requires a valid access code. Access codes
          are strictly personal, non-transferable, and may not be sold, resold, sublicensed, or publicly published.
          Meetwell reserves the right to revoke or invalidate any access code at any time without prior notice or
          liability.
        </Para>
        <Para n="2.3" title="Business Entities.">
          If you accept these Terms on behalf of a company, partnership, sole proprietorship, or other legal entity,
          you represent and warrant that you possess full corporate or legal authority to bind that entity to these
          Terms.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>3. Account security &amp; responsibility</h2>
        <Para n="3.1" title="Account Accuracy.">
          You agree to provide true, accurate, current, and complete information during registration and to maintain
          an active, updated email address linked to your account.
        </Para>
        <Para n="3.2" title="Credential Security.">
          You are solely responsible for maintaining the confidentiality of your login credentials and password. You
          assume full legal and operational responsibility for all actions, transmissions, and purchases conducted
          under your account.
        </Para>
        <Para n="3.3" title="Unauthorized Access Notice.">
          You must notify us immediately at {mail} if you suspect or become aware of any unauthorized access, security
          breach, or compromise of your account details.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>4. Intellectual property &amp; card content licensing</h2>
        <Para n="4.1" title="Meetwell IP.">
          The Meetwell name, domain names, logos, branding, user interfaces, feature architecture, graphics, dynamic
          software, and trade secrets are the exclusive property of {COMPANY_NAME}. Except for the express limited
          license granted herein to access the service, nothing in these Terms transfers any intellectual property
          rights to you.
        </Para>
        <Para n="4.2" title="Ownership of User Content.">
          You retain complete ownership of all personal details, text, links, social media handles, profile
          photographs, and images uploaded or displayed on your Meetwell digital contact card (&ldquo;
          <strong className="text-ink">Card Content</strong>&rdquo;).
        </Para>
        <Clause n="4.3" title="License Grant to Meetwell.">
          <>
            <p>
              You grant {COMPANY_NAME} a non-exclusive, worldwide, royalty-free, fully paid-up, sublicensable license
              to host, store, process, display, reformat, and transmit your Card Content strictly to run, maintain,
              and render the Platform for you. This includes:
            </p>
            <ul>
              <li>Generating public card web pages;</li>
              <li>Formatting downloadable vCard (.vcf) contact files; and</li>
              <li>Generating dynamic, scannable QR code assets.</li>
            </ul>
            <p>
              This license automatically terminates when you unpublish your card or delete your account, subject to
              Section 4.4 below.
            </p>
          </>
        </Clause>
        <Clause n="4.4" title="Public Distribution & Third-Party Retention.">
          <ul>
            <li>
              Anything designated as Public on your card can be viewed, copied, and saved by anyone who accesses your
              unique link or scans your QR code.
            </li>
            <li>
              Once a third party downloads or saves your contact details onto their local hardware or address book,
              Meetwell cannot access, delete, or recall that information from their device.
            </li>
          </ul>
        </Clause>
        <Para n="4.5" title="Content Rules & Warranties.">
          You represent and warrant that you will only publish information relating to yourself or information for
          which you have explicit, documented consent to share. You shall not upload the phone number, email address,
          image, or private information of any third party without their explicit consent.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>5. Prohibited conduct</h2>
        <p>You expressly agree not to use Meetwell to:</p>
        <ol>
          <li>
            Impersonate any person, public figure, or legal entity, or misrepresent your employment, identity, or
            affiliations;
          </li>
          <li>
            Harvest, collect, or scrape user data, profile links, or contact information in bulk through automated
            bots, scrapers, or crawlers;
          </li>
          <li>Send unsolicited communications, promotional mass mailings, or spam;</li>
          <li>
            Harass, threaten, stalk, abuse, or defraud any person, or engage in any conduct prohibited under the
            Cybercrimes (Prohibition, Prevention, etc.) Act 2015 (as amended);
          </li>
          <li>
            Upload, share, or publish material that is unlawful, defamatory, obscene, hate-oriented, or that infringes
            on third-party legal, privacy, or trademark rights;
          </li>
          <li>
            Inject viruses, malware, trojan horses, or code intended to disrupt, overburden, or bypass system rate
            limits or platform security safeguards.
          </li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2>6. Messaging &amp; community communications</h2>
        <Para n="6.1" title="External Contact Suggestions.">
          When Meetwell offers a suggested first contact message, visitors trigger and send that message via their
          external applications (e.g., standard email clients, WhatsApp). Meetwell is not a party to, does not view,
          and assumes no liability for external communications between users.
        </Para>
        <Para n="6.2" title="In-App Messaging & Community Rules.">
          Where messaging features occur inside Meetwell, users must adhere strictly to our{" "}
          <Link href="/community-rules" className="text-accent underline">
            Community Rules
          </Link>
          . You are personally liable for all messages you transmit.
        </Para>
        <Para n="6.3" title="Content Disclaimers.">
          Statements, guidance, or opinions expressed by members are their own and do not represent the official
          stance or advice of Meetwell. You retain the right to block or report any user at any time.
        </Para>
        <Para n="6.4" title="Moderation & Termination of Access.">
          Meetwell reserves the right to monitor, pause, or disable in-app messaging access or close accounts that
          violate safety guidelines. When a conversation access period expires, past message threads remain readable
          in read-only mode, but no new messages may be sent.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>7. Data protection &amp; privacy compliance</h2>
        <Para n="7.1" title="Statutory Framework.">
          {COMPANY_NAME} collects, processes, and stores personal data in strict compliance with the Nigeria Data
          Protection Act 2023 (NDPA) and respects your constitutional right to privacy under Section 37 of the
          Constitution of the Federal Republic of Nigeria 1999 (as amended).
        </Para>
        <Para n="7.2" title="Data Controller & Processor Roles.">
          Meetwell acts as a Data Controller with respect to account credentials and registration data, and as a Data
          Processor where handling user-directed communications or platform metrics.
        </Para>
        <Para n="7.3" title="Rights of Data Subjects.">
          Pursuant to the NDPA 2023, you retain statutory rights to request access to, correction of, restriction of
          processing, or total erasure (&ldquo;right to be forgotten&rdquo;) of your personal data held by us. Detailed
          specifics on data collection and cookies are set out in our {privacy}.
        </Para>
        <Para n="7.4" title="Regulatory Recourse.">
          If you reasonably believe that your data protection rights have been infringed, you maintain the right to
          lodge a formal complaint with the Nigeria Data Protection Commission (NDPC).
        </Para>
      </section>

      <section className="space-y-3">
        <h2>8. Pricing, payments &amp; refunds</h2>
        <Para n="8.1" title="Pricing & Currency.">
          The base Platform is free to use. Premium add-ons (including Spark credits and mentorship access) are priced
          clearly in Nigerian Naira (₦) prior to checkout, inclusive of applicable taxes.
        </Para>
        <Para n="8.2" title="Payment Processing.">
          All payment processing services are executed securely through Paystack (a PCI-DSS compliant third-party
          processor). Meetwell does not view, collect, or store full credit/debit card numbers or bank account
          authentication credentials.
        </Para>
        <Clause n="8.3" title="Spark Credits.">
          <ul>
            <li>Spark credits grant additional introductions beyond your free monthly allocation.</li>
            <li>Credits do not expire, carry no cash value, and cannot be transferred between accounts.</li>
            <li>
              Credits purchase an introduction attempt generated by the Spark algorithm, not a guaranteed reply or
              relationship outcome.
            </li>
            <li>
              <strong className="text-ink">Spark Refunds:</strong> Unused Spark credits purchased within fourteen (14)
              days prior are eligible for a full refund by emailing {mail}. Used credits are non-refundable, except
              where an introduction failed entirely due to a verified technical system error on our Platform.
            </li>
          </ul>
        </Clause>
        <Clause n="8.4" title="Mentorship Access Purchases.">
          <ul>
            <li>Mentees can pay a mentor&apos;s listed access rate for a non-renewing 30-day messaging period.</li>
            <li>
              <strong className="text-ink">Non-Response Guarantee:</strong> If a mentor fails to send an initial reply
              within seven (7) calendar days of payment, Meetwell will issue a full 100% refund to the mentee.
            </li>
            <li>
              <strong className="text-ink">Partial Access Adjustments:</strong> If a mentor blocks a mentee or if
              Meetwell pauses a mentor&apos;s profile mid-period, Meetwell will calculate and process a pro-rata refund
              for the lost service days.
            </li>
            <li>
              Mentees purchase access to a messaging channel, not any guaranteed career outcome, job placement, or
              advice guarantee.
            </li>
          </ul>
        </Clause>
        <Para n="8.5" title="Consumer Protections.">
          Nothing in this payment section limits, excludes, or restricts non-excludable consumer rights guaranteed
          under the Federal Competition and Consumer Protection Act 2018 (FCCPA).
        </Para>
      </section>

      <section className="space-y-3">
        <h2>9. Mentorship marketplace &amp; financial rules</h2>
        <Para n="9.1" title="Mentor Approval.">
          Members possessing four (4) or more years of verified professional experience may apply to become mentors.
          Meetwell maintains absolute discretion to approve, decline, pause, or suspend any mentor profile at any time.
        </Para>
        <Para n="9.2" title="Pricing & Platform Fee Split.">
          Mentors establish their own 30-day access rate between ₦2,000 and ₦20,000. Meetwell retains a 20% platform
          service fee (which covers third-party payment processing charges incurred via Paystack). The remaining 80%
          constitutes the mentor&apos;s gross earnings.
        </Para>
        <Clause n="9.3" title="Limited Commercial Agency & Wallet Balance.">
          <ul>
            <li>
              Meetwell acts strictly as a limited commercial collection agent on behalf of the mentor for the sole
              purpose of accepting access payments from mentees.
            </li>
            <li>Payer settlement to Meetwell satisfies the mentee&apos;s payment obligation to the mentor.</li>
            <li>
              Earnings are recorded in the mentor&apos;s ledger balance (&ldquo;
              <strong className="text-ink">Wallet</strong>&rdquo;). The Wallet represents a record of outstanding debt
              owed by Meetwell to the mentor. The Wallet is not a bank account, deposit product, or stored-value
              instrument, does not accrue interest, and cannot be transferred or used for peer-to-peer purchasing.
            </li>
          </ul>
        </Clause>
        <Clause n="9.4" title="Withdrawal Protocols.">
          <ul>
            <li>Earnings become available for payout seven (7) calendar days following receipt of payment.</li>
            <li>Mentors may request withdrawals for available balances of ₦5,000 or greater.</li>
            <li>
              Payouts are remitted exclusively to a verified Nigerian bank account matching the mentor&apos;s legal
              registered name, verified via Paystack. Meetwell aims to process payouts within two (2) working days and
              covers standard transfer transaction costs.
            </li>
          </ul>
        </Clause>
        <Para n="9.5" title="Chargebacks & Set-Off.">
          If a mentee&apos;s payment is refunded, reversed, or charged back by a banking institution, the mentor&apos;s
          80% share will be debited from their Wallet balance. If the balance falls below zero, Meetwell reserves the
          right to set off the negative balance against future earnings.
        </Para>
        <Para n="9.6" title="Independent Contractor Status & Taxation.">
          Mentors operate as independent professionals and are not employees, partners, joint venturers, or legal
          agents of Meetwell. Mentors are solely responsible for calculating, declaring, and remitting all personal
          income taxes under the Personal Income Tax Act (PITA) and other state or federal tax obligations applicable
          to their earnings.
        </Para>
        <Para n="9.7" title="Professional Disclaimer.">
          Advice provided by mentors represents individual personal experience and does not constitute legal,
          financial, medical, accounting, or regulated professional advice. Meetwell does not verify, warrant, or
          guarantee any advice provided by mentors.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>10. Suspension &amp; account termination</h2>
        <Para n="10.1" title="Voluntary Termination.">
          You may unpublish your digital card or permanently delete your account at any time via Account Settings.
        </Para>
        <Para n="10.2" title="Statutory Default & Suspension.">
          If you violate these Terms, Meetwell may unpublish your card, restrict your features, or suspend your
          account. Unless prohibited by law or required by an urgent security threat to others, Meetwell will provide
          notice of the breach and an opportunity to respond before permanent account closure.
        </Para>
        <Para n="10.3" title="Appeals.">
          If you believe your account was suspended or closed in error, you may submit a request for review to {mail}.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>11. Disclaimer of warranties (&ldquo;as is&rdquo;)</h2>
        <Para n="11.1" title="Beta Notice.">
          The Platform is provided during its Beta phase on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis
          without warranties or conditions of any kind, whether express, implied, statutory, or otherwise.
        </Para>
        <Para n="11.2" title="General Disclaimers.">
          To the maximum extent permitted under applicable law, Meetwell disclaims all implied warranties of
          merchantability, fitness for a particular purpose, non-infringement, and uninterrupted or error-free system
          availability.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>12. Limitations of liability</h2>
        <Para n="12.1" title="Exclusions of Indirect Damages.">
          To the fullest extent permitted by Nigerian law, {COMPANY_NAME}, its directors, employees, or agents shall
          not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of
          profits, data, goodwill, or business opportunities, arising from your access to or inability to access the
          Platform.
        </Para>
        <Clause n="12.2" title="Liability Cap.">
          <>
            <p>
              Meetwell&apos;s total aggregate liability to you for all claims arising out of or relating to these Terms
              or the Platform shall not exceed the greater of:
            </p>
            <ul>
              <li>
                The total amount paid by you to Meetwell in the twelve (12) months immediately preceding the event
                giving rise to liability; or
              </li>
              <li>₦50,000 (Fifty Thousand Nigerian Naira).</li>
            </ul>
          </>
        </Clause>
        <Para n="12.3" title="Non-Excludable Exceptions.">
          Nothing in these Terms shall exclude or limit liability for death or personal injury caused by negligence,
          fraud or fraudulent misrepresentation, or any other liability that cannot be excluded or limited under the
          law of the Federal Republic of Nigeria.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>13. Indemnification</h2>
        <p>
          You agree to defend, indemnify, and hold harmless {COMPANY_NAME}, its directors, officers, employees, and
          agents from and against any third-party claims, damages, losses, costs, or expenses (including reasonable
          legal fees) arising out of or related to:
        </p>
        <ol>
          <li>Your Card Content or communications sent via the Platform;</li>
          <li>Your breach of these Terms or applicable laws; or</li>
          <li>Your infringement of any third-party legal, privacy, or intellectual property rights.</li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2>14. Complaints, dispute resolution &amp; arbitration</h2>
        <Para n="14.1" title="Informal Resolution.">
          For any dispute or complaint, you agree to contact us first at {mail}. Meetwell commits to acknowledging
          complaints within seven (7) days and resolving them amicably within thirty (30) calendar days.
        </Para>
        <Para n="14.2" title="Statutory Alternative Dispute Resolution (ADR).">
          If an issue cannot be resolved informally, either party may submit the dispute to mediation at the Lagos
          Multi-Door Courthouse (LMDC) or initiate arbitration pursuant to the Arbitration and Mediation Act 2023.
        </Para>
        <Para n="14.3" title="Judicial Jurisdiction.">
          Where ADR does not resolve the matter, legal proceedings shall fall under the jurisdiction of the state or
          federal courts sitting in Lagos State, Nigeria. This clause does not restrict consumer rights to report
          issues to the Federal Competition and Consumer Protection Commission (FCCPC) or the Nigeria Data Protection
          Commission (NDPC).
        </Para>
      </section>

      <section className="space-y-3">
        <h2>15. Governing law</h2>
        <p>
          These Terms are governed by, construed, and enforced in accordance with the substantive laws of the Federal
          Republic of Nigeria, including the Constitution of the Federal Republic of Nigeria 1999 (as amended), without
          regard to conflict of law principles.
        </p>
      </section>

      <section className="space-y-3">
        <h2>16. Amendments &amp; modifications</h2>
        <p>
          Meetwell reserves the right to update or amend these Terms as the Platform evolves. For material or
          substantial changes, we will provide at least fourteen (14) days&apos; advance notice via email or platform
          notification prior to the new terms taking effect. Continued use of the Platform after the effective date of
          modified terms constitutes your acceptance thereof. If you object to updated terms, you may delete your
          account prior to their effective date.
        </p>
      </section>

      <section className="space-y-3">
        <h2>17. Miscellaneous provisions</h2>
        <Para n="17.1" title="Entire Agreement.">
          These Terms and our {privacy} constitute the complete and exclusive legal agreement between you and{" "}
          {COMPANY_NAME} regarding the Platform.
        </Para>
        <Para n="17.2" title="Severability.">
          If any provision of these Terms is found by a court of competent jurisdiction to be invalid or unenforceable,
          that provision shall be modified to the minimum extent necessary, and the remaining provisions shall continue
          in full force and effect.
        </Para>
        <Para n="17.3" title="No Waiver.">
          The failure or delay of Meetwell to exercise or enforce any right or provision under these Terms shall not
          operate as a waiver of that right or provision.
        </Para>
        <Para n="17.4" title="Force Majeure.">
          Meetwell shall not be held liable for any failure or delay in performance caused by circumstances beyond its
          reasonable control, including acts of God, network or power outages, telecom failures, or governmental
          restrictions.
        </Para>
        <Para n="17.5" title="Assignment.">
          You may not assign or transfer your account or rights under these Terms without our prior written approval.
          Meetwell may assign its rights and obligations under these Terms in connection with a corporate merger,
          acquisition, or sale of assets, with notice to users.
        </Para>
      </section>

      <section className="space-y-3">
        <h2>18. Contact &amp; regulatory information</h2>
        <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[max-content_1fr]">
          <dt className="font-semibold text-ink">Operating Company</dt>
          <dd>
            {COMPANY_NAME} ({COMPANY_RC})
          </dd>
          <dt className="font-semibold text-ink">Registered Jurisdiction</dt>
          <dd>Lagos, Nigeria</dd>
          <dt className="font-semibold text-ink">Official Support Email</dt>
          <dd>{mail}</dd>
          <dt className="font-semibold text-ink">Official Website</dt>
          <dd>
            <a className="text-accent underline" href="https://meetwell.me">
              meetwell.me
            </a>
          </dd>
        </dl>
      </section>
    </LegalPage>
  );
}
