import { AsyncLocalStorage } from 'node:async_hooks';
import { hashPassword, isHashed, verifyPassword } from './password';

export interface PackageFeature {
  id: string;
  text: string;
  enabled: boolean;
}

export interface PackageItem {
  id: string;
  name: string;
  subtitle?: string;
  tagline?: string;
  isFeatured: boolean;
  enabled: boolean;
  order: number;
  pricingType: 'none' | 'monthly' | 'setup' | 'custom' | 'contact';
  price?: string;
  setupFee?: string;
  features: PackageFeature[];
  ctaText: string;
  buttonText: string;
  badge?: string;
  styleVariant: 'white' | 'dark' | 'gold';
  icon?: string;
  image?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  icon: string;
  shortDescription: string;
  fullDescription: string;
  buttonText: string;
  enabled: boolean;
  order: number;
  image?: string;
}

export interface IndustryItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  enabled: boolean;
  order: number;
  image?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  logoText: string;
  logoUrl?: string;
  enabled: boolean;
  order: number;
}

export interface LeadItem {
  id: string;
  type: 'package_enquiry' | 'demo_request' | 'referral' | 'contact';
  fullName: string;
  companyName?: string;
  email: string;
  phone?: string;
  selectedPackage?: string;
  preferredDate?: string;
  preferredTime?: string;
  numberOfEmployees?: string;
  serviceRequired?: string;
  serviceInterestedIn?: string;
  referredBusinessName?: string;
  referredBusinessEmail?: string;
  message?: string;
  createdAt: string;
  status: 'New' | 'Contacted' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';
}

export interface SocialLinks {
  instagram?: string;
  whatsapp?: string;
  facebook?: string;
  linkedin?: string;
}

export interface WebsiteContent {
  hero: {
    mainHeading: string;
    supportingHeading: string;
    description: string;
    primaryCtaText: string;
    secondaryCtaText: string;
  };
  challenges: {
    heading: string;
    ctaText: string;
    items: { id: string; text: string; icon: string }[];
  };
  solution: {
    heading: string;
    title: string;
    description: string;
    benefits: string[];
    ctaText: string;
  };
  whyChooseUs: {
    heading: string;
    items: { id: string; title: string; description: string; icon: string }[];
  };
  howItWorks: {
    steps: { stepNumber: string; title: string; description: string }[];
  };
  contactInfo: {
    companyName: string;
    tagline: string;
    email: string;
    phone: string;
    address: string;
    hours: string;
    socials: { platform: string; url: string }[];
    socialLinks?: SocialLinks;
  };
  socialLinks?: SocialLinks;
}

export type UserRole = 'admin' | 'staff' | 'store';

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  storeId?: string;
  storeName?: string;
  /** Pending = self sign-up waiting for admin approval; only Active accounts can sign in. */
  status: 'Active' | 'Inactive' | 'Pending';
  phone?: string;
  lastLoginAt?: string;
  createdAt: string;
}

export interface StoreItem {
  id: string;
  name: string;
  businessType: 'Restaurant' | 'Takeaway' | 'Retail' | 'Corporate' | 'Clinic' | 'Hospitality' | 'Other';
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  status: 'Active' | 'Onboarding' | 'Paused';
  packageId?: string;
  assignedStaffId?: string;
  openingHours?: string;
  specialInstructions?: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  storeId: string;
  storeName: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  orderType: 'Telephone Order' | 'Table Booking' | 'Call Inquiry' | 'Delivery' | 'Collection';
  items: {
    name: string;
    quantity: number;
    price: number;
    notes?: string;
  }[];
  totalAmount: number;
  status: 'Received' | 'Confirmed' | 'In Kitchen' | 'Dispatched' | 'Completed' | 'Cancelled';
  paymentStatus: 'Paid' | 'Pending' | 'Cash on Delivery';
  notes?: string;
  operatorName?: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  storeId: string;
  category: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
  dietaryNotes?: string;
}

export interface CustomerRecord {
  id: string;
  storeId: string;
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  totalOrders: number;
  lastContactDate: string;
  notes?: string;
}

export interface PaymentRecord {
  id: string;
  storeId: string;
  storeName: string;
  amount: number;
  currency: string;
  type: 'Monthly Package' | 'Setup Fee' | 'Telephony Minutes' | 'Call Order';
  status: 'Paid' | 'Pending' | 'Overdue';
  invoiceNumber: string;
  date: string;
  dueDate?: string;
}

export interface PromotionItem {
  id: string;
  storeId: string;
  code: string;
  title: string;
  discountPercent: number;
  description: string;
  isActive: boolean;
  validUntil?: string;
}

export type NavItemTargetType = 'page' | 'external' | 'section';
export type NavRoleVisibility = 'all' | 'guest' | 'authenticated' | 'admin' | 'staff' | 'store';

export interface SubMenuItem {
  id: string;
  label: string;
  description?: string;
  targetType: NavItemTargetType;
  page?: string;
  externalUrl?: string;
  sectionId?: string;
  icon?: string;
  enabled: boolean;
  order: number;
  roles?: NavRoleVisibility[];
  badge?: string;
}

export interface NavMenuItem {
  id: string;
  label: string;
  targetType: NavItemTargetType;
  page?: string;
  externalUrl?: string;
  sectionId?: string;
  icon?: string;
  enabled: boolean;
  order: number;
  roles?: NavRoleVisibility[];
  badge?: string;
  openInNewTab?: boolean;
  children?: SubMenuItem[];
}

export interface NavbarStyleConfig {
  backgroundColor: string;
  scrolledBackgroundColor: string;
  textColor: string;
  activeColor: string;
  hoverColor: string;
  dropdownBgColor: string;
  dropdownTextColor: string;
  dropdownHoverBgColor: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  itemSpacing?: 'compact' | 'normal' | 'relaxed';
  showIcons: boolean;
  showPhonePill: boolean;
  phoneNumber: string;
  showDemoButton: boolean;
  demoButtonText: string;
  showAdminLock: boolean;
  isSticky: boolean;
  height: string;
}

export interface NavbarConfig {
  items: NavMenuItem[];
  styles: NavbarStyleConfig;
}

export interface DatabaseSchema {
  packages: PackageItem[];
  services: ServiceItem[];
  industries: IndustryItem[];
  brands: BrandItem[];
  content: WebsiteContent;
  leads: LeadItem[];
  stores: StoreItem[];
  users: UserAccount[];
  orders: OrderItem[];
  menus: MenuItem[];
  customers: CustomerRecord[];
  payments: PaymentRecord[];
  promotions: PromotionItem[];
  navbar?: NavbarConfig;
  admin: {
    email: string;
    passwordHash: string;
  };
}


const INITIAL_PACKAGES: PackageItem[] = [
  {
    id: 'pkg-call-answering',
    name: 'CALL ANSWERING',
    subtitle: 'Essential Call Management',
    tagline: 'Professional receptionist coverage for your business telephone lines.',
    isFeatured: false,
    enabled: true,
    order: 1,
    pricingType: 'none',
    price: '',
    ctaText: 'ASK FOR MORE DETAILS',
    buttonText: 'BOOK NOW',
    badge: 'ESSENTIAL',
    styleVariant: 'white',
    features: [
      { id: 'f1-1', text: 'Call Answering Services', enabled: true },
      { id: 'f1-2', text: 'Dedicated Accounts Manager', enabled: true },
      { id: 'f1-3', text: 'Monthly Progress Report', enabled: true },
      { id: 'f1-4', text: 'Daily Excel Report', enabled: true },
      { id: 'f1-5', text: 'Phone Line & Broadband', enabled: true },
    ],
  },
  {
    id: 'pkg-all-in-1',
    name: 'ALL IN 1 SOLUTION',
    subtitle: 'Complete Growth & Operations Suite',
    tagline: 'The comprehensive global business growth, call handling and omnichannel marketing package.',
    isFeatured: true,
    enabled: true,
    order: 2,
    pricingType: 'none',
    price: '',
    ctaText: 'ASK FOR MORE DETAILS',
    buttonText: 'BOOK NOW',
    badge: 'MOST POPULAR • ALL-IN-ONE',
    styleVariant: 'dark',
    features: [
      { id: 'f2-1', text: 'Call Answering Services', enabled: true },
      { id: 'f2-2', text: 'Dedicated Accounts Manager', enabled: true },
      { id: 'f2-3', text: 'Discount Vouchers', enabled: true },
      { id: 'f2-4', text: 'Website', enabled: true },
      { id: 'f2-5', text: 'SMS Marketing', enabled: true },
      { id: 'f2-6', text: 'Postcard Marketing', enabled: true },
      { id: 'f2-7', text: 'Email Marketing', enabled: true },
      { id: 'f2-8', text: 'Data Collection', enabled: true },
      { id: 'f2-9', text: 'Upselling Your Menu', enabled: true },
      { id: 'f2-10', text: 'Diverting Customer', enabled: true },
      { id: 'f2-11', text: 'Social Media Marketing', enabled: true },
      { id: 'f2-12', text: 'Monthly Progress Report', enabled: true },
      { id: 'f2-13', text: 'Daily Excel Report', enabled: true },
      { id: 'f2-14', text: 'EPOS SYSTEM', enabled: true },
      { id: 'f2-15', text: 'GRAPHIC DESIGNS & MENUS', enabled: true },
      { id: 'f2-16', text: 'REVIEWS & FEEDBACK', enabled: true },
      { id: 'f2-17', text: 'VIRTUAL BRAND', enabled: true },
      { id: 'f2-18', text: '3RD PARTY INTEGRATION', enabled: true },
    ],
  },
  {
    id: 'pkg-customize',
    name: 'CUSTOMIZE',
    subtitle: 'Bespoke Business Architecture',
    tagline: 'Tailor a flexible suite of calling, reporting and digital capabilities.',
    isFeatured: false,
    enabled: true,
    order: 3,
    pricingType: 'none',
    price: '',
    ctaText: 'ASK FOR MORE DETAILS',
    buttonText: 'BOOK NOW',
    badge: 'FLEXIBLE',
    styleVariant: 'white',
    features: [
      { id: 'f3-1', text: 'Call Answering Services', enabled: true },
      { id: 'f3-2', text: 'Dedicated Accounts Manager', enabled: true },
      { id: 'f3-3', text: 'Discount Vouchers', enabled: true },
      { id: 'f3-4', text: 'Website', enabled: true },
      { id: 'f3-5', text: 'Monthly Progress Report', enabled: true },
      { id: 'f3-6', text: 'Daily Excel Report', enabled: true },
    ],
  },
];

const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'srv-call-answering',
    name: 'Call Answering Services',
    icon: 'PhoneCall',
    shortDescription: 'Live, branded call answering and intelligent call routing so no enquiry is missed.',
    fullDescription: 'Represent your business professionally on every inbound call. Trained specialists answer in your brand voice, qualify callers, filter spam, and route urgent enquiries immediately.',
    buttonText: 'Learn More',
    enabled: true,
    order: 1,
  },
  {
    id: 'srv-customer-support',
    name: 'Customer Support',
    icon: 'Headphones',
    shortDescription: 'Responsive multichannel support resolving customer queries with warmth and precision.',
    fullDescription: 'Deliver consistent, empathetic customer care across phone and inquiry channels, built around your product guidelines, escalation paths, and service standards.',
    buttonText: 'Learn More',
    enabled: true,
    order: 2,
  },
  {
    id: 'srv-order-taking',
    name: 'Order Taking',
    icon: 'ShoppingCart',
    shortDescription: 'Accurate telephone order capture integrated seamlessly with your daily workflow.',
    fullDescription: 'Capture high-volume phone orders cleanly with zero kitchen or fulfillment confusion—confirming dietary notes, delivery details, and payment status accurately.',
    buttonText: 'Learn More',
    enabled: true,
    order: 3,
  },
  {
    id: 'srv-upselling',
    name: 'Upselling & Cross-selling',
    icon: 'TrendingUp',
    shortDescription: 'Consultative add-on recommendations that increase average order value naturally.',
    fullDescription: 'Every inbound call is a growth opportunity. Specialists suggest relevant upgrades, bundles, and complementary offers to boost revenue per interaction.',
    buttonText: 'Learn More',
    enabled: true,
    order: 4,
  },
  {
    id: 'srv-marketing',
    name: 'Marketing & Promotions',
    icon: 'Megaphone',
    shortDescription: 'Targeted promotional outreach and seasonal offer campaigns tailored to customers.',
    fullDescription: 'Promote new launches, loyalty vouchers, and seasonal offers directly to your audience with measurable response tracking.',
    buttonText: 'Learn More',
    enabled: true,
    order: 5,
  },
  {
    id: 'srv-email-sms',
    name: 'Email & SMS Campaigns',
    icon: 'Mail',
    shortDescription: 'Structured customer re-engagement via targeted email and SMS communications.',
    fullDescription: 'Keep customers returning with timely SMS reminders, voucher follow-ups, and branded email outreach managed cleanly alongside your phone support.',
    buttonText: 'Learn More',
    enabled: true,
    order: 6,
  },
  {
    id: 'srv-data-reporting',
    name: 'Data Collection & Reporting',
    icon: 'BarChart3',
    shortDescription: 'Structured caller data capture, daily spreadsheets, and clear performance insights.',
    fullDescription: 'Turn every conversation into actionable business intelligence with daily Excel logs, CRM data hygiene, and monthly operational progress reports.',
    buttonText: 'Learn More',
    enabled: true,
    order: 7,
  },
];

const INITIAL_INDUSTRIES: IndustryItem[] = [
  {
    id: 'ind-restaurants',
    name: 'Restaurants & Food Businesses',
    icon: 'Utensils',
    description: 'Telephone order taking, menu upselling, table reservations, and busy-hour call coverage without slowing down kitchen staff.',
    enabled: true,
    order: 1,
  },
  {
    id: 'ind-ecommerce',
    name: 'E-commerce',
    icon: 'ShoppingBag',
    description: 'Order status assistance, returns coordination, product guidance, and responsive customer support across channels.',
    enabled: true,
    order: 2,
  },
  {
    id: 'ind-retail',
    name: 'Retail',
    icon: 'Store',
    description: 'Branch enquiry routing, stock availability checks, click-and-collect coordination, and promotional campaign support.',
    enabled: true,
    order: 3,
  },
  {
    id: 'ind-hospitality',
    name: 'Hospitality',
    icon: 'Building',
    description: 'Booking confirmations, guest enquiries, front-desk overflow coverage, and attentive 24/7 caller care.',
    enabled: true,
    order: 4,
  },
  {
    id: 'ind-professional',
    name: 'Professional Services',
    icon: 'Briefcase',
    description: 'Client intake, consultation scheduling, discreet call screening, and accurate message relay for busy practices.',
    enabled: true,
    order: 5,
  },
];

const INITIAL_BRANDS: BrandItem[] = [
  {
    id: 'b-fuelled',
    name: 'Fuelled Chicken',
    logoText: 'FUELLED CHICKEN',
    enabled: true,
    order: 1,
  },
  {
    id: 'b-dixons',
    name: 'Dixons Milk Ice',
    logoText: 'DIXONS MILK ICE',
    enabled: true,
    order: 2,
  },
  {
    id: 'b-1',
    name: 'Amaans Grill House',
    logoText: 'Amaans Bradford',
    enabled: true,
    order: 3,
    logoUrl: 'https://www.amaansgrillhouse.co.uk/img/logo/logo-nav.png?t=1789399263',
  },
  { id: 'b-2', name: 'Deloitte Global Advisory', logoText: 'DELOITTE', enabled: true, order: 4 },
  { id: 'b-3', name: 'The Ivy Collection', logoText: 'THE IVY', enabled: true, order: 5 },
  { id: 'b-4', name: 'Harley Street Medical', logoText: 'HARLEY STREET', enabled: true, order: 6 },
  { id: 'b-5', name: 'Clifford & Sterling Legal', logoText: 'CLIFFORD & STERLING', enabled: true, order: 7 },
  { id: 'b-6', name: 'Kensington Dental Clinics', logoText: 'KENSINGTON DENTAL', enabled: true, order: 8 },
  { id: 'b-7', name: 'Mayfair Wealth Partners', logoText: 'MAYFAIR WEALTH', enabled: true, order: 9 },
  { id: 'b-8', name: 'Canary Wharf Commercial', logoText: 'CANARY WHARF', enabled: true, order: 10 },
  { id: 'b-9', name: 'Bloom & Wild Retail', logoText: 'BLOOM & WILD', enabled: true, order: 11 },
  { id: 'b-10', name: 'Apex Fleet Logistics', logoText: 'APEX LOGISTICS', enabled: true, order: 12 },
  { id: 'b-11', name: 'Oakridge Architects Global', logoText: 'OAKRIDGE', enabled: true, order: 13 },
  { id: 'b-12', name: 'Vanguard Tech Solutions', logoText: 'VANGUARD TECH', enabled: true, order: 14 },
];

const INITIAL_CONTENT: WebsiteContent = {
  hero: {
    mainHeading: 'YOUR BUSINESS, EVERYWHERE. OUR VOICE, WORLDWIDE.',
    supportingHeading: 'Connect with customers across borders.',
    description: 'Connect with customers across borders. Deliver exceptional support, simplify operations, and grow your business globally with Callingdesk Global.',
    primaryCtaText: 'Schedule a Demo',
    secondaryCtaText: 'Explore Our Solutions',
  },
  challenges: {
    heading: 'STRUGGLING WITH THESE CHALLENGES?',
    ctaText: 'VIEW OUR SERVICES',
    items: [
      { id: 'ch-1', text: 'Missing important customer calls?', icon: 'PhoneMissed' },
      { id: 'ch-2', text: 'Losing potential customers?', icon: 'UserMinus' },
      { id: 'ch-3', text: 'Too many enquiries to handle?', icon: 'Inbox' },
      { id: 'ch-4', text: 'Customers waiting too long for support?', icon: 'Clock' },
      { id: 'ch-5', text: 'Difficult to manage your phone lines?', icon: 'Sliders' },
      { id: 'ch-6', text: 'Need more professional customer service?', icon: 'ShieldCheck' },
      { id: 'ch-7', text: 'Want to increase sales and conversions?', icon: 'TrendingUp' },
    ],
  },
  solution: {
    heading: 'CALLINGDESK GLOBAL IS YOUR SOLUTION',
    title: 'Transform Customer Communication Into Sustainable Growth',
    description: 'From handling customer calls to generating leads and supporting your sales process, Callingdesk Global gives your business the communication support it needs to perform at its best.',
    benefits: [
      'PROFESSIONAL CUSTOMER SUPPORT',
      'ALL-IN-ONE COMMUNICATION SOLUTION',
      'IMPROVED CUSTOMER EXPERIENCE',
    ],
    ctaText: 'SCHEDULE A DEMO',
  },
  whyChooseUs: {
    heading: 'WHY CALLINGDESK GLOBAL?',
    items: [
      { id: 'w-1', title: 'Professional Agents', description: 'Experienced specialists trained to represent your brand with clarity, warmth, and consistent telephone etiquette.', icon: 'Award' },
      { id: 'w-2', title: 'Dedicated Account Manager', description: 'A single, responsive point of contact overseeing onboarding, call scripting, and continuous quality alignment.', icon: 'UserCheck' },
      { id: 'w-3', title: 'Scalable Solutions', description: 'Flexible coverage that adapts effortlessly to peak demand, campaign launches, and evolving operational needs.', icon: 'Maximize2' },
      { id: 'w-4', title: 'A True Business Partner', description: 'Structured around measurable customer satisfaction, retention, and long-term commercial growth.', icon: 'Handshake' },
    ],
  },
  howItWorks: {
    steps: [
      { stepNumber: '01', title: 'CONNECT', description: 'Understand your business, goals, and customer requirements.' },
      { stepNumber: '02', title: 'CUSTOMIZE', description: 'Build a support solution suited to your business operations.' },
      { stepNumber: '03', title: 'SUPPORT', description: 'Handle customer communications professionally and consistently.' },
      { stepNumber: '04', title: 'GROW', description: 'Help improve customer experience, operational efficiency, and business growth.' },
    ],
  },
  contactInfo: {
    companyName: 'Calling Desk Global',
    tagline: 'CONNECT • SUPPORT • GROW',
    email: 'info@callingdesk.co.uk',
    phone: '+44 20 8123 4567',
    address: '1 Canada Square, Canary Wharf, London E14 5AA, United Kingdom',
    hours: 'Monday – Friday: 08:00 – 18:00 | 24/7 Priority Emergency Handling Available',
    socials: [
      { platform: 'LinkedIn', url: 'https://linkedin.com' },
      { platform: 'Facebook', url: 'https://facebook.com' },
      { platform: 'Instagram', url: 'https://instagram.com' },
      { platform: 'WhatsApp', url: 'https://wa.me/442081234567' },
    ],
    socialLinks: {
      instagram: 'https://instagram.com',
      whatsapp: 'https://wa.me/442081234567',
      facebook: 'https://facebook.com',
      linkedin: 'https://linkedin.com',
    },
  },
  socialLinks: {
    instagram: 'https://instagram.com',
    whatsapp: 'https://wa.me/442081234567',
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
  },
};

const INITIAL_STORES: StoreItem[] = [
  {
    id: 'store-amaans-1',
    name: 'Amaans Grill House',
    businessType: 'Restaurant',
    ownerName: 'Tariq Mahmood',
    email: 'orders@amaansgrillhouse.co.uk',
    phone: '+44 1274 722777',
    address: '111 High Street, Bradford BD1 4PQ',
    status: 'Active',
    packageId: 'pkg-all-in-1',
    assignedStaffId: 'user-staff-1',
    openingHours: 'Mon – Sun: 16:00 – 23:30',
    specialInstructions: 'Confirm allergy alerts on platters. Deliveries over £20 get free garlic dip.',
    createdAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: 'store-pepes-2',
    name: "Pepe's Piri Piri",
    businessType: 'Takeaway',
    ownerName: 'Zayd Rahman',
    email: 'leeds@pepespiripiri.co.uk',
    phone: '+44 113 244 8899',
    address: '48 Cardigan Road, Headingley, Leeds LS6 3AG',
    status: 'Active',
    packageId: 'pkg-order-taking',
    assignedStaffId: 'user-staff-1',
    openingHours: 'Mon – Sun: 11:30 – 23:00',
    specialInstructions: 'Confirm spice level (Lemon & Herb, Mild, Hot, Extra Hot). Clarify Delivery or Collection.',
    createdAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: 'store-tops-3',
    name: 'Tops Pizza',
    businessType: 'Takeaway',
    ownerName: 'Mo Qureshi',
    email: 'info@topspizza.co.uk',
    phone: '+44 20 8998 1122',
    address: '22 Broadway, Ealing, London W5 2NP',
    status: 'Active',
    packageId: 'pkg-call-handling',
    assignedStaffId: 'user-staff-1',
    openingHours: 'Mon – Sun: 12:00 – 01:00',
    specialInstructions: 'Check crust type (Thin, Deep Pan, Stuffed Crust). Mention 2-for-1 deal.',
    createdAt: '2026-09-01T10:00:00.000Z',
  },
];

const INITIAL_USERS: UserAccount[] = [
  {
    id: 'user-admin-1',
    email: 'admin@callingdesk.co.uk',
    passwordHash: 'CallingDesk2026!',
    name: 'Calling Desk Super Admin',
    role: 'admin',
    status: 'Active',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
  {
    id: 'user-staff-1',
    email: 'staff@callingdesk.co.uk',
    passwordHash: 'StaffDesk2026!',
    name: 'Sarah Jenkins (Telephony Lead)',
    role: 'staff',
    status: 'Active',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
  {
    id: 'user-store-1',
    email: 'store@callingdesk.co.uk',
    passwordHash: 'StoreDesk2026!',
    name: 'Amaans Grill House Manager',
    role: 'store',
    storeId: 'store-amaans-1',
    storeName: 'Amaans Grill House',
    status: 'Active',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
];

const INITIAL_MENUS: MenuItem[] = [
  { id: 'm-1', storeId: 'store-amaans-1', category: 'Grill & Platters', name: 'Mixed Grill Platter (Regular)', description: 'Succulent lamb chops, seekh kebabs, chicken tikka, and wings on a bed of onions.', price: 16.95, isAvailable: true, dietaryNotes: 'Halal' },
  { id: 'm-2', storeId: 'store-amaans-1', category: 'Grill & Platters', name: 'Jumbo Family Grill Platter', description: 'Double portion mixed grill with 2 freshly baked naans, salad, and dips.', price: 29.95, isAvailable: true, dietaryNotes: 'Halal' },
  { id: 'm-3', storeId: 'store-amaans-1', category: 'Curries', name: 'Lamb Karahi (Desi Style)', description: 'Slow-cooked tender Yorkshire spring lamb in wok spices with ginger.', price: 13.50, isAvailable: true, dietaryNotes: 'Halal' },
  { id: 'm-4', storeId: 'store-amaans-1', category: 'Curries', name: 'Chicken Tikka Masala', description: 'Marinated roasted chicken pieces in spiced creamy tomato sauce.', price: 11.95, isAvailable: true, dietaryNotes: 'Halal, Dairy' },
  { id: 'm-5', storeId: 'store-amaans-1', category: 'Breads & Rice', name: 'Garlic & Coriander Naan', description: 'Freshly clay-oven tandoori baked naan with melted garlic butter.', price: 2.80, isAvailable: true, dietaryNotes: 'Vegetarian, Halal' },
  { id: 'm-6', storeId: 'store-amaans-1', category: 'Drinks', name: 'Fresh Mango Lassi (Jug)', description: 'Chilled sweet mango yogurt smoothie with crushed pistachios.', price: 4.50, isAvailable: true, dietaryNotes: 'Vegetarian' },
  { id: 'm-7', storeId: 'store-pepes-2', category: 'Chicken Meals', name: 'Half Piri Piri Chicken Meal', description: 'Flame-grilled half chicken with choice of spice, fries, and drink.', price: 9.99, isAvailable: true, dietaryNotes: 'Halal' },
  { id: 'm-8', storeId: 'store-pepes-2', category: 'Chicken Meals', name: 'Piri Piri Gourmet Burger Meal', description: 'Tender chicken fillet burger in brioche with mayo, lettuce, and fries.', price: 8.49, isAvailable: true, dietaryNotes: 'Halal' },
  { id: 'm-9', storeId: 'store-pepes-2', category: 'Sides', name: 'Peri Salted Fries (Large)', description: 'Crisp golden french fries dusted with tangy house peri seasoning.', price: 2.99, isAvailable: true, dietaryNotes: 'Vegetarian, Vegan' },
];

const INITIAL_PROMOTIONS: PromotionItem[] = [
  { id: 'promo-1', storeId: 'store-amaans-1', code: 'AMAANS10', title: '10% Off Telephone Collection', discountPercent: 10, description: 'Valid on telephone orders over £25 collected in-store.', isActive: true, validUntil: '2026-12-31' },
  { id: 'promo-2', storeId: 'store-pepes-2', code: 'PEPES5WING', title: '5 Free Wings on Family Order', discountPercent: 15, description: 'Mention to phone operator when placing order.', isActive: true, validUntil: '2026-11-30' },
];

const INITIAL_PAYMENTS: PaymentRecord[] = [
  { id: 'pay-1', storeId: 'store-amaans-1', storeName: 'Amaans Grill House', amount: 350.00, currency: 'GBP', type: 'Monthly Package', status: 'Paid', invoiceNumber: 'INV-CD-2026-081', date: '2026-09-01', dueDate: '2026-09-05' },
  { id: 'pay-2', storeId: 'store-pepes-2', storeName: "Pepe's Piri Piri", amount: 280.00, currency: 'GBP', type: 'Monthly Package', status: 'Paid', invoiceNumber: 'INV-CD-2026-082', date: '2026-09-01', dueDate: '2026-09-05' },
];

export const INITIAL_NAVBAR: NavbarConfig = {
  items: [
    {
      id: 'nav-home',
      label: 'Home',
      targetType: 'page',
      page: 'home',
      icon: 'Home',
      enabled: true,
      order: 1,
      roles: ['all'],
    },
    {
      id: 'nav-about',
      label: 'About',
      targetType: 'page',
      page: 'about',
      icon: 'Info',
      enabled: true,
      order: 2,
      roles: ['all'],
    },
    {
      id: 'nav-solutions',
      label: 'Solutions',
      targetType: 'section',
      sectionId: 'services-section',
      page: 'services',
      icon: 'Layers',
      enabled: true,
      order: 3,
      roles: ['all'],
      children: [
        {
          id: 'sub-call-answering',
          label: 'Call Answering Services',
          description: '24/7 live call answering & message relay',
          targetType: 'section',
          sectionId: 'srv-call-answering',
          icon: 'PhoneCall',
          enabled: true,
          order: 1,
          roles: ['all'],
        },
        {
          id: 'sub-customer-support',
          label: 'Customer Support',
          description: 'Multichannel telephone & inquiry care',
          targetType: 'section',
          sectionId: 'srv-customer-support',
          icon: 'Headphones',
          enabled: true,
          order: 2,
          roles: ['all'],
        },
        {
          id: 'sub-order-taking',
          label: 'Order Taking & Upselling',
          description: 'Live EPOS order capture & menu upselling',
          targetType: 'section',
          sectionId: 'srv-order-taking',
          icon: 'ShoppingBag',
          enabled: true,
          order: 3,
          roles: ['all'],
        },
        {
          id: 'sub-marketing',
          label: 'Marketing & Campaigns',
          description: 'Promotions, email & SMS growth campaigns',
          targetType: 'section',
          sectionId: 'srv-marketing',
          icon: 'Target',
          enabled: true,
          order: 4,
          roles: ['all'],
        },
        {
          id: 'sub-reporting',
          label: 'Data Collection & Reporting',
          description: 'Actionable customer insights & reporting',
          targetType: 'section',
          sectionId: 'srv-data-reporting',
          icon: 'FileText',
          enabled: true,
          order: 5,
          roles: ['all'],
        },
      ],
    },
    {
      id: 'nav-pricing',
      label: 'Pricing',
      targetType: 'page',
      page: 'packages',
      icon: 'Layers',
      enabled: true,
      order: 4,
      roles: ['all'],
    },
    {
      id: 'nav-partners',
      label: 'Partners',
      targetType: 'section',
      sectionId: 'brands-section',
      icon: 'Users',
      enabled: true,
      order: 5,
      roles: ['all'],
    },
    {
      id: 'nav-contact',
      label: 'Contact',
      targetType: 'page',
      page: 'contact',
      icon: 'Mail',
      enabled: true,
      order: 6,
      roles: ['all'],
    },
  ],
  styles: {
    backgroundColor: 'rgba(17, 17, 17, 0.78)',
    scrolledBackgroundColor: 'rgba(17, 17, 17, 0.94)',
    textColor: '#F5F5F5',
    activeColor: '#FF641A',
    hoverColor: '#FF641A',
    dropdownBgColor: '#1C1C1C',
    dropdownTextColor: '#F5F5F5',
    dropdownHoverBgColor: '#242424',
    fontFamily: 'inherit',
    fontSize: '15px',
    fontWeight: '500',
    itemSpacing: 'normal',
    showIcons: false,
    showPhonePill: false,
    phoneNumber: '',
    showDemoButton: true,
    demoButtonText: 'BOOK A CONSULTATION',
    showAdminLock: true,
    isSticky: true,
    height: '76px',
  },
};

/**
 * The original sample accounts were hashed with scrypt N=16384 (~90 ms), too slow
 * for the Workers Free plan. If a database was seeded with those exact hashes,
 * swap in the same passwords re-hashed at the current cost (same passwords).
 */
const LEGACY_SEED_HASHES: Record<string, string> = {
  'scrypt$85cb32ab85fed49a17f8c696e4686d0c$daec3f25179813665e99238d98518f9e2b0d7df33eb792961743b4d1d38551b7ea3b69ae3ce86161e9385ee8e265884eab725ad25189e8970ab4df1f273f7cbd':
    'scrypt-n1024$161db3e12dcaf157301daea9ec0e74df$af3c3215d20161c325a3e57959187c13c6c8a535d72e7ceedc74d4b1d1068e36e827fd0054caf655dd2f7229642835af22fd0298383be94825c197e52f6920a8',
  'scrypt$f8e8d25362d2d0abcf378233d31ca3e5$a45e4e50179dc823ae7640b5205b10f61d891a84c9b15622662af52eb1f1209386bb4ab1e309ae6c481dbc8c3248fe510e560cb9e126d671b5cabfd2575a1df6':
    'scrypt-n1024$a4ff7a779c0fee5f57a2d70450f4acaa$f08c7e2989ecdf5f13c47179eaeed4f78e2f132c73d489c82146666e906a90d700ac17cab263643b93406e0f3d65b6fc31136794798d7862181fc2c2e03cc053',
  'scrypt$42b713d776ae81b4833a84e90a731ac8$e0137aebf0e75700d61b9b58ffc34ea3053d53a12b6274e16fd4d548c11a01c3e344b7da7ae0f5ed4a4db2848aec316aff8607aff7d4620a6760dbd603a0f532':
    'scrypt-n1024$baa3e9fffccda46a8db36f107a8576a2$92faebc55f92c07c1f9c8b6d06e4bae65ff450e6071b95027e21cd1356dc40b364bf6006f3db0212323b72f2ef89a3f4f146df89ef8e27555af5f63e94b99e10',
  'scrypt$b01136c1e153245e22863fa1efaf82d3$74239cb6837cb24a7fcd897f8002586ba8448a5fc76cbeeadb37f5ba1c881641a161b23343d701e01ee38a0aad0cc893bbaa394e74657e42d8a38b0ca1aede0d':
    'scrypt-n1024$6174a5e5aaddcf6f8b6b650911db08f7$dd90d7b71fcc8776bce7f4ff1cb9746ddc0c4094161f43ffd2119ca8aa2b07650020c5a522dbf217e87896962ee273c39081fabdd68d5bcccc7a20500642943e',
};

/** Collections, one D1 row-set each (see d1.ts). */
export const COLLECTIONS = [
  'packages', 'services', 'industries', 'brands', 'content', 'navbar', 'admin',
  'leads', 'stores', 'users', 'orders', 'menus', 'customers', 'payments', 'promotions',
] as const;
export type CollectionName = (typeof COLLECTIONS)[number];

/** What public pages need; loaded for page views instead of everything. */
export const PUBLIC_COLLECTIONS: CollectionName[] = ['packages', 'services', 'industries', 'brands', 'content', 'navbar'];

/** Fill missing collections with defaults (same rules as the original JSON-file store). */
export function normalizeData(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  return {
    packages: parsed.packages || INITIAL_PACKAGES,
    services: parsed.services || INITIAL_SERVICES,
    industries: parsed.industries || INITIAL_INDUSTRIES,
    brands: parsed.brands || INITIAL_BRANDS,
    content: parsed.content || INITIAL_CONTENT,
    leads: Array.isArray(parsed.leads) ? parsed.leads : [],
    stores: Array.isArray(parsed.stores) ? parsed.stores : INITIAL_STORES,
    users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : INITIAL_USERS,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    menus: Array.isArray(parsed.menus) ? parsed.menus : INITIAL_MENUS,
    customers: Array.isArray(parsed.customers) ? parsed.customers : [],
    payments: Array.isArray(parsed.payments) ? parsed.payments : INITIAL_PAYMENTS,
    promotions: Array.isArray(parsed.promotions) ? parsed.promotions : INITIAL_PROMOTIONS,
    navbar: parsed.navbar || INITIAL_NAVBAR,
    admin: parsed.admin || { email: 'admin@callingdesk.co.uk', passwordHash: 'CallingDesk2026!' },
  };
}

/**
 * In-memory view of the data for one request. Methods are synchronous; d1.ts
 * loads the data before the request runs and writes back changed collections
 * afterwards. Read-only instances (page views) refuse writes.
 */
export class Database {
  private data: DatabaseSchema;
  private dirty = false;

  constructor(data: DatabaseSchema, private readonly writable = true) {
    this.data = data;
    this.migratePlaintextPasswords();
  }

  get isDirty() {
    return this.dirty;
  }

  /** The raw data, for persisting. */
  snapshot(): DatabaseSchema {
    return this.data;
  }

  /** Legacy databases stored passwords in plaintext; hash them once in place. */
  private migratePlaintextPasswords() {
    if (!this.writable) return;
    let changed = false;
    const seedUpgrade = LEGACY_SEED_HASHES[this.data.admin?.passwordHash || ''];
    if (seedUpgrade) {
      this.data.admin.passwordHash = seedUpgrade;
      changed = true;
    }
    for (const user of this.data.users || []) {
      const upgraded = LEGACY_SEED_HASHES[user.passwordHash];
      if (upgraded) {
        user.passwordHash = upgraded;
        changed = true;
      }
    }
    if (this.data.admin && !isHashed(this.data.admin.passwordHash)) {
      this.data.admin.passwordHash = hashPassword(this.data.admin.passwordHash || 'CallingDesk2026!');
      changed = true;
    }
    for (const user of this.data.users || []) {
      if (!isHashed(user.passwordHash)) {
        user.passwordHash = hashPassword(user.passwordHash || hashPassword(String(Math.random())));
        changed = true;
      }
    }
    if (changed) this.save();
  }

  /** Marks the data as changed; it is written to D1 when the request finishes. */
  public save() {
    if (!this.writable) throw new Error('Database write attempted outside a transaction (read-only page view).');
    this.dirty = true;
  }

  // Packages
  public getPackages(): PackageItem[] {
    return this.data.packages.sort((a, b) => a.order - b.order);
  }

  public setPackages(packages: PackageItem[]): void {
    this.data.packages = packages;
    this.save();
  }

  public addPackage(pkg: Omit<PackageItem, 'id' | 'order'>): PackageItem {
    const id = `pkg-${Date.now()}`;
    const order = this.data.packages.length + 1;
    const newPkg: PackageItem = { ...pkg, id, order };
    this.data.packages.push(newPkg);
    this.save();
    return newPkg;
  }

  public updatePackage(id: string, updates: Partial<PackageItem>): PackageItem | null {
    const idx = this.data.packages.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    this.data.packages[idx] = { ...this.data.packages[idx], ...updates };
    this.save();
    return this.data.packages[idx];
  }

  public deletePackage(id: string): boolean {
    const initialLen = this.data.packages.length;
    this.data.packages = this.data.packages.filter((p) => p.id !== id);
    if (this.data.packages.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  public duplicatePackage(id: string): PackageItem | null {
    const existing = this.data.packages.find((p) => p.id === id);
    if (!existing) return null;
    const duplicated: PackageItem = {
      ...JSON.parse(JSON.stringify(existing)),
      id: `pkg-${Date.now()}`,
      name: `${existing.name} (Copy)`,
      isFeatured: false,
      order: this.data.packages.length + 1,
    };
    this.data.packages.push(duplicated);
    this.save();
    return duplicated;
  }

  // Services
  public getServices(): ServiceItem[] {
    return this.data.services.sort((a, b) => a.order - b.order);
  }

  public updateService(id: string, updates: Partial<ServiceItem>): ServiceItem | null {
    const idx = this.data.services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    this.data.services[idx] = { ...this.data.services[idx], ...updates };
    this.save();
    return this.data.services[idx];
  }

  public addService(srv: Omit<ServiceItem, 'id' | 'order'>): ServiceItem {
    const id = `srv-${Date.now()}`;
    const order = this.data.services.length + 1;
    const newSrv: ServiceItem = { ...srv, id, order };
    this.data.services.push(newSrv);
    this.save();
    return newSrv;
  }

  public deleteService(id: string): boolean {
    const initialLen = this.data.services.length;
    this.data.services = this.data.services.filter((s) => s.id !== id);
    if (this.data.services.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  public setServices(services: ServiceItem[]): void {
    this.data.services = services;
    this.save();
  }

  // Industries
  public getIndustries(): IndustryItem[] {
    return this.data.industries.sort((a, b) => a.order - b.order);
  }

  public setIndustries(industries: IndustryItem[]): void {
    this.data.industries = industries;
    this.save();
  }

  public updateIndustry(id: string, updates: Partial<IndustryItem>): IndustryItem | null {
    const idx = this.data.industries.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    this.data.industries[idx] = { ...this.data.industries[idx], ...updates };
    this.save();
    return this.data.industries[idx];
  }

  // Brands
  public getBrands(): BrandItem[] {
    return this.data.brands.sort((a, b) => a.order - b.order);
  }

  public setBrands(brands: BrandItem[]): void {
    this.data.brands = brands;
    this.save();
  }

  // Content
  public getContent(): WebsiteContent {
    return this.data.content;
  }

  public setContent(content: WebsiteContent): void {
    this.data.content = content;
    this.save();
  }

  public updateContent(updates: Partial<WebsiteContent>): WebsiteContent {
    this.data.content = { ...this.data.content, ...updates };
    this.save();
    return this.data.content;
  }

  // Leads
  public getLeads(): LeadItem[] {
    return this.data.leads.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public addLead(lead: Omit<LeadItem, 'id' | 'createdAt' | 'status'>): LeadItem {
    const newLead: LeadItem = {
      ...lead,
      id: `lead-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      status: 'New',
    };
    this.data.leads.unshift(newLead);
    this.save();
    return newLead;
  }

  public updateLeadStatus(id: string, status: LeadItem['status']): LeadItem | null {
    const lead = this.data.leads.find((l) => l.id === id);
    if (!lead) return null;
    lead.status = status;
    this.save();
    return lead;
  }

  public deleteLead(id: string): boolean {
    const len = this.data.leads.length;
    this.data.leads = this.data.leads.filter((l) => l.id !== id);
    if (this.data.leads.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  // Admin Auth
  public getAdminEmail(): string {
    return this.data.admin.email || 'admin@callingdesk.co.uk';
  }

  public verifyAdminPassword(pass: string): boolean {
    if (!pass) return false;
    return verifyPassword(pass, this.data.admin.passwordHash);
  }

  public verifyAdmin(email: string, pass: string): boolean {
    const adminEmail = (this.data.admin.email || 'admin@callingdesk.co.uk').toLowerCase().trim();
    const matchesEmail = !email || email.toLowerCase().trim() === adminEmail;
    return matchesEmail && this.verifyAdminPassword(pass);
  }

  public updateAdminPassword(newPass: string): boolean {
    this.data.admin.passwordHash = hashPassword(newPass);
    this.save();
    return true;
  }

  public updateAdminEmail(newEmail: string): boolean {
    this.data.admin.email = newEmail.trim();
    this.save();
    return true;
  }

  // Stores
  public getStores(): StoreItem[] {
    return this.data.stores || [];
  }

  public getStore(id: string): StoreItem | undefined {
    return this.data.stores.find((s) => s.id === id);
  }

  public addStore(store: Omit<StoreItem, 'id' | 'createdAt'>): StoreItem {
    const id = `store-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newStore: StoreItem = {
      ...store,
      id,
      createdAt: new Date().toISOString(),
    };
    this.data.stores.unshift(newStore);
    this.save();
    return newStore;
  }

  public updateStore(id: string, updates: Partial<StoreItem>): StoreItem | null {
    const store = this.data.stores.find((s) => s.id === id);
    if (!store) return null;
    Object.assign(store, updates);
    this.save();
    return store;
  }

  public deleteStore(id: string): boolean {
    const len = this.data.stores.length;
    this.data.stores = this.data.stores.filter((s) => s.id !== id);
    if (this.data.stores.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  // Users & Staff
  public getUsers(): UserAccount[] {
    return this.data.users || [];
  }

  public getUser(id: string): UserAccount | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  public getUserByEmail(email: string): UserAccount | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
  }

  public addUser(user: Omit<UserAccount, 'id' | 'createdAt'>): UserAccount {
    const id = `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newUser: UserAccount = {
      ...user,
      passwordHash: isHashed(user.passwordHash) ? user.passwordHash : hashPassword(user.passwordHash),
      id,
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  public updateUser(id: string, updates: Partial<UserAccount>): UserAccount | null {
    const user = this.data.users.find((u) => u.id === id);
    if (!user) return null;
    if (updates.passwordHash && !isHashed(updates.passwordHash)) {
      updates = { ...updates, passwordHash: hashPassword(updates.passwordHash) };
    }
    Object.assign(user, updates);
    this.save();
    return user;
  }

  public deleteUser(id: string): boolean {
    const len = this.data.users.length;
    this.data.users = this.data.users.filter((u) => u.id !== id);
    if (this.data.users.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  public verifyUserLogin(email: string, pass: string): UserAccount | null {
    const cleanEmail = email.toLowerCase().trim();
    // Check in users array
    const matched = this.data.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (matched) {
      if (matched.status === 'Active' && verifyPassword(pass, matched.passwordHash)) {
        return matched;
      }
    }

    // Fallback: check admin credentials
    if (this.verifyAdmin(email, pass)) {
      return {
        id: 'user-admin-root',
        email: this.getAdminEmail(),
        passwordHash: this.data.admin.passwordHash,
        name: 'Super Admin',
        role: 'admin',
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
    }

    return null;
  }

  // Orders
  public getOrders(storeId?: string): OrderItem[] {
    const orders = this.data.orders || [];
    if (storeId) {
      return orders.filter((o) => o.storeId === storeId);
    }
    return orders;
  }

  public getOrder(id: string): OrderItem | undefined {
    return (this.data.orders || []).find((o) => o.id === id);
  }

  public addOrder(order: Omit<OrderItem, 'id' | 'createdAt'>): OrderItem {
    if (!this.data.orders) this.data.orders = [];
    const id = `ord-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newOrder: OrderItem = {
      ...order,
      id,
      createdAt: new Date().toISOString(),
    };
    this.data.orders.unshift(newOrder);
    this.save();
    return newOrder;
  }

  public updateOrder(id: string, updates: Partial<OrderItem>): OrderItem | null {
    if (!this.data.orders) return null;
    const order = this.data.orders.find((o) => o.id === id);
    if (!order) return null;
    Object.assign(order, updates);
    this.save();
    return order;
  }

  public deleteOrder(id: string): boolean {
    if (!this.data.orders) return false;
    const len = this.data.orders.length;
    this.data.orders = this.data.orders.filter((o) => o.id !== id);
    if (this.data.orders.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  // Menus & Call Scripts
  public getMenus(storeId?: string): MenuItem[] {
    const menus = this.data.menus || [];
    if (storeId) {
      return menus.filter((m) => m.storeId === storeId);
    }
    return menus;
  }

  public addMenuItem(item: Omit<MenuItem, 'id'>): MenuItem {
    if (!this.data.menus) this.data.menus = [];
    const id = `menu-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newItem: MenuItem = { ...item, id };
    this.data.menus.push(newItem);
    this.save();
    return newItem;
  }

  public updateMenuItem(id: string, updates: Partial<MenuItem>): MenuItem | null {
    if (!this.data.menus) return null;
    const item = this.data.menus.find((m) => m.id === id);
    if (!item) return null;
    Object.assign(item, updates);
    this.save();
    return item;
  }

  public deleteMenuItem(id: string): boolean {
    if (!this.data.menus) return false;
    const len = this.data.menus.length;
    this.data.menus = this.data.menus.filter((m) => m.id !== id);
    if (this.data.menus.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  // Customers
  public getCustomers(storeId?: string): CustomerRecord[] {
    const custs = this.data.customers || [];
    if (storeId) {
      return custs.filter((c) => c.storeId === storeId);
    }
    return custs;
  }

  public addCustomer(customer: Omit<CustomerRecord, 'id' | 'lastContactDate'>): CustomerRecord {
    if (!this.data.customers) this.data.customers = [];
    const id = `cust-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newCust: CustomerRecord = {
      ...customer,
      id,
      lastContactDate: new Date().toISOString(),
    };
    this.data.customers.unshift(newCust);
    this.save();
    return newCust;
  }

  public updateCustomer(id: string, updates: Partial<CustomerRecord>): CustomerRecord | null {
    if (!this.data.customers) return null;
    const cust = this.data.customers.find((c) => c.id === id);
    if (!cust) return null;
    Object.assign(cust, updates);
    this.save();
    return cust;
  }

  public deleteCustomer(id: string): boolean {
    if (!this.data.customers) return false;
    const len = this.data.customers.length;
    this.data.customers = this.data.customers.filter((c) => c.id !== id);
    if (this.data.customers.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  // Payments & Invoices
  public getPayments(storeId?: string): PaymentRecord[] {
    const pays = this.data.payments || [];
    if (storeId) {
      return pays.filter((p) => p.storeId === storeId);
    }
    return pays;
  }

  public addPayment(payment: Omit<PaymentRecord, 'id'>): PaymentRecord {
    if (!this.data.payments) this.data.payments = [];
    const id = `pay-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newPay: PaymentRecord = { ...payment, id };
    this.data.payments.unshift(newPay);
    this.save();
    return newPay;
  }

  public updatePayment(id: string, updates: Partial<PaymentRecord>): PaymentRecord | null {
    if (!this.data.payments) return null;
    const pay = this.data.payments.find((p) => p.id === id);
    if (!pay) return null;
    Object.assign(pay, updates);
    this.save();
    return pay;
  }

  public deletePayment(id: string): boolean {
    if (!this.data.payments) return false;
    const len = this.data.payments.length;
    this.data.payments = this.data.payments.filter((p) => p.id !== id);
    if (this.data.payments.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  // Promotions
  public getPromotions(storeId?: string): PromotionItem[] {
    const promos = this.data.promotions || [];
    if (storeId) {
      return promos.filter((pr) => pr.storeId === storeId);
    }
    return promos;
  }

  public addPromotion(promo: Omit<PromotionItem, 'id'>): PromotionItem {
    if (!this.data.promotions) this.data.promotions = [];
    const id = `promo-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newPromo: PromotionItem = { ...promo, id };
    this.data.promotions.push(newPromo);
    this.save();
    return newPromo;
  }

  public updatePromotion(id: string, updates: Partial<PromotionItem>): PromotionItem | null {
    if (!this.data.promotions) return null;
    const promo = this.data.promotions.find((pr) => pr.id === id);
    if (!promo) return null;
    Object.assign(promo, updates);
    this.save();
    return promo;
  }

  public deletePromotion(id: string): boolean {
    if (!this.data.promotions) return false;
    const len = this.data.promotions.length;
    this.data.promotions = this.data.promotions.filter((pr) => pr.id !== id);
    if (this.data.promotions.length !== len) {
      this.save();
      return true;
    }
    return false;
  }

  // Navbar Management
  public getNavbar(): NavbarConfig {
    if (!this.data.navbar) {
      this.data.navbar = INITIAL_NAVBAR;
      this.save();
    }
    return this.data.navbar;
  }

  public setNavbar(config: NavbarConfig): NavbarConfig {
    this.data.navbar = config;
    this.save();
    return this.data.navbar;
  }

  public resetNavbar(): NavbarConfig {
    const restored: NavbarConfig = JSON.parse(JSON.stringify(INITIAL_NAVBAR));
    this.data.navbar = restored;
    this.save();
    return restored;
  }
}

/* ---------- Per-request instance ---------- */

const current = new AsyncLocalStorage<Database>();
let lastReadSnapshot: Database | null = null;

/** Run `fn` with `instance` as the request's database (see tx.ts / middleware.ts). */
export function runWithDb<T>(instance: Database, fn: () => T): T {
  return current.run(instance, fn);
}

/** Read-only fallback for page rendering that continues after the middleware returns (streaming). */
export function setReadSnapshot(instance: Database) {
  lastReadSnapshot = instance;
}

/** `db.getX()` resolves to the current request's Database. */
export const db: Database = new Proxy({} as Database, {
  get(_target, prop) {
    const instance = current.getStore() ?? lastReadSnapshot;
    if (!instance) throw new Error('Database not loaded for this request');
    const value = (instance as any)[prop];
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});
