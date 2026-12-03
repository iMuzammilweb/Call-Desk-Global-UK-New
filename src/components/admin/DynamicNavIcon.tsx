import React from 'react';
import {
  Home,
  Info,
  PhoneCall,
  Phone,
  Layers,
  Gift,
  Mail,
  Store,
  Headphones,
  ShoppingBag,
  Target,
  Shield,
  ShieldCheck,
  Sparkles,
  Users,
  Globe,
  FileText,
  Calendar,
  Star,
  Flame,
  HelpCircle,
  CheckCircle,
  Briefcase,
  Award,
  Zap,
  Compass,
  Navigation,
  Settings,
  Sliders,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Circle,
  type LucideProps,
} from 'lucide-react';

export const AVAILABLE_NAV_ICONS = [
  { name: 'Home', label: 'Home', component: Home },
  { name: 'Info', label: 'Information / About', component: Info },
  { name: 'PhoneCall', label: 'Phone Call', component: PhoneCall },
  { name: 'Phone', label: 'Telephone', component: Phone },
  { name: 'Layers', label: 'Packages / Layers', component: Layers },
  { name: 'Gift', label: 'Gift / Rewards', component: Gift },
  { name: 'Mail', label: 'Mail / Contact', component: Mail },
  { name: 'Store', label: 'Store / Merchant', component: Store },
  { name: 'Headphones', label: 'Customer Support 24/7', component: Headphones },
  { name: 'ShoppingBag', label: 'Orders / EPOS', component: ShoppingBag },
  { name: 'Target', label: 'Target / Leads', component: Target },
  { name: 'Shield', label: 'Shield / Security', component: Shield },
  { name: 'ShieldCheck', label: 'Verified Shield', component: ShieldCheck },
  { name: 'Sparkles', label: 'Sparkles / Premium', component: Sparkles },
  { name: 'Users', label: 'Team / Clients', component: Users },
  { name: 'Globe', label: 'Global / Website', component: Globe },
  { name: 'FileText', label: 'Document / Content', component: FileText },
  { name: 'Calendar', label: 'Calendar / Bookings', component: Calendar },
  { name: 'Star', label: 'Star / Featured', component: Star },
  { name: 'Flame', label: 'Trending / Hot', component: Flame },
  { name: 'HelpCircle', label: 'Help / FAQs', component: HelpCircle },
  { name: 'CheckCircle', label: 'Check / Verified', component: CheckCircle },
  { name: 'Briefcase', label: 'Business / Portfolio', component: Briefcase },
  { name: 'Award', label: 'Award / Excellence', component: Award },
  { name: 'Zap', label: 'Lightning / Fast', component: Zap },
  { name: 'Compass', label: 'Compass / Explore', component: Compass },
  { name: 'Navigation', label: 'Navigation', component: Navigation },
  { name: 'Settings', label: 'Settings', component: Settings },
  { name: 'Sliders', label: 'Control / Sliders', component: Sliders },
  { name: 'ExternalLink', label: 'External Link', component: ExternalLink },
] as const;

export type NavIconName = typeof AVAILABLE_NAV_ICONS[number]['name'] | string;

interface DynamicNavIconProps extends LucideProps {
  name?: string;
  fallback?: React.ComponentType<LucideProps>;
}

export const DynamicNavIcon: React.FC<DynamicNavIconProps> = ({
  name,
  fallback: FallbackComponent = Circle,
  ...props
}) => {
  if (!name) return null;

  const found = AVAILABLE_NAV_ICONS.find(
    (item) => item.name.toLowerCase() === name.toLowerCase()
  );

  if (found) {
    const IconComp = found.component;
    return <IconComp {...props} />;
  }

  return <FallbackComponent {...props} />;
};
