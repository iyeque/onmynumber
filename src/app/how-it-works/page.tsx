import { ContentShell, ContentSection } from '@/components/content/ContentShell';

export default function HowItWorksPage() {
  return (
    <ContentShell
      title="How it works"
      intro="OnMyNumber is a building-first rental search. You type the number on the building; you see only the available rentals in that building."
    >
      <ContentSection heading="1. Find the building">
        <p>
          Search with the building number, Makani number, phone number, or your current location. The building page shows only units that are currently available.
        </p>
      </ContentSection>

      <ContentSection heading="2. Check what is available">
        <p>
          Each listing is managed by the building&apos;s verified Property Manager or owner. You see the rent, type, size, furnishing, cheques, and available-from date without a broker fee.
        </p>
      </ContentSection>

      <ContentSection heading="3. Ask or message">
        <p>
          Use the guided inquiry if you want to share your move-in, budget, and preferences. Or use the WhatsApp button to open a direct chat with the building manager.
        </p>
      </ContentSection>

      <ContentSection heading="4. Connect">
        <p>
          The building manager reviews your enquiry and replies with details or a viewing. OnMyNumber does not take payment, book viewings, or act as a broker.
        </p>
      </ContentSection>

      <ContentSection heading="If your building is not listed">
        <p>
          One building equals one number equals one verified page. If you don&apos;t find your building, it probably hasn&apos;t been added yet. You can claim it from the building claim form.
        </p>
      </ContentSection>
    </ContentShell>
  );
}