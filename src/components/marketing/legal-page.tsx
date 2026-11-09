import type { ReactNode } from "react";
import { isSupabaseConfigured } from "@/lib/config";
import { getCurrentUser } from "@/lib/supabase/server";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

async function isSignedIn() {
  if (!isSupabaseConfigured()) return false;
  try {
    return !!(await getCurrentUser());
  } catch {
    return false;
  }
}

/**
 * Terms, Privacy and Community rules: the site header and footer around a readable column.
 * `effective` adds the lawyer's "Effective" date beside "Last updated" (docs/LEGAL_STYLE.md).
 */
export async function LegalPage({
  title,
  updated,
  effective,
  intro,
  capsHeadings,
  children,
}: {
  title: string;
  updated?: string;
  effective?: string;
  intro?: ReactNode;
  /** Section headings in capitals, as the lawyer-drafted documents set them. */
  capsHeadings?: boolean;
  children: ReactNode;
}) {
  const signedIn = await isSignedIn();
  return (
    <div className="light-only flex min-h-full flex-col bg-surface">
      <SiteHeader signedIn={signedIn} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:py-20">
        <h1 className="font-display text-fluid-page leading-none tracking-tight text-ink">{title}</h1>
        {(updated || effective) && (
          <p className="mt-4 text-sm text-ink-3">
            {updated && <>Last updated {updated}</>}
            {updated && effective && " · "}
            {effective && <>Effective {effective}</>}
          </p>
        )}
        {intro && <p className="mt-4 text-ink-2">{intro}</p>}
        <div
          className={`mt-10 space-y-8 leading-relaxed text-ink-2 [&_h2]:mb-2 [&_h2]:font-semibold [&_h2]:text-ink [&_li]:ml-5 [&_ol]:space-y-1 [&_ol>li]:list-decimal [&_ol>li]:pl-1 [&_ul]:space-y-1 [&_ul>li]:list-disc ${
            capsHeadings ? "[&_h2]:text-base [&_h2]:uppercase [&_h2]:tracking-wide" : "[&_h2]:text-lg"
          }`}
        >
          {children}
        </div>
      </main>
      <SiteFooter wide />
    </div>
  );
}
