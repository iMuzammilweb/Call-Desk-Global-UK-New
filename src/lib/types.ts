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
  status: string;
}

export interface PackageEnquiry {
  id: string;
  fullName: string;
  companyName?: string;
  email: string;
  phone?: string;
  selectedPackage: string;
  message?: string;
  createdAt: string;
  status: string;
}

export interface DemoBooking {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone?: string;
  preferredDate?: string;
  preferredTime?: string;
  numberOfEmployees?: string;
  serviceRequired: string;
  message?: string;
  createdAt: string;
  status: string;
}

export interface ReferralEnquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  referredBusinessName: string;
  referredBusinessEmail?: string;
  message?: string;
  createdAt: string;
  status: string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  companyName?: string;
  email: string;
  phone?: string;
  serviceInterestedIn?: string;
  message: string;
  createdAt: string;
  status: string;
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
  orderCount?: number;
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

export type ActivePage =
  | 'home'
  | 'about'
  | 'services'
  | 'brands'
  | 'packages'
  | 'refer'
  | 'contact'
  | 'demo'
  | 'schedule-demo'
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'admin'
  | 'store-portal';

export type NavItemTargetType = 'page' | 'external' | 'section';
export type NavRoleVisibility = 'all' | 'guest' | 'authenticated' | 'admin' | 'staff' | 'store';

export interface SubMenuItem {
  id: string;
  label: string;
  description?: string;
  targetType: NavItemTargetType;
  page?: ActivePage;
  externalUrl?: string;
  sectionId?: string;
  icon?: string;
  enabled: boolean;
  order: number;
  roles?: NavRoleVisibility[];
  badge?: string;
  openInNewTab?: boolean;
}

export interface NavMenuItem {
  id: string;
  label: string;
  targetType: NavItemTargetType;
  page?: ActivePage;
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


