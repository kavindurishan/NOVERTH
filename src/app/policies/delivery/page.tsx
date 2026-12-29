import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Delivery Information",
  description: "Islandwide delivery and dispatch information for NOVERTH orders across Sri Lanka.",
};

export default function DeliveryPolicyPage() {
  return (
    <div className="bg-white text-[#111111] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-2 border-b border-[#E7E4DF] pb-6">
          <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
            CUSTOMER SUPPORT
          </span>
          <h1 className="font-display text-4xl font-bold uppercase">DELIVERY INFORMATION</h1>
        </div>

        <div className="space-y-6 text-sm text-[#57534E] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold uppercase text-[#111111]">
              ISLANDWIDE SRI LANKA DELIVERY
            </h2>
            <p>
              NOVERTH delivers across all 25 districts of Sri Lanka via trusted domestic courier
              partners. Delivery charges are calculated at checkout based on current store settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold uppercase text-[#111111]">
              ORDER VERIFICATION &amp; DISPATCH
            </h2>
            <p>
              Bank Transfer orders are confirmed once the uploaded payment receipt is verified by
              our team. Once packed and dispatched, your courier name, waybill number, and tracking
              link are updated on the{" "}
              <Link href="/track-order" className="text-[#C8102E] underline">
                Track Order
              </Link>{" "}
              page.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold uppercase text-[#111111]">
              QUESTIONS ABOUT YOUR SHIPMENT
            </h2>
            <p>
              If you have any questions regarding delivery timelines or address updates, please
              reach out via our{" "}
              <Link href="/contact" className="text-[#C8102E] underline">
                Contact Page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
