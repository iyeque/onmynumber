import { ContentShell, ContentSection } from '@/components/content/ContentShell';

export default function FaqPage() {
  return (
    <ContentShell
      title="FAQ"
      intro="Common questions from tenants and property managers about OnMyNumber."
    >
      <ContentSection heading="Is OnMyNumber free for tenants?">
        <p>
          Yes. Searching, viewing buildings, and sending enquiries are free for tenants. OnMyNumber does not charge a broker fee or take rent.
        </p>
      </ContentSection>

      <ContentSection heading="Do I need an account?">
        <p>
          No. Tenants can search and view without logging in. Login is only for property managers/admin.
        </p>
      </ContentSection>

      <ContentSection heading="How do I know a building is verified?">
        <p>
          Verified buildings show a verified badge and are managed by the listed Property Manager or owner. Verification is manual for the MVP.
        </p>
      </ContentSection>

      <ContentSection heading="What if my building is not listed?">
        <p>
          It probably hasn&apos;t been added yet. One building equals one verified page, so an unlisted building doesn&apos;t exist on OnMyNumber. You can claim it from the claim form.
        </p>
      </ContentSection>

      <ContentSection heading="How do I contact the building manager?">
        <p>
          Use the guided inquiry form to send your details, or use the WhatsApp button to open a direct chat with the building&apos;s number.
        </p>
      </ContentSection>

      <ContentSection heading="Is my information shared?">
        <p>
          Your name and contact details are shared with the building manager so they can reply. See the Privacy page for details.
        </p>
      </ContentSection>

      <ContentSection heading="Do you charge rent or take a fee?">
        <p>
          No. Rent is agreed between the tenant and the Property Manager/owner. OnMyNumber does not process payment or act as a broker.
        </p>
      </ContentSection>

      <ContentSection heading="What if nothing is available?">
        <p>
          Join the waitlist for the building. We&apos;ll keep the enquiry and the building manager can follow up when a unit opens.
        </p>
      </ContentSection>

      <ContentSection heading="Is this a licensed real estate portal?">
        <p>
          This MVP is positioned as a building-focused classifieds/listing product. DLD/RERA and broker/agency requirements are still being reviewed; do not treat it as a licensed portal or brokerage.
        </p>
      </ContentSection>
    </ContentShell>
  );
}