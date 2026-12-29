import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description: "Returns and size exchange guidelines for NOVERTH clothing orders.",
};

export default function ReturnsPolicyPage() {
  return (
    <div className="bg-white text-[#111111] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-2 border-b border-[#E7E4DF] pb-6">
          <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
            CUSTOMER SUPPORT
          </span>
          <h1 className="font-display text-4xl font-bold uppercase">RETURNS &amp; EXCHANGES</h1>
        </div>

        <div className="space-y-6 text-sm text-[#57534E] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold uppercase text-[#111111]">
              ELIGIBILITY FOR EXCHANGE OR RETURN
            </h2>
            <p>
              Items must be unworn, unwashed, in original condition with all tags and packaging
              intact. Please inspect your garment upon delivery and contact us promptly if you
              receive a defective or incorrect item.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold uppercase text-[#111111]">
              HOW TO REQUEST AN EXCHANGE
            </h2>
            <p>
              Submit your Order ID and request details through our{" "}
              <Link href="/contact" className="text-[#C8102E] underline">
                Contact Page
              </Link>
              . Our support team will confirm stock availability for your requested size and guide
              you through the exchange process.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
