import { createFileRoute, Link } from "@tanstack/react-router";

const TITLE = "Privacy Policy — TileCalc";
const DESCRIPTION = "TileCalc privacy policy: what data we collect, how cookies and analytics are used, and how affiliate links and advertising work on our floor tile calculator.";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-line print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-[6px] bg-primary font-mono text-[11px] font-700 text-primary-foreground">
              ▦
            </span>
            <span className="font-display text-[15px] font-700 tracking-tight text-foreground">
              TileCalc
            </span>
          </Link>
          <nav className="flex items-center gap-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            <Link to="/" className="hover:text-foreground">
              Calculator
            </Link>
            <Link to="/recommended-products" className="hover:text-foreground">
              Recommended
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-primary uppercase">
          Last updated: 1 September 2026
        </p>
        <h1 className="font-display text-[32px] leading-[1.05] font-700 tracking-tight text-foreground sm:text-[44px]">
          Privacy Policy
        </h1>

        <div className="mt-8 space-y-8 font-mono text-[12px] leading-relaxed text-muted-foreground">
          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              1. Information we collect
            </h2>
            <p className="mt-2">
              TileCalc is a client-side calculator. Your room dimensions, tile sizes and project
              settings are processed entirely in your browser and are not stored on our servers.
              We do not ask for, or collect, personal information such as your name, address or
              payment details.
            </p>
            <p className="mt-2">
              We may collect limited technical information automatically, including your IP address,
              browser type, device type, approximate location, pages visited and referral source.
              This helps us understand how visitors use the site and improve the calculator.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              2. Cookies and similar technologies
            </h2>
            <p className="mt-2">
              We use cookies and similar technologies to keep the site running securely, remember
              your preferences (such as currency or units), and measure traffic. You can disable
              cookies in your browser settings, although some features may not work as expected.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              3. Analytics
            </h2>
            <p className="mt-2">
              We use analytics services to see how visitors interact with the calculator. These
              services may set their own cookies and collect data on our behalf. The information is
              aggregated and used to improve performance, content and user experience.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              4. Advertising
            </h2>
            <p className="mt-2">
              TileCalc displays advertising placements to support the free calculator. Ad partners
              may use cookies or device identifiers to show relevant ads and measure campaign
              effectiveness. You can manage ad personalisation through your browser or platform
              settings.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              5. Affiliate links
            </h2>
            <p className="mt-2">
              Our Recommended Products page contains affiliate links. If you click an affiliate
              link and make a purchase, we may receive a small commission at no extra cost to you.
              Affiliate partners may track clicks and sales using cookies. We only recommend
              products we believe are useful for tiling projects.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              6. Third-party services and links
            </h2>
            <p className="mt-2">
              This site may link to third-party retailers, manufacturers or content resources. We
              are not responsible for the privacy practices of those websites and encourage you to
              read their privacy policies before submitting any personal information.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              7. Data security
            </h2>
            <p className="mt-2">
              We take reasonable measures to protect the information collected through the site.
              Because no sensitive personal data is stored by the calculator itself, the main risks
              are limited to standard web traffic and analytics data.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              8. Children's privacy
            </h2>
            <p className="mt-2">
              TileCalc is not directed at children under 13 and we do not knowingly collect personal
              information from children. If you believe a child has provided us with personal data,
              please contact us and we will remove it.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              9. Changes to this policy
            </h2>
            <p className="mt-2">
              We may update this privacy policy from time to time. The latest version will always be
              available on this page with the updated effective date.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              10. Contact
            </h2>
            <p className="mt-2">
              If you have any questions about this privacy policy or how your data is handled,
              please contact us through the details provided on the site.
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-line bg-panel/40 print:hidden">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-[14px] font-700 tracking-tight text-foreground">
              TileCalc — Floor Tile Calculator
            </p>
            <nav className="flex gap-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              <Link to="/" className="hover:text-foreground">
                Calculator
              </Link>
              <Link to="/recommended-products" className="hover:text-foreground">
                Recommended
              </Link>
              <Link to="/privacy-policy" className="text-foreground">
                Privacy
              </Link>
            </nav>
          </div>
          <p className="mt-4 font-mono text-[10px] leading-relaxed text-muted-foreground">
            All results are estimates for planning purposes only. Confirm quantities with your
            supplier or installer before ordering.
          </p>
        </div>
      </footer>
    </div>
  );
}
