import { ContentShell, ContentSection } from '@/components/content/ContentShell';

export default function PrivacyPage() {
  return (
    <ContentShell
      title="Privacy"
      intro="How OnMyNumber handles the information you share when you enquire about a building."
    >
      <ContentSection heading="What we collect">
        <p>
          When you submit an inquiry, we collect your name, phone/WhatsApp number, move-in timing, budget, cheques, furnishing preference, occupants, viewing preference, and any optional message. We also store the building and unit you asked about.
        </p>
      </ContentSection>

      <ContentSection heading="Why we use it">
        <p>
          To process your enquiry and share your details with the building&apos;s Property Manager or owner so they can reply, arrange a viewing, or confirm availability.
        </p>
      </ContentSection>

      <ContentSection heading="Storage and sharing">
        <p>
          Data is stored in the platform&apos;s database (Supabase/Postgres for the MVP). We share enquiry details with the relevant building manager only to respond to your request. We do not sell tenant data and do not use brokers or duplicate listings.
        </p>
      </ContentSection>

      <ContentSection heading="Cookies and tracking">
        <p>
          The MVP does not include advertising or analytics tracking. Standard web server logs may be kept by the hosting provider.
        </p>
      </ContentSection>

      <ContentSection heading="Your choices">
        <p>
          You can ask what data we hold, request correction, or ask for deletion by contacting us. Because this is an MVP, the exact retention and deletion process is still being finalized; please do not submit highly sensitive information.
        </p>
      </ContentSection>

      <ContentSection heading="Demo and legal note">
        <p>
          Seed data is demo-only. This page is a placeholder for the MVP and should be reviewed by legal/privacy counsel before public launch.
        </p>
      </ContentSection>
    </ContentShell>
  );
}