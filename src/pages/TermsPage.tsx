import { LegalLayout, type LegalSection } from './LegalLayout';
import { CONTACT_EMAIL } from '../data/products';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const SECTIONS: LegalSection[] = [
  {
    id: 'general',
    heading: 'General Use',
    paragraphs: [
      'By accessing or placing an order through AARAM, you agree to these Terms & Conditions. Please review them carefully before completing a purchase.',
    ],
  },
  {
    id: 'pricing',
    heading: 'Products & Pricing',
    paragraphs: [
      'All listed prices are displayed in Indian Rupees (₹) and are inclusive of applicable taxes unless otherwise stated.',
      'We strive for accurate colour reproduction across screens, though subtle tonal variations may occur depending on individual monitor calibration and natural fabric dye batches.',
    ],
  },
  {
    id: 'orders',
    heading: 'Orders & Availability',
    paragraphs: [
      'Orders placed online or initiated via WhatsApp are subject to stock confirmation. If a requested size or colour becomes unavailable, our support desk will offer an exchange or prompt refund.',
    ],
  },
  {
    id: 'intellectual-property',
    heading: 'Brand & Content',
    paragraphs: [
      'All product photography, brand copy, and visual layouts on this storefront remain the property of AARAM and may not be reproduced commercially without permission.',
      `For inquiries regarding these terms, write to ${CONTACT_EMAIL}.`,
    ],
  },
];

export default function TermsPage() {
  useDocumentMeta({
    title: 'Terms & Conditions — AARAM',
    description: 'Terms and conditions for browsing and ordering apparel from AARAM.',
  });

  return (
    <LegalLayout
      microLabel="LEGAL / TERMS"
      titleLines={['TERMS &', 'CONDITIONS']}
      updatedDate="November 2026"
      intro="These terms govern your access to the AARAM website and purchases of our T-shirts and headwear."
      sections={SECTIONS}
    />
  );
}
