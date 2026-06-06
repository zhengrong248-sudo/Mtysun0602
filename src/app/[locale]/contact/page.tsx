import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact MTYSUN | Request Auto Parts Quote",
  "Contact MTYSUN for product quotation, catalog download, sample request and distributor cooperation.",
  "/en/contact"
);

export default function ContactPage() {
  return (
    <main>
      <section className="page-title">
        <div className="section-inner">
          <h1>Contact MTYSUN</h1>
          <p>Turn traffic into RFQ, catalog download, sample request and cooperation leads.</p>
        </div>
      </section>
      <section className="section">
        <div className="section-inner contact-grid">
          <div className="card">
            <h2>Sales office</h2>
            <p>
              <MapPin size={16} /> China export office
            </p>
            <p>
              <Mail size={16} /> sales@mtysun.com
            </p>
            <p>
              <Phone size={16} /> +86 000 0000 0000
            </p>
            <p>
              <MessageSquare size={16} /> WhatsApp / WeChat supported
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
