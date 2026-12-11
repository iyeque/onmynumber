import Link from 'next/link';
import { ContentShell, ContentSection } from '@/components/content/ContentShell';
import { Button } from '@/components/ui/Button';

export default function PricingPage() {
  return (
    <ContentShell
      title="Pricing for Property Managers"
      intro="A simple building-centric model: one building, one verified page, and a limited number of free listings per building."
    >
      <ContentSection heading="The model">
        <p>
          Each verified building gets one page. Property managers can add listings and update availability. The MVP includes a limited number of free listings per building; beyond that, the plan is an annual fee per building.
        </p>
      </ContentSection>

      <ContentSection heading="What is included">
        <ul className="list-disc pl-5 space-y-2">
          <li>A verified building page with available units only</li>
          <li>Unit details, photos, rent, size, furnishing, cheques, and availability</li>
          <li>QR code and shareable building link</li>
          <li>Tenant inquiry leads and availability updates</li>
          <li>Simple admin for buildings, units, and status toggles</li>
        </ul>
      </ContentSection>

      <ContentSection heading="What is not included">
        <p>
          No payment processing, booking, mortgage calculator, AI chat, broker accounts, comments, or reviews for the MVP. OnMyNumber does not act as a broker.
        </p>
      </ContentSection>

      <ContentSection heading="Next step">
        <p>
          If your building is not listed, claim it first. Exact free-list limits and annual pricing are to be confirmed before launch.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/claim">
            <Button variant="primary">Claim Your Building</Button>
          </Link>
          <Link href="/admin">
            <Button variant="outline">Admin Login</Button>
          </Link>
        </div>
      </ContentSection>
    </ContentShell>
  );
}