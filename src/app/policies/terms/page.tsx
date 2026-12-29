import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions governing purchases and use of the NOVERTH website.",
};

export default function TermsPolicyPage() {
  return (
    <div className="bg-white text-[#111111] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-2 border-b border-[#E7E4DF] pb-6">
          <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
            LEGAL
          </span>
          <h1 className="font-display text-4xl font-bold uppercase">TERMS &amp; CONDITIONS</h1>
        </div>

        <div className="space-y-6 text-sm text-[#57534E] leading-relaxed">
          <p>
            By accessing and placing orders on the NOVERTH website, you agree to provide accurate
            delivery and contact details and comply with these terms.
          </p>
          <p>
            All prices are displayed in Sri Lankan Rupees (LKR). Orders are subject to stock
            availability and payment verification. Unreleased chapters and designs marked &ldquo;Coming
            Soon&rdquo; are not available for purchase until officially activated.
          </p>
          <p>
            All NOVERTH trademarks, logos, chapter names, symbols, and original artwork remain the
            intellectual property of NOVERTH.
          </p>
        </div>
      </div>
    </div>
  );
}
