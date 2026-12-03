export interface Faq {
  id: string;
  question: string;
  answer: string;
}

/** FAQ content, verbatim from the original site. */
export function FAQS(hoursText?: string): Faq[] {
  const resolvedHours =
    hoursText && hoursText.trim()
      ? hoursText.trim()
      : 'Monday – Sunday: 12:00 pm – 12:00 am | 24/7 Priority Emergency Handling Available';

  return [
    {
      id: 'faq-services',
      question: 'What customer communication services does Callingdesk Global provide?',
      answer:
        'Callingdesk Global provides live call answering, customer support, telephone order taking, upselling & cross-selling, marketing & promotions, email & SMS campaigns, and caller data collection & reporting — overseen by a dedicated account manager.',
    },
    {
      id: 'faq-hours',
      question: 'What are your standard support operating hours?',
      answer: `Our standard live operations run ${resolvedHours}. We structure coverage schedules around your business opening windows during onboarding.`,
    },
    {
      id: 'faq-pricing',
      question: 'How are Callingdesk Global plans priced and structured?',
      answer:
        'We offer three core structures: Call Answering (essential inbound coverage & daily reporting), All-in-1 Solution (call handling, order capture, menu upselling, marketing campaigns, EPOS & third-party integration, graphic & menu design), and Customize plans tailored around call volume and scope. Contact us via Request a Quote or Book a Consultation for a bespoke proposal.',
    },
    {
      id: 'faq-orders',
      question: 'Can your team handle live telephone order taking and EPOS workflows?',
      answer:
        'Yes. For hospitality and food businesses, our agents capture telephone orders accurately, verify dietary and preparation notes, recommend natural menu upgrades, and enter orders cleanly into your EPOS workflow.',
    },
    {
      id: 'faq-onboarding',
      question: 'How does onboarding work once we get started?',
      answer:
        'We follow a four-step onboarding workflow: 01 Connect (reviewing your brand standards and requirements), 02 Customize (configuring call scripts, menus, and escalation paths), 03 Support (handling calls and enquiries consistently), and 04 Grow (delivering daily Excel logs and monthly progress insights).',
    },
    {
      id: 'faq-privacy',
      question: 'How do you handle caller privacy and operational data?',
      answer:
        'Callingdesk Global operates as a Data Processor on behalf of client businesses. Access to caller logs, order records, and campaign data is restricted to authorized personnel supporting your account strictly under your instructions.',
    },
  ];
}
