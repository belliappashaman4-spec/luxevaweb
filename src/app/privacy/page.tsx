import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PrivacyDeletionForm } from "@/components/PrivacyDeletionForm";

export const metadata: Metadata = {
  title: "Privacy Notice & Data Rights | LuxevaCare",
  description:
    "How LuxevaCare collects, safeguards, and processes consultation enquiries, AI consultant conversations, and client portal records.",
};

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  return (
    <div className="bg-ivory pb-28 pt-32 md:pt-40">
      <div className="mx-auto max-w-[900px] px-6 md:px-12">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy & Data Rights" }]} />
        <p className="eyebrow">Privacy & Security</p>
        <h1 className="font-editorial mt-3 text-4xl font-light md:text-5xl">
          Privacy Notice & Personal Data Control
        </h1>

        <div className="mt-10 space-y-6 text-sm leading-[1.85] text-muted">
          <p>
            {settings.brand_name} respects your privacy. Personal details submitted through our
            consultation forms, AI Interior Design Concierge, or private Client Portal—such as your
            name, phone number, email address, project location, and design requirements—are stored
            securely in our protected backend database strictly to respond to your enquiry and
            deliver interior design services.
          </p>
          <p>
            <strong className="text-charcoal">AI Consultation Sessions:</strong> Conversations with
            the LuxevaCare Virtual Interior Consultant are linked to an encrypted, HttpOnly session
            cookie so your consultation persists across pages without exposing private data to other
            visitors. Authorized studio personnel may review conversation transcripts solely to
            assist with your project.
          </p>
          <p>
            <strong className="text-charcoal">Access & Deletion Rights:</strong> We never sell your
            personal information. You may request access to, correction of, or complete deletion of
            your personal enquiry and chat records at any time using the form below or by emailing{" "}
            <a href={`mailto:${settings.email}`} className="text-charcoal underline">
              {settings.email}
            </a>
            .
          </p>
        </div>

        <PrivacyDeletionForm />
      </div>
    </div>
  );
}
