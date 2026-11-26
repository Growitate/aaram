import React, { useState } from 'react';
import { Mail, MessageCircle, Phone, CheckCircle2 } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { Button } from '../components/Button';
import { FadeUp } from '../components/Reveal';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  buildWhatsAppUrl,
} from '../data/products';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface FormValues {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export default function ContactPage() {
  useDocumentMeta({
    title: 'Contact — AARAM | WhatsApp & Email Support',
    description:
      'Get in touch with AARAM on WhatsApp (+91 8762765882) or email (navonmesaecommerce@gmail.com) for sizing, orders, and support.',
  });

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    topic: 'Order & Sizing Enquiry',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedChannel, setSubmittedChannel] = useState<'whatsapp' | 'email' | null>(null);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (values.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (values.message.trim().length < 8) {
      next.message = 'Please include a short message (at least 8 characters).';
    }
    return next;
  };

  const formatInquiry = () =>
    `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\nPhone: ${
      values.phone.trim() || 'Not provided'
    }\nTopic: ${values.topic}\n\n${values.message.trim()}`;

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    window.open(buildWhatsAppUrl(formatInquiry()), '_blank', 'noopener,noreferrer');
    setSubmittedChannel('whatsapp');
  };

  const handleEmailSubmit = () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const mailUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `AARAM ${values.topic} — ${values.name.trim()}`
    )}&body=${encodeURIComponent(formatInquiry())}`;
    window.location.href = mailUrl;
    setSubmittedChannel('email');
  };

  return (
    <div className="bg-sand-50 pt-24 md:pt-28">
      <section className="border-b border-sand-300 bg-ochre-100 py-14 md:py-20">
        <div className="container-site">
          <FadeUp>
            <SectionHeading
              microLabel="CUSTOMER SUPPORT"
              lines={['GET IN', 'TOUCH']}
            />
            <p className="mt-5 max-w-xl text-base leading-relaxed text-brown-700">
              Questions about fit, dispatch, or exchanges? Reach us directly via WhatsApp or email.
            </p>
          </FadeUp>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            <FadeUp>
              <div className="rounded-card border border-sand-300 bg-cream-white p-7">
                <p className="micro-label text-brown-700">Direct Channels</p>
                <h2 className="mt-2 font-display text-2xl font-bold uppercase text-brown-900">
                  AARAM Support Desk
                </h2>

                <div className="mt-6 space-y-5 text-sm">
                  <a
                    href={buildWhatsAppUrl('Hi AARAM team, I have a question.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5 text-brown-900 hover:text-brown-700"
                  >
                    <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-camel-500" strokeWidth={1.6} aria-hidden="true" />
                    <div>
                      <span className="block font-semibold">WhatsApp</span>
                      <span className="text-brown-700">+91 {CONTACT_PHONE}</span>
                    </div>
                  </a>

                  <a
                    href={`tel:+91${CONTACT_PHONE}`}
                    className="flex items-start gap-3.5 text-brown-900 hover:text-brown-700"
                  >
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-camel-500" strokeWidth={1.6} aria-hidden="true" />
                    <div>
                      <span className="block font-semibold">Phone</span>
                      <span className="text-brown-700">{CONTACT_PHONE}</span>
                    </div>
                  </a>

                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="flex items-start gap-3.5 text-brown-900 hover:text-brown-700"
                  >
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-camel-500" strokeWidth={1.6} aria-hidden="true" />
                    <div>
                      <span className="block font-semibold">Email</span>
                      <span className="break-all text-brown-700">{CONTACT_EMAIL}</span>
                    </div>
                  </a>
                </div>
              </div>
            </FadeUp>
          </div>

          {/* Validated Form */}
          <div className="lg:col-span-7">
            <FadeUp delay={0.1}>
              <form
                onSubmit={handleWhatsAppSubmit}
                noValidate
                className="rounded-media border border-sand-300 bg-cream-white p-7 md:p-10"
              >
                <h2 className="font-display text-2xl font-bold uppercase text-brown-900">
                  Send a Message
                </h2>
                <p className="mt-2 text-sm text-brown-700">
                  Choose to send your message directly through WhatsApp or your email app.
                </p>

                {submittedChannel ? (
                  <div
                    role="status"
                    className="mt-6 flex items-start gap-3 rounded-card border border-sand-300 bg-sand-50 p-4 text-sm text-brown-900"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-camel-500" strokeWidth={1.6} aria-hidden="true" />
                    <p>
                      Your message details were prepared for{' '}
                      <strong>{submittedChannel === 'whatsapp' ? 'WhatsApp' : 'Email'}</strong>. If a window did not open automatically, contact us at{' '}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </p>
                  </div>
                ) : null}

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="micro-label mb-2 block text-brown-700"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={values.name}
                      onChange={(e) => setValues({ ...values, name: e.target.value })}
                      placeholder="Your full name"
                      className="h-12 w-full rounded-xl border border-sand-300 bg-sand-50 px-4 text-sm text-brown-900 placeholder:text-brown-700/50 focus:border-camel-500 focus:outline-none"
                    />
                    {errors.name ? (
                      <p className="mt-1.5 text-xs text-brown-700" role="alert">
                        {errors.name}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="micro-label mb-2 block text-brown-700"
                    >
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={values.email}
                      onChange={(e) => setValues({ ...values, email: e.target.value })}
                      placeholder="you@example.com"
                      className="h-12 w-full rounded-xl border border-sand-300 bg-sand-50 px-4 text-sm text-brown-900 placeholder:text-brown-700/50 focus:border-camel-500 focus:outline-none"
                    />
                    {errors.email ? (
                      <p className="mt-1.5 text-xs text-brown-700" role="alert">
                        {errors.email}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="micro-label mb-2 block text-brown-700"
                    >
                      Phone (Optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={values.phone}
                      onChange={(e) => setValues({ ...values, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="h-12 w-full rounded-xl border border-sand-300 bg-sand-50 px-4 text-sm text-brown-900 placeholder:text-brown-700/50 focus:border-camel-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="micro-label mb-2 block text-brown-700"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={values.topic}
                      onChange={(e) => setValues({ ...values, topic: e.target.value })}
                      className="h-12 w-full rounded-xl border border-sand-300 bg-sand-50 px-4 text-sm text-brown-900 focus:border-camel-500 focus:outline-none"
                    >
                      <option value="Order & Sizing Enquiry">Order &amp; Sizing Enquiry</option>
                      <option value="Return or Exchange">Return or Exchange</option>
                      <option value="Bulk or Studio Order">Bulk or Studio Order</option>
                      <option value="General Support">General Support</option>
                    </select>
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="contact-message"
                    className="micro-label mb-2 block text-brown-700"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={values.message}
                    onChange={(e) => setValues({ ...values, message: e.target.value })}
                    placeholder="Tell us what you need help with..."
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 p-4 text-sm text-brown-900 placeholder:text-brown-700/50 focus:border-camel-500 focus:outline-none"
                  />
                  {errors.message ? (
                    <p className="mt-1.5 text-xs text-brown-700" role="alert">
                      {errors.message}
                    </p>
                  ) : null}
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button type="submit" variant="terracotta" className="w-full sm:w-auto">
                    Send via WhatsApp
                  </Button>
                  <Button
                    type="button"
                    onClick={handleEmailSubmit}
                    variant="teal"
                    className="w-full sm:w-auto"
                  >
                    Open in Email App
                  </Button>
                </div>
              </form>
            </FadeUp>
          </div>
        </div>
      </section>
    </div>
  );
}
