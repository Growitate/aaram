import { LegalLayout, type LegalSection } from './LegalLayout';
import { CONTACT_EMAIL, CONTACT_PHONE } from '../data/products';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const SECTIONS: LegalSection[] = [
  {
    id: 'eligibility',
    heading: 'Return & Exchange Window',
    paragraphs: [
      'AARAM offers a 7-day return or size exchange window starting from the date your order is delivered.',
      'To be eligible, items must remain unworn, unwashed, free from stains or scents, and returned with original tags and packaging intact.',
    ],
  },
  {
    id: 'process',
    heading: 'How to Request a Return',
    paragraphs: [
      `Send your order details and reason for return or size exchange via WhatsApp at +91 ${CONTACT_PHONE} or email us at ${CONTACT_EMAIL}.`,
      'Once approved, we arrange pickup or guide you on dispatch within 48 hours. Reverse pickup availability depends on courier serviceability in your pin code.',
    ],
  },
  {
    id: 'refunds',
    heading: 'Refund Timeline',
    paragraphs: [
      'After the returned garment or cap passes quality inspection at our studio, refunds are initiated within 3–5 business days back to your original payment method or UPI account.',
      'Shipping or COD handling charges, if applicable, are non-refundable unless the item arrived damaged or incorrect.',
    ],
  },
  {
    id: 'damaged',
    heading: 'Damaged or Incorrect Items',
    paragraphs: [
      'If you receive a defective, torn, or incorrect product, contact us within 48 hours of delivery with a clear photograph so we can prioritize a free replacement or full refund.',
    ],
  },
];

export default function RefundPolicyPage() {
  useDocumentMeta({
    title: 'Refund Policy — AARAM',
    description: 'Read the AARAM 7-day return, size exchange, and refund policy.',
  });

  return (
    <LegalLayout
      microLabel="LEGAL / POLICY"
      titleLines={['REFUND', 'POLICY']}
      updatedDate="November 2026"
      intro="We want every AARAM piece to fit comfortably and arrive in clean condition. Below is our straightforward process for size exchanges and refunds."
      sections={SECTIONS}
    />
  );
}
