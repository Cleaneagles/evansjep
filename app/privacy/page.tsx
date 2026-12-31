import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Privacy",
  "Information about how this site handles correspondence and publication search.",
  "/privacy",
);

export default function Privacy() {
  return (
    <Editorial title="Privacy" intro="How this site handles information.">
      <div className="reading">
        <section className="reading-section">
          <h2>Publication search</h2>
          <p>Search and topic filtering run in your browser.</p>
        </section>
        <section className="reading-section">
          <h2>Device-local learning and reflections</h2>
          <p>
            My Library stores public resource bookmarks and manually entered progress in your browser; it
            does not synchronize to an account. You can export or clear those records there. Spiritual
            reflections remain in page memory unless you choose to download a local file.
          </p>
          <p>Starting-point roadmap checkmarks are also stored locally in your browser. You can reset each roadmap on its own page. Downloaded worksheets are generated on your device; no worksheet notes are collected by the site.</p>
          <p>Practice Studio draft text, example answers and calculator inputs remain in page memory and are not submitted or stored by the site. Downloaded briefs are generated on your device. Only self-reported project completion identifiers are stored in this browser, and each can be removed on its project page. Avoid entering confidential or personal information.</p>
          <h2>Website Launch Kit</h2>
          <p>Template draft text and selected images remain in page memory while you customize a website. The website package and project JSON are generated on your device, not uploaded or synchronized. Downloaded files may contain your supplied content and image metadata. Only publish files and contact details you intend to make public.</p>
          <h2>Business Launch Kit</h2>
          <p>Business plans, financial assumptions and launch checkmarks remain in page memory while you edit. Project JSON and planning packages are generated on your device, not uploaded, synchronized or put into a URL. Downloads can include commercially sensitive notes. Keep them private unless you choose to disclose them; do not enter bank details, credentials or confidential third-party records.</p>
          <h2>Digital Commerce Launch Kit</h2>
          <p>Store details, catalogues, prices, private unit costs and selected local images remain in page memory. Project JSON, inventory CSV, and storefront packages are created on your device. Do not publish private costs or project records; publish only the reviewed storefront HTML. Images may contain original metadata, so use imagery suitable for public display. The storefront does not collect customer data, submit orders or process payments; an order-request file is generated locally and sent only if a customer chooses to send it separately.</p>
          <h2>Brand Identity Launch Kit</h2>
          <p>Brand names, initials, positioning notes, colours and artwork selections remain in page memory. SVGs, PNGs, guidelines, project JSON and other downloads are generated on the device, not uploaded or put into a URL. Artwork may include the supplied public identity text; guidelines and projects contain private positioning notes. Publish only reviewed assets and information you intend to share.</p>
          <h2>Digital Marketing &amp; Content Launch Kit</h2>
          <p>Campaign plans, content drafts, tracking links, schedules and manual performance figures stay in page memory. The kit generates project JSON, spreadsheets, calendar and other files on your device; it does not connect to publishing or advertising accounts, send messages, open tracking links or collect visitor analytics. Keep campaign files private unless reviewed for sharing, and do not enter personal audience records, credentials or secret URL parameters.</p>
          <h2>Professional launch package enquiries</h2>
          <p>Package selections, project briefs, budget indications and readiness responses remain in page memory. Project JSON and the enquiry dossier are created locally. Downloaded briefs may contain sensitive business information; only include non-confidential details. A reviewed enquiry can be copied or opened in your email application for you to send manually. The site does not transmit the draft, attach files, create orders or collect payment.</p>
          <h2>Professional service enquiry drafts</h2>
          <p>Service enquiry requirements remain in page memory while you edit and review them. Drafts and readiness checklists are generated on your device, not stored in a browser database, submitted automatically or placed in a URL. You may copy or download a reviewed draft and choose to send it through your email application. If the website form is available, you may instead explicitly submit it there. Do not include confidential records or credentials.</p>
          <h2>Illustrative project workspace</h2>
          <p>The review workspace uses fictional organizations, example quotations, preset messages and simulated roles. Its changes exist only in page memory. It does not authenticate clients, store project records, transmit messages, issue invoices or process payments.</p>
          <h2>Correspondence</h2>
          <p>Direct email links open your email application. The site does not automatically transmit the message; messages you choose to send are handled by the recipient's email service for correspondence. Include only the information necessary for your enquiry.</p>
          <p>
            When the contact form is available, it sends your email address and message to the site’s
            contact database for follow-up. Include only the information needed for your inquiry.
          </p>
          <p>
            <Link href="/contact">Contact availability</Link>
          </p>
        </section>
      </div>
    </Editorial>
  );
}
