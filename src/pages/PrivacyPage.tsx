import { LegalLayout, type LegalSection } from './LegalLayout';
import { CONTACT_EMAIL } from '../data/products';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const SECTIONS: LegalSection[] = [
  {
    id: 'collection',
    heading: 'Information We Collect',
    paragraphs: [
      'When you contact us or request an order, we collect only the details necessary to fulfill your request, such as your name, email address, phone number, and delivery location.',
      'Your shopping bag state is stored locally in your browser via localStorage so selected items persist across page refreshes without creating a user profile.',
    ],
  },
  {
    id: 'usage',
    heading: 'How We Use Information',
    paragraphs: [
      'We use your contact details strictly to confirm orders, provide dispatch updates, coordinate returns or exchanges, and answer customer support questions.',
      'AARAM does not sell, rent, or trade your personal contact information to third-party marketing brokers.',
    ],
  },
  {
    id: 'security',
    heading: 'Data Protection & Storage',
    paragraphs: [
      'We limit access to order inquiries exclusively to personnel handling fulfillment and customer support.',
    ],
  },
  {
    id: 'contact',
    heading: 'Privacy Requests',
    paragraphs: [
      `To update or request deletion of inquiry records shared with us, please email ${CONTACT_EMAIL}.`,
    ],
  },
];

export default function PrivacyPage() {
  useDocumentMeta({
    title: 'Privacy Policy — AARAM',
    description: 'How AARAM handles customer inquiries, local bag storage, and personal information.',
  });

  return (
    <LegalLayout
      microLabel="LEGAL / PRIVACY"
      titleLines={['PRIVACY', 'POLICY']}
      updatedDate="November 2026"
      intro="AARAM respects your privacy and keeps data collection minimal, transparent, and limited to order support."
      sections={SECTIONS}
    />
  );
}
