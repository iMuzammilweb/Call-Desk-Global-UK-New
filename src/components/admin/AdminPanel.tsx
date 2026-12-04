import React, { useState, useEffect } from 'react';
import type {
  PackageItem,
  ServiceItem,
  IndustryItem,
  BrandItem,
  WebsiteContent,
  SocialLinks,
  PackageEnquiry,
  DemoBooking,
  ReferralEnquiry,
  ContactMessage,
  NavbarConfig,
} from '../../lib/types';
import {
  ShieldCheck,
  Package,
  Layers,
  Building,
  Users,
  FileText,
  Inbox,
  LogOut,
  Plus,
  Trash2,
  Check,
  X,
  Save,
  Download,
  Search,
  Lock,
  Key,
  Eye,
  EyeOff,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Copy,
  CheckCircle2,
  AlertCircle,
  PhoneCall,
  Globe,
  Settings,
  ExternalLink,
  Share2,
  Navigation,
  Menu as MenuIcon,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import {
  SocialPlatformIcon,
  SUPPORTED_SOCIAL_PLATFORMS,
  getActiveSocialList,
  SocialMediaBar,
  formatSocialUrl,
} from './SocialIcons';
import { NavbarManagement } from './NavbarManagement';
import { adminFetch, getAdminToken, setAdminToken } from '../../lib/adminFetch';

const authInput =
  'w-full rounded-xl border border-white/10 bg-[#041716] px-4 py-3 text-white outline-none transition placeholder:text-[#5f7876] focus:border-[#12b39a]';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  packages: PackageItem[];
  services: ServiceItem[];
  industries: IndustryItem[];
  brands: BrandItem[];
  content: WebsiteContent;
  packageEnquiries: PackageEnquiry[];
  demoBookings: DemoBooking[];
  referralEnquiries: ReferralEnquiry[];
  contactMessages: ContactMessage[];
  onUpdatePackages: (newPackages: PackageItem[]) => Promise<void>;
  onUpdateServices: (newServices: ServiceItem[]) => Promise<void>;
  onUpdateIndustries: (newIndustries: IndustryItem[]) => Promise<void>;
  onUpdateBrands: (newBrands: BrandItem[]) => Promise<void>;
  onUpdateContent: (newContent: WebsiteContent) => Promise<void>;
  onUpdateLeadStatus: (type: string, id: string, status: string) => Promise<void>;
  onRefreshData?: () => Promise<void>;
  navbarConfig?: NavbarConfig;
  onUpdateNavbar?: (newConfig: NavbarConfig) => Promise<boolean>;
  onResetNavbar?: () => Promise<boolean>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  packages,
  services,
  industries,
  brands,
  content,
  packageEnquiries,
  demoBookings,
  referralEnquiries,
  contactMessages,
  onUpdatePackages,
  onUpdateServices,
  onUpdateIndustries,
  onUpdateBrands,
  onUpdateContent,
  onUpdateLeadStatus,
  onRefreshData,
  navbarConfig,
  onUpdateNavbar,
  onResetNavbar,
}) => {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAdminToken()));

  // Signed-out by the server (expired / invalid token): return to the login screen.
  useEffect(() => {
    const onExpired = () => {
      setIsAuthenticated(false);
      setAuthError('Your session has expired. Please sign in again.');
    };
    window.addEventListener('admin:session-expired', onExpired);
    return () => window.removeEventListener('admin:session-expired', onExpired);
  }, []);
  const [password, setPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Active Tab inside Admin
  const [activeTab, setActiveTab] = useState<
    'overview' | 'navbar' | 'packages' | 'services' | 'industries' | 'brands' | 'content' | 'socials' | 'security'
  >('overview');

  // Content sub-tab for granular editing
  const [contentSubTab, setContentSubTab] = useState<
    'hero' | 'challenges' | 'solution' | 'whyUs' | 'howItWorks' | 'contact'
  >('hero');

  // Local editing states
  const [localPackages, setLocalPackages] = useState<PackageItem[]>(packages);
  const [localServices, setLocalServices] = useState<ServiceItem[]>(services);
  const [localIndustries, setLocalIndustries] = useState<IndustryItem[]>(industries);
  const [localBrands, setLocalBrands] = useState<BrandItem[]>(brands);
  const [localContent, setLocalContent] = useState<WebsiteContent>(content);
  const [localNavbarConfig, setLocalNavbarConfig] = useState<NavbarConfig | null>(navbarConfig || null);

  useEffect(() => {
    if (navbarConfig) {
      setLocalNavbarConfig(navbarConfig);
    } else if (isOpen) {
      adminFetch('/api/navbar')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.navbar) setLocalNavbarConfig(data.navbar);
        })
        .catch(() => {});
    }
  }, [navbarConfig, isOpen]);

  const handleNavbarUpdate = async (newConfig: NavbarConfig): Promise<boolean> => {
    try {
      const res = await adminFetch('/api/navbar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig),
      });
      if (res.ok) {
        const data = await res.json();
        const saved = data.navbar || newConfig;
        setLocalNavbarConfig(saved);
        if (onUpdateNavbar) {
          await onUpdateNavbar(saved);
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to update navbar:', err);
      return false;
    }
  };

  const handleNavbarReset = async (): Promise<boolean> => {
    try {
      const res = await adminFetch('/api/navbar/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        const restored = data.navbar;
        setLocalNavbarConfig(restored);
        if (onResetNavbar) {
          await onResetNavbar();
        } else if (onUpdateNavbar) {
          await onUpdateNavbar(restored);
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to reset navbar:', err);
      return false;
    }
  };

  // Status message
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Admin Password & Security state
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordChangeStatus, setPasswordChangeStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Admin Email state
  const [adminEmail, setAdminEmail] = useState('admin@callingdesk.co.uk');
  const [adminEmailStatus, setAdminEmailStatus] = useState<string | null>(null);

  // Sync props when opening or receiving fresh data
  useEffect(() => {
    setLocalPackages(packages);
    setLocalServices(services);
    setLocalIndustries(industries);
    setLocalBrands(brands);
    setLocalContent(content);
  }, [packages, services, industries, brands, content, isOpen]);

  // Fetch admin profile when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      adminFetch('/api/admin/profile')
        .then((res) => res.json())
        .then((data) => {
          if (data.email) setAdminEmail(data.email);
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  if (!isOpen) return null;

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.token) {
        setAdminToken(data.token);
        setPassword('');
        setIsAuthenticated(true);
        setAuthError('');
        if (onRefreshData) await onRefreshData();
      } else {
        setAuthError(data.error || 'Invalid credentials.');
      }
    } catch {
      setAuthError('Connection error. Please try again.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Trigger Save Helper
  const triggerFeedback = (msg: string) => {
    setSaveStatus(msg);
    setTimeout(() => setSaveStatus(null), 3500);
  };

  // Password Change Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPasswordInput) {
      setPasswordChangeStatus({ type: 'error', message: 'Current password is required.' });
      return;
    }
    if (!newPasswordInput || newPasswordInput.length < 10) {
      setPasswordChangeStatus({
        type: 'error',
        message: 'New password must be at least 10 characters long.',
      });
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setPasswordChangeStatus({
        type: 'error',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    setIsChangingPassword(true);
    setPasswordChangeStatus(null);
    try {
      const res = await adminFetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordChangeStatus({
          type: 'success',
          message: 'Admin password changed successfully and saved to persistent database!',
        });
        setCurrentPasswordInput('');
        setNewPasswordInput('');
        setConfirmPasswordInput('');
        triggerFeedback('Admin password updated successfully!');
      } else {
        setPasswordChangeStatus({
          type: 'error',
          message: data.error || 'Failed to change password. Please verify current password.',
        });
      }
    } catch {
      setPasswordChangeStatus({
        type: 'error',
        message: 'Network error occurred while attempting to change password.',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Admin Email Update Handler
  const handleUpdateAdminEmail = async () => {
    if (!adminEmail.includes('@')) {
      setAdminEmailStatus('Please enter a valid email address.');
      return;
    }
    try {
      const res = await adminFetch('/api/admin/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminEmailStatus('Admin email updated successfully!');
        triggerFeedback('Admin contact email updated.');
        setTimeout(() => setAdminEmailStatus(null), 3000);
      }
    } catch {
      setAdminEmailStatus('Failed to update email.');
    }
  };

  // ==================== BRAND CLIENT CRUD ====================
  const handleAddBrand = () => {
    const newBrand: BrandItem = {
      id: `brand-${Date.now()}`,
      name: 'New Client Partner',
      logoText: 'CLIENT',
      logoUrl: '',
      enabled: true,
      order: localBrands.length + 1,
    };
    setLocalBrands([...localBrands, newBrand]);
    triggerFeedback('New client added! Remember to click "Save Brands".');
  };

  const handleDeleteBrand = (id: string) => {
    setLocalBrands(localBrands.filter((b) => b.id !== id));
    triggerFeedback('Client removed. Click "Save Brands" to persist.');
  };

  const handleMoveBrand = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= localBrands.length) return;
    const items = [...localBrands];
    const [moved] = items.splice(index, 1);
    items.splice(targetIndex, 0, moved);
    const reordered = items.map((item, idx) => ({ ...item, order: idx + 1 }));
    setLocalBrands(reordered);
  };

  const handleSaveBrands = async () => {
    await onUpdateBrands(localBrands);
    triggerFeedback('Client brands updated successfully in persistent database!');
  };

  // Preset Global Brands Helper
  const handleAddPresetGlobalBrands = () => {
    const presets: BrandItem[] = [
      {
        id: `brand-${Date.now()}-1`,
        name: 'Fuelled Chicken',
        logoText: 'FUELLED CHICKEN',
        logoUrl: '',
        enabled: true,
        order: localBrands.length + 1,
      },
      {
        id: `brand-${Date.now()}-2`,
        name: 'Dixons Milk Ice',
        logoText: 'DIXONS MILK ICE',
        logoUrl: '',
        enabled: true,
        order: localBrands.length + 2,
      },
      {
        id: `brand-${Date.now()}-3`,
        name: 'Amaans Grill House',
        logoText: 'AMAANS GRILL HOUSE',
        logoUrl: 'https://www.amaansgrillhouse.co.uk/img/logo/logo-nav.png?t=1789399263',
        enabled: true,
        order: localBrands.length + 3,
      },
    ];
    setLocalBrands([...localBrands, ...presets]);
    triggerFeedback('Added premier Global partner brand presets! Click "Save Brands".');
  };

  // ==================== PACKAGES CRUD ====================
  const handleSavePackages = async () => {
    await onUpdatePackages(localPackages);
    triggerFeedback('Packages updated successfully in persistent database!');
  };

  const handleAddPackage = () => {
    const newPkg: PackageItem = {
      id: `pkg-${Date.now()}`,
      name: 'NEW BESPOKE PACKAGE',
      subtitle: 'Customized Reception Solution',
      tagline: 'Tailored call handling and dedicated receptionist coverage.',
      isFeatured: false,
      enabled: true,
      order: localPackages.length + 1,
      pricingType: 'none',
      price: '',
      ctaText: 'REQUEST CONSULTATION',
      buttonText: 'ENQUIRE NOW',
      badge: 'CUSTOM',
      styleVariant: 'white',
      features: [
        { id: `f-${Date.now()}-1`, text: '24/7 Telephone Answering', enabled: true },
        { id: `f-${Date.now()}-2`, text: 'Dedicated Account Manager', enabled: true },
        { id: `f-${Date.now()}-3`, text: 'Instant Email & SMS Notifications', enabled: true },
      ],
    };
    setLocalPackages([...localPackages, newPkg]);
    triggerFeedback('New package created! Edit fields and click "Save All Packages".');
  };

  const handleDeletePackage = (id: string) => {
    if (localPackages.length <= 1) {
      alert('You must have at least one package.');
      return;
    }
    setLocalPackages(localPackages.filter((p) => p.id !== id));
    triggerFeedback('Package removed. Click "Save All Packages" to persist.');
  };

  const handleDuplicatePackage = (pkg: PackageItem) => {
    const duplicated: PackageItem = {
      ...pkg,
      id: `pkg-${Date.now()}`,
      name: `${pkg.name} (COPY)`,
      isFeatured: false,
      order: localPackages.length + 1,
      features: pkg.features.map((f, i) => ({ ...f, id: `f-${Date.now()}-${i}` })),
    };
    setLocalPackages([...localPackages, duplicated]);
    triggerFeedback('Package duplicated! Click "Save All Packages" to persist.');
  };

  const handleToggleFeatured = (pkgId: string) => {
    const updated = localPackages.map((p) => ({
      ...p,
      isFeatured: p.id === pkgId,
    }));
    setLocalPackages(updated);
  };

  const handleAddFeatureToPackage = (pkgId: string, featureText: string) => {
    if (!featureText.trim()) return;
    setLocalPackages(
      localPackages.map((p) => {
        if (p.id === pkgId) {
          return {
            ...p,
            features: [
              ...p.features,
              { id: `feat_${Date.now()}`, text: featureText.trim(), enabled: true },
            ],
          };
        }
        return p;
      })
    );
  };

  const handleRemoveFeatureFromPackage = (pkgId: string, featId: string) => {
    setLocalPackages(
      localPackages.map((p) => {
        if (p.id === pkgId) {
          return {
            ...p,
            features: p.features.filter((f) => f.id !== featId),
          };
        }
        return p;
      })
    );
  };

  // ==================== SERVICES CRUD ====================
  const handleSaveServices = async () => {
    await onUpdateServices(localServices);
    triggerFeedback('Services saved successfully!');
  };

  const handleAddService = () => {
    const newSvc: ServiceItem = {
      id: `svc-${Date.now()}`,
      name: 'New Telephony Service',
      shortDescription: 'Professional corporate communication and live telephone handling.',
      fullDescription:
        'Comprehensive live telephony support, call dispatching, and CRM integration tailored for modern global businesses.',
      buttonText: 'LEARN MORE',
      icon: 'PhoneCall',
      enabled: true,
      order: localServices.length + 1,
    };
    setLocalServices([...localServices, newSvc]);
    triggerFeedback('New service added! Click "Save All Services" to persist.');
  };

  const handleDeleteService = (id: string) => {
    setLocalServices(localServices.filter((s) => s.id !== id));
    triggerFeedback('Service removed. Click "Save All Services" to persist.');
  };

  // ==================== INDUSTRIES CRUD ====================
  const handleSaveIndustries = async () => {
    await onUpdateIndustries(localIndustries);
    triggerFeedback('Industries saved successfully!');
  };

  const handleAddIndustry = () => {
    const newInd: IndustryItem = {
      id: `ind-${Date.now()}`,
      name: 'New Industry Sector',
      description: 'Specialized telephony handling and call triage for this sector.',
      icon: 'Building',
      enabled: true,
      order: localIndustries.length + 1,
    };
    setLocalIndustries([...localIndustries, newInd]);
    triggerFeedback('New industry sector added! Click "Save Industries".');
  };

  const handleDeleteIndustry = (id: string) => {
    setLocalIndustries(localIndustries.filter((i) => i.id !== id));
    triggerFeedback('Industry removed. Click "Save Industries".');
  };

  // ==================== CONTENT & SOCIALS CRUD ====================
  const handleSaveContent = async () => {
    await onUpdateContent(localContent);
    triggerFeedback('Website content and all details saved to database!');
  };

  const handleUpdateSocialLink = (platform: keyof SocialLinks, value: string) => {
    const currentSocialLinks =
      localContent.contactInfo?.socialLinks || localContent.socialLinks || {};
    const updatedSocialLinks: SocialLinks = {
      ...currentSocialLinks,
      [platform]: value,
    };

    const platformNameMap: Record<keyof SocialLinks, string> = {
      instagram: 'Instagram',
      whatsapp: 'WhatsApp',
      facebook: 'Facebook',
      linkedin: 'LinkedIn',
    };

    const updatedSocialsArray = Object.entries(updatedSocialLinks)
      .filter(([_, url]) => url && url.trim().length > 0)
      .map(([plat, url]) => ({
        platform: platformNameMap[plat as keyof SocialLinks] || plat,
        url: url.trim(),
      }));

    setLocalContent({
      ...localContent,
      socialLinks: updatedSocialLinks,
      contactInfo: {
        ...localContent.contactInfo,
        socialLinks: updatedSocialLinks,
        socials: updatedSocialsArray,
      },
    });
  };

  const handleSaveSocials = async () => {
    await onUpdateContent(localContent);
    triggerFeedback('Social media links saved to database! Website icons updated.');
  };

  // Export Leads to CSV
  const exportLeadsToCSV = () => {
    const rows = [
      ['Type', 'Name', 'Company', 'Email', 'Phone', 'Details / Package', 'Date', 'Status'],
      ...packageEnquiries.map((p) => [
        'Package Enquiry',
        p.fullName,
        p.companyName || '',
        p.email,
        p.phone || '',
        p.selectedPackage,
        p.createdAt,
        p.status,
      ]),
      ...demoBookings.map((d) => [
        'Demo Request',
        d.fullName,
        d.companyName,
        d.email,
        d.phone || '',
        `${d.serviceRequired} (${d.preferredDate || 'No date'} ${d.preferredTime})`,
        d.createdAt,
        d.status,
      ]),
      ...referralEnquiries.map((r) => [
        'Referral',
        r.name,
        r.companyName || '',
        r.email,
        r.phone || '',
        `Referred: ${r.referredBusinessName} (${r.referredBusinessEmail || ''})`,
        r.createdAt,
        r.status,
      ]),
      ...contactMessages.map((c) => [
        'Contact Message',
        c.fullName,
        c.companyName || '',
        c.email,
        c.phone || '',
        c.serviceInterestedIn || '',
        c.createdAt,
        c.status,
      ]),
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      rows.map((e) => e.map((val) => `"${val}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `calling_desk_uk_leads_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const NAV: { id: typeof activeTab; label: string; hint: string; icon: typeof Inbox; count?: number }[] = [
    { id: 'overview', label: 'Overview & Leads', hint: 'Enquiries, demo bookings, referrals and messages', icon: Inbox },
    { id: 'navbar', label: 'Navbar Management', hint: 'Header menu, links and buttons', icon: Navigation },
    { id: 'content', label: 'Website Content', hint: 'Headings, section copy and contact details', icon: FileText },
    { id: 'packages', label: 'Packages', hint: 'Pricing plans shown on the website', icon: Package },
    { id: 'services', label: 'Services', hint: 'Services and their descriptions', icon: Layers },
    { id: 'industries', label: 'Industries', hint: 'Industries you work with', icon: Building },
    { id: 'brands', label: 'Client Branding', hint: 'Client names and logos', icon: Users, count: localBrands.length },
    { id: 'socials', label: 'Social Media Links', hint: 'Social icons in the header and footer', icon: Share2 },
    { id: 'security', label: 'Admin Password', hint: 'Sign-in password and admin email', icon: Key },
  ];
  const activeNav = NAV.find((n) => n.id === activeTab) || NAV[0];
  const openTab = (id: typeof activeTab) => {
    setActiveTab(id);
    setNavOpen(false);
    window.scrollTo({ top: 0 });
  };

  /* ---------------- Sign in ---------------- */
  if (!isAuthenticated) {
    return (
      <div className="admin-shell relative grid min-h-dvh place-items-center overflow-hidden px-5 py-12">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 size-[560px] rounded-full bg-[#12b39a]/20 blur-[140px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-40 size-[480px] rounded-full bg-[#65a30d]/15 blur-[140px]" />
        <div className="relative w-full max-w-md">
          <button type="button" onClick={onClose} className="mb-8 inline-flex items-center gap-2 text-sm text-[#9ab2af] hover:text-white">
            <ArrowLeft className="size-4" /> Back to website
          </button>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur-xl sm:p-10">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#12b39a]/15 text-[#5eead4]">
              <ShieldCheck className="size-5" />
            </span>
            <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white">Website Admin</h1>
            <p className="mt-2 text-[#9ab2af]">Sign in to manage packages, services, clients and website content.</p>

            {authError && (
              <div role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-[#c9d9d7]">
                  Email address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className={authInput}
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-[#c9d9d7]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${authInput} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((s) => !s)}
                    className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[#9ab2af] hover:text-white"
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={isAuthLoading || !loginEmail || !password}
                className="portal-button inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base"
              >
                {isAuthLoading && <Loader2 className="size-4 animate-spin" />} Sign in
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-[#9ab2af]">
              Looking for your orders?{' '}
              <a href="/portal" className="font-medium text-[#5eead4] hover:underline">
                Go to the Client Portal
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- Console ---------------- */
  return (
    <div className="admin-shell flex min-h-dvh">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-[#071a1a] transition-transform duration-300 lg:translate-x-0 ${
          navOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between px-6">
          <a href="/" className="font-semibold tracking-tight text-white">
            callingdesk <span className="text-[#5eead4]">global</span>
          </a>
          <button type="button" className="rounded-lg p-2 text-[#9ab2af] hover:bg-white/5 lg:hidden" onClick={() => setNavOpen(false)} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <div className="mx-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5eead4]">Website admin</p>
          <p className="mt-1 truncate font-semibold text-white">Super Admin</p>
          <p className="truncate text-sm text-[#9ab2af]">{adminEmail}</p>
        </div>
        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Admin">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => openTab(n.id)}
              aria-current={activeTab === n.id ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeTab === n.id ? 'bg-[#12b39a] text-[#022c26]' : 'text-[#c9d9d7] hover:bg-white/5 hover:text-white'
              }`}
            >
              <n.icon className="size-[18px] shrink-0" />
              <span className="flex-1">{n.label}</span>
              {n.count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    activeTab === n.id ? 'bg-[#022c26]/15 text-[#022c26]' : 'bg-white/5 text-[#9ab2af]'
                  }`}
                >
                  {n.count}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <a href="/portal" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-[#c9d9d7] hover:bg-white/5 hover:text-white">
            <Settings className="size-[18px]" /> Client portal
          </a>
          <button type="button" onClick={onClose} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm text-[#c9d9d7] hover:bg-white/5 hover:text-white">
            <ArrowLeft className="size-[18px]" /> Back to website
          </button>
          <button
            type="button"
            onClick={() => {
              setAdminToken(null);
              setIsAuthenticated(false);
              setNavOpen(false);
            }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm text-[#fca5a5] hover:bg-red-500/10"
          >
            <LogOut className="size-[18px]" /> Sign out
          </button>
        </div>
      </aside>
      {navOpen && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setNavOpen(false)} />}

      <div className="min-w-0 flex-1 lg:pl-72">
        <header className="sticky top-0 z-20 flex h-20 items-center gap-3 border-b border-white/10 bg-[#051c1c]/85 px-5 backdrop-blur-xl sm:gap-4 sm:px-8">
          <button type="button" className="rounded-lg p-2 text-[#c9d9d7] hover:bg-white/5 lg:hidden" onClick={() => setNavOpen(true)} aria-label="Open menu">
            <MenuIcon className="size-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-white sm:text-xl">{activeNav.label}</h1>
            <p className="hidden truncate text-sm text-[#9ab2af] sm:block">{activeNav.hint}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {saveStatus && (
              <div role="status" className="hidden items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 md:flex">
                <Check className="size-3.5" />
                <span className="max-w-[260px] truncate">{saveStatus}</span>
              </div>
            )}
            {onRefreshData && (
              <button
                type="button"
                onClick={async () => {
                  await onRefreshData();
                  triggerFeedback('Data reloaded from database!');
                }}
                className="grid size-10 place-items-center rounded-full border border-white/10 text-[#c9d9d7] transition hover:border-white/25 hover:text-white"
                title="Reload data"
                aria-label="Reload data"
              >
                <RefreshCw className="size-4" />
              </button>
            )}
            <a
              href="/"
              target="_blank"
              rel="noopener"
              className="hidden items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-[#c9d9d7] transition hover:border-white/30 hover:text-white sm:inline-flex"
            >
              View website <ExternalLink className="size-3.5" />
            </a>
          </div>
        </header>
        {saveStatus && (
          <div role="status" className="fixed inset-x-4 bottom-4 z-50 flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-[#072322] px-4 py-3 text-sm font-semibold text-emerald-300 shadow-2xl md:hidden">
            <Check className="size-4 shrink-0" />
            <span>{saveStatus}</span>
          </div>
        )}
        <main className="mx-auto max-w-[1200px] p-5 sm:p-8">
          <div>
              {/* ============================================================ */}
              {/* TAB: NAVBAR & HEADER MANAGEMENT */}
              {/* ============================================================ */}
              {activeTab === 'navbar' && (
                localNavbarConfig ? (
                  <NavbarManagement
                    navbarConfig={localNavbarConfig}
                    onUpdateNavbar={handleNavbarUpdate}
                    onResetNavbar={handleNavbarReset}
                  />
                ) : (
                  <div className="p-16 text-center text-neutral-400">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#5eead4] mb-3" />
                    <p className="text-sm font-semibold">Loading Navigation Configuration...</p>
                  </div>
                )
              )}

              {/* ============================================================ */}
              {/* TAB 1: OVERVIEW & INBOUND LEADS */}
              {/* ============================================================ */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Top Stats */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl bg-[#072322] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Package Enquiries
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {packageEnquiries.length}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#072322] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Demo Requests
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {demoBookings.length}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#072322] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Partner Referrals
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {referralEnquiries.length}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#072322] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Contact Inquiries
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {contactMessages.length}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Export */}
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#072322] border border-neutral-800">
                    <div className="flex items-center gap-2 text-xs text-neutral-300">
                      <Download className="w-4 h-4 text-[#5eead4]" />
                      <span>Export all customer leads to Excel / CSV format:</span>
                    </div>
                    <button
                      onClick={exportLeadsToCSV}
                      className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <Download className="w-4 h-4" />
                      <span>DOWNLOAD LEADS CSV</span>
                    </button>
                  </div>

                  {/* Recent Demo Requests */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold uppercase text-[#5eead4] tracking-wider">
                      Recent Executive Demo Bookings ({demoBookings.length})
                    </h3>
                    <div className="rounded-2xl border border-neutral-800 overflow-hidden bg-[#061e1e]">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#092726] text-neutral-400 uppercase font-semibold border-b border-neutral-800">
                            <tr>
                              <th className="p-3.5">Executive</th>
                              <th className="p-3.5">Company</th>
                              <th className="p-3.5">Contact Details</th>
                              <th className="p-3.5">Date & Time</th>
                              <th className="p-3.5">Service Requested</th>
                              <th className="p-3.5">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-800/60">
                            {demoBookings.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="p-6 text-center text-neutral-500">
                                  No demo bookings received yet.
                                </td>
                              </tr>
                            ) : (
                              demoBookings.map((b) => (
                                <tr key={b.id} className="hover:bg-[#082524]">
                                  <td className="p-3.5 font-bold text-white">{b.fullName}</td>
                                  <td className="p-3.5 text-neutral-300">{b.companyName}</td>
                                  <td className="p-3.5 text-neutral-300">
                                    <div>{b.email}</div>
                                    <div className="text-neutral-500 text-[11px]">{b.phone}</div>
                                  </td>
                                  <td className="p-3.5 text-neutral-300">
                                    <div>{b.preferredDate || 'Flexible'}</div>
                                    <div className="text-neutral-500 text-[11px]">
                                      {b.preferredTime}
                                    </div>
                                  </td>
                                  <td className="p-3.5 text-[#5eead4] font-medium">
                                    {b.serviceRequired}
                                  </td>
                                  <td className="p-3.5">
                                    <select
                                      value={b.status}
                                      onChange={(e) =>
                                        onUpdateLeadStatus('demo_request', b.id, e.target.value)
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#0c2e2d] border border-neutral-700 text-xs text-white focus:outline-none"
                                    >
                                      <option value="New">New</option>
                                      <option value="Contacted">Contacted</option>
                                      <option value="Confirmed">Confirmed</option>
                                      <option value="Completed">Completed</option>
                                    </select>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Recent Package Enquiries */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold uppercase text-[#5eead4] tracking-wider">
                      Recent Package Inquiries ({packageEnquiries.length})
                    </h3>
                    <div className="rounded-2xl border border-neutral-800 overflow-hidden bg-[#061e1e]">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#092726] text-neutral-400 uppercase font-semibold border-b border-neutral-800">
                            <tr>
                              <th className="p-3.5">Name</th>
                              <th className="p-3.5">Company</th>
                              <th className="p-3.5">Contact</th>
                              <th className="p-3.5">Package</th>
                              <th className="p-3.5">Date</th>
                              <th className="p-3.5">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-800/60">
                            {packageEnquiries.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="p-6 text-center text-neutral-500">
                                  No package enquiries received yet.
                                </td>
                              </tr>
                            ) : (
                              packageEnquiries.map((p) => (
                                <tr key={p.id} className="hover:bg-[#082524]">
                                  <td className="p-3.5 font-bold text-white">{p.fullName}</td>
                                  <td className="p-3.5 text-neutral-300">
                                    {p.companyName || 'Private'}
                                  </td>
                                  <td className="p-3.5 text-neutral-300">
                                    <div>{p.email}</div>
                                    <div className="text-neutral-500 text-[11px]">{p.phone}</div>
                                  </td>
                                  <td className="p-3.5 text-[#5eead4] font-semibold">
                                    {p.selectedPackage}
                                  </td>
                                  <td className="p-3.5 text-neutral-400">
                                    {new Date(p.createdAt).toLocaleDateString()}
                                  </td>
                                  <td className="p-3.5">
                                    <select
                                      value={p.status}
                                      onChange={(e) =>
                                        onUpdateLeadStatus('package_enquiry', p.id, e.target.value)
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#0c2e2d] border border-neutral-700 text-xs text-white focus:outline-none"
                                    >
                                      <option value="New">New</option>
                                      <option value="Quoted">Quoted</option>
                                      <option value="Closed">Closed</option>
                                    </select>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 2: ALL DETAILS & WEBSITE CONTENT (Sari Details Change Krny Ka Option) */}
              {/* ============================================================ */}
              {activeTab === 'content' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold uppercase text-white font-display">
                        ALL WEBSITE DETAILS & SECTION COPY
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Change all text, headings, challenges, solution benefits, steps, and corporate details across the entire site.
                      </p>
                    </div>
                    <button
                      onClick={handleSaveContent}
                      className="gold-button px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      <span>SAVE ALL DETAILS</span>
                    </button>
                  </div>

                  {/* Content Sub-Navigation Bar */}
                  <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#072322] border border-neutral-800">
                    <button
                      onClick={() => setContentSubTab('hero')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'hero'
                          ? 'bg-[#12b39a] text-[#022c26] shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#0c2e2d]'
                      }`}
                    >
                      1. Hero Section
                    </button>
                    <button
                      onClick={() => setContentSubTab('challenges')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'challenges'
                          ? 'bg-[#12b39a] text-[#022c26] shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#0c2e2d]'
                      }`}
                    >
                      2. Challenges
                    </button>
                    <button
                      onClick={() => setContentSubTab('solution')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'solution'
                          ? 'bg-[#12b39a] text-[#022c26] shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#0c2e2d]'
                      }`}
                    >
                      3. Solution
                    </button>
                    <button
                      onClick={() => setContentSubTab('whyUs')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'whyUs'
                          ? 'bg-[#12b39a] text-[#022c26] shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#0c2e2d]'
                      }`}
                    >
                      4. Why Choose Us
                    </button>
                    <button
                      onClick={() => setContentSubTab('howItWorks')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'howItWorks'
                          ? 'bg-[#12b39a] text-[#022c26] shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#0c2e2d]'
                      }`}
                    >
                      5. How It Works
                    </button>
                    <button
                      onClick={() => setContentSubTab('contact')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'contact'
                          ? 'bg-[#12b39a] text-[#022c26] shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#0c2e2d]'
                      }`}
                    >
                      6. Office & Contact
                    </button>
                  </div>

                  {/* SubTab 1: HERO */}
                  {contentSubTab === 'hero' && (
                    <div className="p-6 rounded-3xl bg-[#072322] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#5eead4] tracking-wider">
                          Hero Section Headline & CTAs
                        </h4>
                        <span className="text-[11px] text-neutral-400">Main landing banner</span>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Main Headline (Big Bold Display Text)
                          </label>
                          <input
                            type="text"
                            value={localContent.hero.mainHeading}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                hero: { ...localContent.hero, mainHeading: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#12b39a]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Supporting Headline
                          </label>
                          <input
                            type="text"
                            value={localContent.hero.supportingHeading}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                hero: { ...localContent.hero, supportingHeading: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#12b39a]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Hero Description Paragraph
                          </label>
                          <textarea
                            rows={3}
                            value={localContent.hero.description}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                hero: { ...localContent.hero, description: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#12b39a]"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                          <div>
                            <label className="block text-xs font-semibold text-neutral-300 mb-1">
                              Primary CTA Button Text
                            </label>
                            <input
                              type="text"
                              value={localContent.hero.primaryCtaText}
                              onChange={(e) =>
                                setLocalContent({
                                  ...localContent,
                                  hero: { ...localContent.hero, primaryCtaText: e.target.value },
                                })
                              }
                              className="w-full px-4 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-neutral-300 mb-1">
                              Secondary CTA Button Text
                            </label>
                            <input
                              type="text"
                              value={localContent.hero.secondaryCtaText}
                              onChange={(e) =>
                                setLocalContent({
                                  ...localContent,
                                  hero: { ...localContent.hero, secondaryCtaText: e.target.value },
                                })
                              }
                              className="w-full px-4 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-xs text-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SubTab 2: CHALLENGES */}
                  {contentSubTab === 'challenges' && (
                    <div className="p-6 rounded-3xl bg-[#072322] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <div>
                          <h4 className="text-xs uppercase font-bold text-[#5eead4] tracking-wider">
                            Challenges We Solve Section
                          </h4>
                          <p className="text-[11px] text-neutral-400">
                            Configure pain points that prompt clients to hire Calling Desk Global
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newItems = [
                              ...localContent.challenges.items,
                              {
                                id: `ch-${Date.now()}`,
                                text: 'New Business Challenge / Pain Point',
                                icon: 'PhoneOff',
                              },
                            ];
                            setLocalContent({
                              ...localContent,
                              challenges: { ...localContent.challenges, items: newItems },
                            });
                          }}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#0e3230] hover:bg-[#123a38] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#5eead4]" />
                          <span>Add Challenge</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Section Main Title
                          </label>
                          <input
                            type="text"
                            value={localContent.challenges.heading}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                challenges: { ...localContent.challenges, heading: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            CTA Button Label
                          </label>
                          <input
                            type="text"
                            value={localContent.challenges.ctaText}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                challenges: { ...localContent.challenges, ctaText: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <label className="block text-xs font-bold uppercase text-neutral-400">
                          Challenge Cards List ({localContent.challenges.items.length})
                        </label>
                        <div className="space-y-2">
                          {localContent.challenges.items.map((item, idx) => (
                            <div
                              key={item.id || idx}
                              className="flex items-center gap-3 p-3 rounded-xl bg-[#0a2928] border border-neutral-800"
                            >
                              <span className="text-xs font-bold text-[#5eead4] w-6">
                                0{idx + 1}
                              </span>
                              <input
                                type="text"
                                value={item.text}
                                onChange={(e) => {
                                  const updated = [...localContent.challenges.items];
                                  updated[idx] = { ...updated[idx], text: e.target.value };
                                  setLocalContent({
                                    ...localContent,
                                    challenges: { ...localContent.challenges, items: updated },
                                  });
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#0f3432] border border-neutral-700 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const filtered = localContent.challenges.items.filter(
                                    (_, i) => i !== idx
                                  );
                                  setLocalContent({
                                    ...localContent,
                                    challenges: { ...localContent.challenges, items: filtered },
                                  });
                                }}
                                className="p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-[#123a38] cursor-pointer"
                                title="Delete Challenge"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SubTab 3: SOLUTION */}
                  {contentSubTab === 'solution' && (
                    <div className="p-6 rounded-3xl bg-[#072322] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#5eead4] tracking-wider">
                          Solution Section Details
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const newBenefits = [
                              ...localContent.solution.benefits,
                              'New proven solution capability or operational benefit',
                            ];
                            setLocalContent({
                              ...localContent,
                              solution: { ...localContent.solution, benefits: newBenefits },
                            });
                          }}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#0e3230] hover:bg-[#123a38] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#5eead4]" />
                          <span>Add Benefit Bullet</span>
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Section Top Headline
                          </label>
                          <input
                            type="text"
                            value={localContent.solution.heading}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                solution: { ...localContent.solution, heading: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Strategic Subtitle / Punchline
                          </label>
                          <input
                            type="text"
                            value={localContent.solution.title}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                solution: { ...localContent.solution, title: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Solution Explanation
                          </label>
                          <textarea
                            rows={3}
                            value={localContent.solution.description}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                solution: { ...localContent.solution, description: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            CTA Button Text
                          </label>
                          <input
                            type="text"
                            value={localContent.solution.ctaText}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                solution: { ...localContent.solution, ctaText: e.target.value },
                              })
                            }
                            className="w-full px-4 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-xs text-white"
                          />
                        </div>

                        <div className="pt-2 space-y-2">
                          <label className="block text-xs font-bold uppercase text-neutral-400">
                            Key Solution Benefits Checklist ({localContent.solution.benefits.length})
                          </label>
                          {localContent.solution.benefits.map((benefit, bIdx) => (
                            <div
                              key={bIdx}
                              className="flex items-center gap-3 p-3 rounded-xl bg-[#0a2928] border border-neutral-800"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              <input
                                type="text"
                                value={benefit}
                                onChange={(e) => {
                                  const copy = [...localContent.solution.benefits];
                                  copy[bIdx] = e.target.value;
                                  setLocalContent({
                                    ...localContent,
                                    solution: { ...localContent.solution, benefits: copy },
                                  });
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#0f3432] border border-neutral-700 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const copy = localContent.solution.benefits.filter(
                                    (_, i) => i !== bIdx
                                  );
                                  setLocalContent({
                                    ...localContent,
                                    solution: { ...localContent.solution, benefits: copy },
                                  });
                                }}
                                className="p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-[#123a38] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SubTab 4: WHY CHOOSE US */}
                  {contentSubTab === 'whyUs' && (
                    <div className="p-6 rounded-3xl bg-[#072322] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#5eead4] tracking-wider">
                          Why Choose Us Section
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const newItems = [
                              ...localContent.whyChooseUs.items,
                              {
                                id: `why-${Date.now()}`,
                                title: 'New Excellence Factor',
                                description:
                                  'Global native receptionists with rigorous QA and prompt SLA standards.',
                                icon: 'ShieldCheck',
                              },
                            ];
                            setLocalContent({
                              ...localContent,
                              whyChooseUs: { ...localContent.whyChooseUs, items: newItems },
                            });
                          }}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#0e3230] hover:bg-[#123a38] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#5eead4]" />
                          <span>Add Item</span>
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-300 mb-1">
                          Section Heading
                        </label>
                        <input
                          type="text"
                          value={localContent.whyChooseUs.heading}
                          onChange={(e) =>
                            setLocalContent({
                              ...localContent,
                              whyChooseUs: { ...localContent.whyChooseUs, heading: e.target.value },
                            })
                          }
                          className="w-full px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {localContent.whyChooseUs.items.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            className="p-4 rounded-2xl bg-[#092726] border border-neutral-800 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#5eead4]">Item 0{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const copy = localContent.whyChooseUs.items.filter(
                                    (_, i) => i !== idx
                                  );
                                  setLocalContent({
                                    ...localContent,
                                    whyChooseUs: { ...localContent.whyChooseUs, items: copy },
                                  });
                                }}
                                className="p-1.5 rounded text-neutral-500 hover:text-red-400 hover:bg-[#0e3230]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => {
                                const copy = [...localContent.whyChooseUs.items];
                                copy[idx] = { ...copy[idx], title: e.target.value };
                                setLocalContent({
                                  ...localContent,
                                  whyChooseUs: { ...localContent.whyChooseUs, items: copy },
                                });
                              }}
                              className="w-full px-3 py-1.5 rounded-lg bg-[#0e3230] border border-neutral-700 text-xs font-bold text-white"
                              placeholder="Title"
                            />
                            <textarea
                              rows={2}
                              value={item.description}
                              onChange={(e) => {
                                const copy = [...localContent.whyChooseUs.items];
                                copy[idx] = { ...copy[idx], description: e.target.value };
                                setLocalContent({
                                  ...localContent,
                                  whyChooseUs: { ...localContent.whyChooseUs, items: copy },
                                });
                              }}
                              className="w-full px-3 py-1.5 rounded-lg bg-[#0e3230] border border-neutral-700 text-xs text-neutral-300"
                              placeholder="Description"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SubTab 5: HOW IT WORKS */}
                  {contentSubTab === 'howItWorks' && (
                    <div className="p-6 rounded-3xl bg-[#072322] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#5eead4] tracking-wider">
                          How It Works Steps (Onboarding Workflow)
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const nextNum = (localContent.howItWorks.steps.length + 1)
                              .toString()
                              .padStart(2, '0');
                            const newSteps = [
                              ...localContent.howItWorks.steps,
                              {
                                stepNumber: nextNum,
                                title: 'New Onboarding Phase',
                                description:
                                  'Detailed implementation and operational dispatch procedures.',
                              },
                            ];
                            setLocalContent({
                              ...localContent,
                              howItWorks: { ...localContent.howItWorks, steps: newSteps },
                            });
                          }}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#0e3230] hover:bg-[#123a38] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#5eead4]" />
                          <span>Add Step</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {localContent.howItWorks.steps.map((step, sIdx) => (
                          <div
                            key={sIdx}
                            className="p-4 rounded-2xl bg-[#092726] border border-neutral-800 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-[#5eead4]">Step</span>
                                <input
                                  type="text"
                                  value={step.stepNumber}
                                  onChange={(e) => {
                                    const copy = [...localContent.howItWorks.steps];
                                    copy[sIdx] = { ...copy[sIdx], stepNumber: e.target.value };
                                    setLocalContent({
                                      ...localContent,
                                      howItWorks: { ...localContent.howItWorks, steps: copy },
                                    });
                                  }}
                                  className="w-12 px-2 py-0.5 rounded bg-[#0e3230] border border-neutral-700 text-xs text-white text-center font-bold"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const copy = localContent.howItWorks.steps.filter(
                                    (_, i) => i !== sIdx
                                  );
                                  setLocalContent({
                                    ...localContent,
                                    howItWorks: { ...localContent.howItWorks, steps: copy },
                                  });
                                }}
                                className="p-1.5 rounded text-neutral-500 hover:text-red-400 hover:bg-[#0e3230]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => {
                                const copy = [...localContent.howItWorks.steps];
                                copy[sIdx] = { ...copy[sIdx], title: e.target.value };
                                setLocalContent({
                                  ...localContent,
                                  howItWorks: { ...localContent.howItWorks, steps: copy },
                                });
                              }}
                              className="w-full px-3 py-1.5 rounded-lg bg-[#0e3230] border border-neutral-700 text-xs font-bold text-white"
                              placeholder="Step Title"
                            />
                            <textarea
                              rows={2}
                              value={step.description}
                              onChange={(e) => {
                                const copy = [...localContent.howItWorks.steps];
                                copy[sIdx] = { ...copy[sIdx], description: e.target.value };
                                setLocalContent({
                                  ...localContent,
                                  howItWorks: { ...localContent.howItWorks, steps: copy },
                                });
                              }}
                              className="w-full px-3 py-1.5 rounded-lg bg-[#0e3230] border border-neutral-700 text-xs text-neutral-300"
                              placeholder="Step Description"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SubTab 6: OFFICE & CONTACT */}
                  {contentSubTab === 'contact' && (
                    <div className="p-6 rounded-3xl bg-[#072322] border border-neutral-800 space-y-5">
                      <div className="border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#5eead4] tracking-wider">
                          London Office, Telephony & Social Channels
                        </h4>
                        <p className="text-[11px] text-neutral-400">
                          Configure business hours, main hotline, email address, and office location.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Company Legal Name
                          </label>
                          <input
                            type="text"
                            value={localContent.contactInfo.companyName}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                contactInfo: {
                                  ...localContent.contactInfo,
                                  companyName: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Brand Tagline
                          </label>
                          <input
                            type="text"
                            value={localContent.contactInfo.tagline}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                contactInfo: {
                                  ...localContent.contactInfo,
                                  tagline: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Corporate Phone Hotline
                          </label>
                          <input
                            type="text"
                            value={localContent.contactInfo.phone}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                contactInfo: {
                                  ...localContent.contactInfo,
                                  phone: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Corporate Email Address
                          </label>
                          <input
                            type="email"
                            value={localContent.contactInfo.email}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                contactInfo: {
                                  ...localContent.contactInfo,
                                  email: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            London Headquarters Address
                          </label>
                          <input
                            type="text"
                            value={localContent.contactInfo.address}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                contactInfo: {
                                  ...localContent.contactInfo,
                                  address: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold text-neutral-300 mb-1">
                            Operating Hours (Reception Coverage)
                          </label>
                          <input
                            type="text"
                            value={localContent.contactInfo.hours}
                            onChange={(e) =>
                              setLocalContent({
                                ...localContent,
                                contactInfo: {
                                  ...localContent.contactInfo,
                                  hours: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        {/* Social Media Links shortcut */}
                        <div className="md:col-span-2 pt-4 mt-2 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3 bg-[#051c1c] p-4 rounded-2xl">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#12b39a]/10 border border-[#12b39a]/30 flex items-center justify-center text-[#5eead4]">
                              <Share2 className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold uppercase text-white">
                                SOCIAL MEDIA LINKS (INSTAGRAM, WHATSAPP, FACEBOOK & LINKEDIN)
                              </div>
                              <p className="text-[11px] text-neutral-400">
                                Configure, add, edit, or hide individual platform links in the dedicated Social Media Links console.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('socials')}
                            className="px-4 py-2 rounded-xl bg-[#0b2b2a] border border-[#12b39a]/50 text-xs font-bold text-[#5eead4] hover:bg-[#12b39a] hover:text-[#022c26] transition-colors cursor-pointer flex items-center gap-2"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>OPEN SOCIAL MEDIA LINKS</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 3: PACKAGES CRUD */}
              {/* ============================================================ */}
              {activeTab === 'packages' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold uppercase text-white font-display">
                        PACKAGES & PRICING MANAGEMENT ({localPackages.length} PACKAGES)
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Add, customize, duplicate, or reorder packages. Set featured highlights, pricing modes, and features.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleAddPackage}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#0c2e2d] hover:bg-[#113735] border border-neutral-700 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4 text-[#5eead4]" />
                        <span>Add New Package</span>
                      </button>

                      <button
                        onClick={handleSavePackages}
                        className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <Save className="w-4 h-4" />
                        <span>SAVE ALL PACKAGES</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
                    {localPackages.map((pkg, idx) => (
                      <div
                        key={pkg.id}
                        className={`p-6 rounded-3xl border flex flex-col justify-between space-y-6 ${
                          pkg.isFeatured
                            ? 'bg-[#082524] border-[#12b39a] shadow-lg'
                            : 'bg-[#061e1e] border-neutral-800'
                        }`}
                      >
                        <div className="space-y-4">
                          {/* Featured toggle & Actions */}
                          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#5eead4]">
                              Card 0{idx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleFeatured(pkg.id)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                                  pkg.isFeatured
                                    ? 'bg-[#12b39a] text-[#022c26]'
                                    : 'bg-neutral-800 text-neutral-400 hover:text-white'
                                }`}
                              >
                                {pkg.isFeatured ? '★ Featured' : 'Set Featured'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicatePackage(pkg)}
                                className="p-1 rounded text-neutral-400 hover:text-white"
                                title="Duplicate Package"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePackage(pkg.id)}
                                className="p-1 rounded text-neutral-500 hover:text-red-400"
                                title="Delete Package"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Package Name */}
                          <div>
                            <label className="block text-[11px] font-bold text-neutral-400 uppercase mb-1">
                              Package Title
                            </label>
                            <input
                              type="text"
                              value={pkg.name}
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocalPackages(
                                  localPackages.map((p) => (p.id === pkg.id ? { ...p, name: val } : p))
                                );
                              }}
                              className="w-full px-3 py-2 rounded-xl bg-[#0c2d2c] border border-neutral-700 text-sm font-bold text-white focus:outline-none"
                            />
                          </div>

                          {/* Subtitle */}
                          <div>
                            <label className="block text-[11px] font-bold text-neutral-400 uppercase mb-1">
                              Subtitle
                            </label>
                            <input
                              type="text"
                              value={pkg.subtitle || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocalPackages(
                                  localPackages.map((p) =>
                                    p.id === pkg.id ? { ...p, subtitle: val } : p
                                  )
                                );
                              }}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#0c2d2c] border border-neutral-700 text-xs text-white"
                            />
                          </div>

                          {/* Tagline */}
                          <div>
                            <label className="block text-[11px] font-bold text-neutral-400 uppercase mb-1">
                              Tagline / Description
                            </label>
                            <textarea
                              rows={2}
                              value={pkg.tagline || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocalPackages(
                                  localPackages.map((p) =>
                                    p.id === pkg.id ? { ...p, tagline: val } : p
                                  )
                                );
                              }}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#0c2d2c] border border-neutral-700 text-xs text-white"
                            />
                          </div>

                          {/* Subtitle / Badge */}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[11px] font-bold text-neutral-400 uppercase mb-1">
                                Badge
                              </label>
                              <input
                                type="text"
                                value={pkg.badge || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLocalPackages(
                                    localPackages.map((p) =>
                                      p.id === pkg.id ? { ...p, badge: val } : p
                                    )
                                  );
                                }}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#0c2d2c] border border-neutral-700 text-xs text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-neutral-400 uppercase mb-1">
                                CTA Button Label
                              </label>
                              <input
                                type="text"
                                value={pkg.ctaText || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLocalPackages(
                                    localPackages.map((p) =>
                                      p.id === pkg.id ? { ...p, ctaText: val } : p
                                    )
                                  );
                                }}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#0c2d2c] border border-neutral-700 text-xs text-white"
                              />
                            </div>
                          </div>

                          {/* Pricing settings */}
                          <div className="p-3 rounded-xl bg-[#0a2928] border border-neutral-800 space-y-2">
                            <label className="block text-[11px] font-bold text-[#5eead4] uppercase">
                              Pricing Mode
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={pkg.pricingType || 'none'}
                                onChange={(e) => {
                                  const val = e.target.value as any;
                                  setLocalPackages(
                                    localPackages.map((p) =>
                                      p.id === pkg.id ? { ...p, pricingType: val } : p
                                    )
                                  );
                                }}
                                className="px-2 py-1.5 rounded bg-[#0f3432] border border-neutral-700 text-xs text-white"
                              >
                                <option value="none">No Price (Bespoke)</option>
                                <option value="monthly">Monthly Recurring</option>
                                <option value="setup">Setup Fee</option>
                                <option value="custom">Custom Price</option>
                                <option value="contact">Contact for Pricing</option>
                              </select>

                              <input
                                type="text"
                                placeholder="£199"
                                value={pkg.price || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLocalPackages(
                                    localPackages.map((p) =>
                                      p.id === pkg.id ? { ...p, price: val } : p
                                    )
                                  );
                                }}
                                className="px-2 py-1.5 rounded bg-[#0f3432] border border-neutral-700 text-xs text-white"
                              />
                            </div>
                          </div>

                          {/* Features List */}
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <label className="text-[11px] font-bold text-neutral-400 uppercase">
                                Included Features ({pkg.features.length})
                              </label>
                            </div>

                            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                              {pkg.features.map((feat) => (
                                <div
                                  key={feat.id}
                                  className="flex items-center justify-between gap-2 p-1.5 rounded bg-[#0b2b2a] border border-neutral-800 text-xs"
                                >
                                  <input
                                    type="text"
                                    value={feat.text}
                                    onChange={(e) => {
                                      const newText = e.target.value;
                                      setLocalPackages(
                                        localPackages.map((p) => {
                                          if (p.id === pkg.id) {
                                            return {
                                              ...p,
                                              features: p.features.map((f) =>
                                                f.id === feat.id ? { ...f, text: newText } : f
                                              ),
                                            };
                                          }
                                          return p;
                                        })
                                      );
                                    }}
                                    className="bg-transparent text-neutral-300 w-full focus:outline-none focus:text-white text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFeatureFromPackage(pkg.id, feat.id)}
                                    className="text-neutral-500 hover:text-red-400 p-1"
                                    title="Remove feature"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>

                            {/* Add Feature input */}
                            <div className="mt-2 flex gap-1.5">
                              <input
                                type="text"
                                id={`new_feature_${pkg.id}`}
                                placeholder="Add feature item..."
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const input = e.currentTarget;
                                    handleAddFeatureToPackage(pkg.id, input.value);
                                    input.value = '';
                                  }
                                }}
                                className="w-full px-2.5 py-1.5 rounded bg-[#0c2d2c] border border-neutral-700 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const input = document.getElementById(
                                    `new_feature_${pkg.id}`
                                  ) as HTMLInputElement;
                                  if (input && input.value) {
                                    handleAddFeatureToPackage(pkg.id, input.value);
                                    input.value = '';
                                  }
                                }}
                                className="px-2.5 py-1 rounded bg-[#123a38] hover:bg-[#12b39a] hover:text-[#022c26] text-white text-xs font-bold cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Save Button for Package */}
                        <button
                          onClick={handleSavePackages}
                          className="w-full py-2.5 rounded-xl bg-[#0b2b2a] hover:bg-[#12b39a] hover:text-[#022c26] border border-neutral-700 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          Save Package
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 4: SERVICES CRUD */}
              {/* ============================================================ */}
              {activeTab === 'services' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold uppercase text-white font-display">
                        SERVICES MANAGEMENT ({localServices.length} SERVICES)
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Add, toggle active status, rename, or edit descriptions for all telephony services.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleAddService}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#0c2e2d] hover:bg-[#113735] border border-neutral-700 flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#5eead4]" />
                        <span>Add New Service</span>
                      </button>

                      <button
                        onClick={handleSaveServices}
                        className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <Save className="w-4 h-4" />
                        <span>SAVE ALL SERVICES</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {localServices.map((svc) => (
                      <div
                        key={svc.id}
                        className="p-5 rounded-2xl bg-[#072322] border border-neutral-800 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={svc.name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLocalServices(
                                localServices.map((s) => (s.id === svc.id ? { ...s, name: val } : s))
                              );
                            }}
                            className="font-bold text-white bg-transparent border-b border-transparent focus:border-[#12b39a] text-sm focus:outline-none flex-1"
                          />
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-xs text-neutral-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={svc.enabled}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setLocalServices(
                                    localServices.map((s) =>
                                      s.id === svc.id ? { ...s, enabled: checked } : s
                                    )
                                  );
                                }}
                                className="rounded text-[#5eead4]"
                              />
                              <span>{svc.enabled ? 'Active' : 'Hidden'}</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(svc.id)}
                              className="p-1.5 rounded text-neutral-500 hover:text-red-400 hover:bg-[#0e3230]"
                              title="Delete Service"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <textarea
                          rows={2}
                          value={svc.shortDescription}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLocalServices(
                              localServices.map((s) =>
                                s.id === svc.id ? { ...s, shortDescription: val } : s
                              )
                            );
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-xs text-neutral-300 focus:outline-none"
                        ></textarea>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 5: INDUSTRIES CRUD */}
              {/* ============================================================ */}
              {activeTab === 'industries' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold uppercase text-white font-display">
                        INDUSTRY SECTORS ({localIndustries.length} SECTORS)
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Add, edit, or customize sector specializations supported by Calling Desk Global.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleAddIndustry}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#0c2e2d] hover:bg-[#113735] border border-neutral-700 flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#5eead4]" />
                        <span>Add New Industry</span>
                      </button>

                      <button
                        onClick={handleSaveIndustries}
                        className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <Save className="w-4 h-4" />
                        <span>SAVE INDUSTRIES</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                    {localIndustries.map((ind) => (
                      <div
                        key={ind.id}
                        className="p-5 rounded-2xl bg-[#072322] border border-neutral-800 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={ind.name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLocalIndustries(
                                localIndustries.map((i) => (i.id === ind.id ? { ...i, name: val } : i))
                              );
                            }}
                            className="font-bold text-white bg-transparent border-b border-transparent focus:border-[#12b39a] text-sm focus:outline-none flex-1"
                          />
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-xs text-neutral-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={ind.enabled}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setLocalIndustries(
                                    localIndustries.map((i) =>
                                      i.id === ind.id ? { ...i, enabled: checked } : i
                                    )
                                  );
                                }}
                              />
                              <span>Active</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleDeleteIndustry(ind.id)}
                              className="p-1 rounded text-neutral-500 hover:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={2}
                          value={ind.description}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLocalIndustries(
                              localIndustries.map((i) =>
                                i.id === ind.id ? { ...i, description: val } : i
                              )
                            );
                          }}
                          className="w-full px-2.5 py-1.5 rounded bg-[#0b2b2a] border border-neutral-700 text-xs text-neutral-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 6: CLIENT BRANDING (Jitny Chahye Clients Add Krny Ka Option) */}
              {/* ============================================================ */}
              {activeTab === 'brands' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-[#5eead4]">
                        <span>UNLIMITED CLIENT LOGOS & PARTNER BRANDS</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold uppercase text-white font-display mt-0.5">
                        CLIENT BRANDING MANAGEMENT ({localBrands.length} BRANDS)
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Add as many corporate clients as you desire. Set company name, display text monogram, logo URL, and carousel order.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={handleAddPresetGlobalBrands}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white bg-[#0c2e2d] hover:bg-[#113735] border border-neutral-700 transition-colors cursor-pointer"
                        title="Add 3 popular Global partners"
                      >
                        + Add 3 Global Presets
                      </button>

                      <button
                        onClick={handleAddBrand}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-[#022c26] bg-[#12b39a] hover:bg-[#5eead4] flex items-center gap-2 cursor-pointer shadow-md transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>ADD NEW CLIENT / BRAND</span>
                      </button>

                      <button
                        onClick={handleSaveBrands}
                        className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <Save className="w-4 h-4" />
                        <span>SAVE ALL BRANDS</span>
                      </button>
                    </div>
                  </div>

                  {localBrands.length === 0 ? (
                    <div className="p-12 text-center rounded-3xl bg-[#072322] border border-neutral-800 space-y-4">
                      <Users className="w-12 h-12 text-neutral-600 mx-auto" />
                      <h4 className="text-base font-bold uppercase text-white">No Client Brands Added</h4>
                      <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                        Click the button below to add your first client partner or import realistic Global enterprise presets.
                      </p>
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={handleAddBrand}
                          className="gold-button px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                        >
                          + ADD FIRST CLIENT
                        </button>
                        <button
                          onClick={handleAddPresetGlobalBrands}
                          className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#0e3230] text-white border border-neutral-700 cursor-pointer"
                        >
                          IMPORT GLOBAL PRESETS
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {localBrands.map((brand, idx) => (
                        <div
                          key={brand.id}
                          className="p-5 rounded-2xl bg-[#072322] border border-neutral-800 hover:border-neutral-700 space-y-3 transition-colors"
                        >
                          {/* Card Header & Reordering */}
                          <div className="flex items-center justify-between pb-2 border-b border-neutral-800/80">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5eead4]">
                              Client #{idx + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveBrand(idx, 'up')}
                                className="p-1 rounded text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                                title="Move Earlier"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === localBrands.length - 1}
                                onClick={() => handleMoveBrand(idx, 'down')}
                                className="p-1 rounded text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                                title="Move Later"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteBrand(brand.id)}
                                className="p-1 rounded text-neutral-500 hover:text-red-400 cursor-pointer ml-1"
                                title="Delete Brand"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Brand Name */}
                          <div>
                            <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">
                              Client Partner Name
                            </label>
                            <input
                              type="text"
                              value={brand.name}
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocalBrands(
                                  localBrands.map((b) => (b.id === brand.id ? { ...b, name: val } : b))
                                );
                              }}
                              className="w-full px-3 py-2 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm font-bold text-white focus:outline-none focus:border-[#12b39a]"
                              placeholder="Brand name"
                            />
                          </div>

                          {/* Display Text / Monogram */}
                          <div>
                            <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">
                              Logo Display Text / Monogram
                            </label>
                            <input
                              type="text"
                              value={brand.logoText || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocalBrands(
                                  localBrands.map((b) =>
                                    b.id === brand.id ? { ...b, logoText: val } : b
                                  )
                                );
                              }}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-xs text-white"
                              placeholder="Display logo text"
                            />
                          </div>

                          {/* Logo Image URL */}
                          <div>
                            <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">
                              Custom Image Logo URL (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="https://yourdomain.co.uk/logo.png"
                              value={brand.logoUrl || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocalBrands(
                                  localBrands.map((b) =>
                                    b.id === brand.id ? { ...b, logoUrl: val } : b
                                  )
                                );
                              }}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-xs text-white"
                            />
                          </div>

                          {/* Visibility toggle & Preview */}
                          <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 text-xs text-neutral-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={brand.enabled}
                                onChange={(e) => {
                                  const chk = e.target.checked;
                                  setLocalBrands(
                                    localBrands.map((b) =>
                                      b.id === brand.id ? { ...b, enabled: chk } : b
                                    )
                                  );
                                }}
                                className="rounded text-[#5eead4]"
                              />
                              <span>{brand.enabled ? 'Visible in Carousel' : 'Hidden'}</span>
                            </label>

                            <div className="px-2.5 py-1 rounded-md bg-[#0e3230] border border-neutral-700 text-[10px] font-bold text-[#5eead4] uppercase tracking-wider">
                              {brand.logoText || brand.name.slice(0, 10)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB: SOCIAL MEDIA LINKS (Instagram, WhatsApp, Facebook & LinkedIn) */}
              {/* ============================================================ */}
              {activeTab === 'socials' && (
                <div className="space-y-8 max-w-5xl">
                  {/* Section Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-[#5eead4]">
                        <Share2 className="w-3.5 h-3.5 text-[#5eead4]" />
                        <span>CHANNELS & NETWORKS</span>
                      </div>
                      <h3 className="text-xl font-bold uppercase text-white font-display mt-1">
                        SOCIAL MEDIA LINKS MANAGEMENT
                      </h3>
                      <p className="text-xs text-neutral-400 max-w-2xl mt-1">
                        Configure official corporate channels: Instagram, WhatsApp, Facebook & LinkedIn.
                        Saved links automatically connect to the website’s social media icons. If a link is empty, that icon is automatically hidden.
                      </p>
                    </div>

                    <button
                      onClick={handleSaveSocials}
                      className="gold-button px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      <span>SAVE SOCIAL LINKS</span>
                    </button>
                  </div>

                  {/* Real-time Website Preview Box */}
                  <div className="p-5 rounded-3xl bg-[#072322] border border-[#12b39a]/30 shadow-lg space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          LIVE WEBSITE PREVIEW (FOOTER & CONTACT SECTION)
                        </span>
                      </div>
                      <span className="text-[11px] text-neutral-400">
                        {
                          getActiveSocialList(
                            localContent.contactInfo?.socialLinks || localContent.socialLinks,
                            localContent.contactInfo?.socials
                          ).length
                        }{' '}
                        of {SUPPORTED_SOCIAL_PLATFORMS.length} icons currently visible on website
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#041716] border border-neutral-800 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-[11px] text-neutral-500 uppercase tracking-wider mb-2 font-semibold">
                          VISITOR DISPLAY PREVIEW:
                        </div>
                        <SocialMediaBar
                          socialLinks={localContent.contactInfo?.socialLinks || localContent.socialLinks}
                          socialsArray={localContent.contactInfo?.socials}
                          size="md"
                        />
                        {getActiveSocialList(
                          localContent.contactInfo?.socialLinks || localContent.socialLinks,
                          localContent.contactInfo?.socials
                        ).length === 0 && (
                          <span className="text-xs text-neutral-500 italic">
                            All social icons are currently hidden because all link URLs are empty.
                          </span>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-neutral-500 block">
                          Icon clicks open configured URL in a new tab
                        </span>
                        <span className="text-[10px] text-[#5eead4] block">
                          Empty fields automatically remove the icon
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 7 Social Platform Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {SUPPORTED_SOCIAL_PLATFORMS.map((platform) => {
                      const currentVal =
                        (localContent.contactInfo?.socialLinks || localContent.socialLinks || {})[
                          platform.key
                        ] || '';
                      const isConfigured = Boolean(currentVal && currentVal.trim().length > 0);
                      const formatted = formatSocialUrl(platform.key, currentVal);

                      return (
                        <div
                          key={platform.key}
                          className={`p-5 rounded-3xl bg-[#072322] border transition-colors ${
                            isConfigured
                              ? 'border-[#12b39a]/40 shadow-sm'
                              : 'border-neutral-800 hover:border-neutral-700'
                          } space-y-4`}
                        >
                          {/* Card Header */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-colors ${
                                  isConfigured
                                    ? 'bg-[#0b2b2a] border-[#12b39a]/60 text-[#5eead4]'
                                    : 'bg-[#051c1c] border-neutral-800 text-neutral-500'
                                }`}
                              >
                                <SocialPlatformIcon platform={platform.key} className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                                  {platform.name}
                                </h4>
                                <span className="text-[11px] text-neutral-400">
                                  {platform.helperText}
                                </span>
                              </div>
                            </div>

                            {/* Status badge */}
                            <div
                              className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                                isConfigured
                                  ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-300'
                                  : 'bg-[#0b2b2a] border border-neutral-800 text-neutral-500'
                              }`}
                            >
                              {isConfigured ? 'Active (Shown)' : 'Hidden (Empty)'}
                            </div>
                          </div>

                          {/* URL Input */}
                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                              {platform.name} Link URL / Profile
                            </label>
                            <input
                              type="text"
                              value={currentVal}
                              onChange={(e) => handleUpdateSocialLink(platform.key, e.target.value)}
                              placeholder={platform.placeholder}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a2928] border border-neutral-700 focus:border-[#12b39a] text-white text-xs focus:outline-none placeholder:text-neutral-600 transition-colors"
                            />
                          </div>

                          {/* Action Row */}
                          <div className="flex items-center justify-between pt-1 text-xs">
                            {isConfigured ? (
                              <a
                                href={formatted}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5eead4] hover:text-white transition-colors cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Open live link</span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-neutral-600 italic">
                                Leave blank to hide icon on website
                              </span>
                            )}

                            {isConfigured && (
                              <button
                                type="button"
                                onClick={() => handleUpdateSocialLink(platform.key, '')}
                                className="text-[11px] text-neutral-500 hover:text-red-400 transition-colors cursor-pointer"
                              >
                                Clear & Hide Icon
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Save Bar */}
                  <div className="p-5 rounded-3xl bg-[#051c1c] border border-neutral-800 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-white uppercase tracking-wider">
                        INSTANT PERSISTENCE & DEPLOYMENT
                      </div>
                      <p className="text-[11px] text-neutral-400 max-w-xl">
                        Clicking Save will immediately persist your social media links to the server database and update the live website footer and contact sections in real-time.
                      </p>
                    </div>

                    <button
                      onClick={handleSaveSocials}
                      className="gold-button px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      <span>SAVE SOCIAL LINKS</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 7: ADMIN PASSWORD CHANGING (Admin Ki Password Changing Ka Option) */}
              {/* ============================================================ */}
              {activeTab === 'security' && (
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-[#5eead4]">
                      <Key className="w-3.5 h-3.5 text-[#5eead4]" />
                      <span>CREDENTIALS & ACCESS CONTROL</span>
                    </div>
                    <h3 className="text-xl font-bold uppercase text-white font-display mt-1">
                      CHANGE ADMIN MASTER PASSWORD
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Update the master admin password used to unlock and manage the Calling Desk Global operational control console.
                    </p>
                  </div>

                  {passwordChangeStatus && (
                    <div
                      className={`p-4 rounded-2xl border text-xs flex items-center gap-3 animate-in fade-in ${
                        passwordChangeStatus.type === 'success'
                          ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                          : 'bg-red-950/70 border-red-500/50 text-red-200'
                      }`}
                    >
                      {passwordChangeStatus.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                      )}
                      <div>{passwordChangeStatus.message}</div>
                    </div>
                  )}

                  <div className="p-6 sm:p-8 rounded-3xl bg-[#072322] border border-[#12b39a]/40 shadow-2xl space-y-6">
                    <form onSubmit={handleChangePassword} className="space-y-5">
                      {/* Current Password */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                          Current Admin Password
                        </label>
                        <div className="relative">
                          <input
                            type={showCurrentPass ? 'text' : 'password'}
                            required
                            value={currentPasswordInput}
                            onChange={(e) => setCurrentPasswordInput(e.target.value)}
                            placeholder="Enter current master password"
                            className="w-full px-4 py-3 rounded-xl bg-[#0b2b2a] border border-neutral-700 focus:border-[#12b39a] text-white text-sm focus:outline-none pr-11"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPass(!showCurrentPass)}
                            className="absolute right-3 top-3 text-neutral-400 hover:text-white"
                          >
                            {showCurrentPass ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* New Password */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                          New Admin Password (Minimum 6 Characters)
                        </label>
                        <div className="relative">
                          <input
                            type={showNewPass ? 'text' : 'password'}
                            required
                            value={newPasswordInput}
                            onChange={(e) => setNewPasswordInput(e.target.value)}
                            placeholder="Enter new strong password"
                            className="w-full px-4 py-3 rounded-xl bg-[#0b2b2a] border border-neutral-700 focus:border-[#12b39a] text-white text-sm focus:outline-none pr-11"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPass(!showNewPass)}
                            className="absolute right-3 top-3 text-neutral-400 hover:text-white"
                          >
                            {showNewPass ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Confirm New Password */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
                          Confirm New Admin Password
                        </label>
                        <input
                          type={showNewPass ? 'text' : 'password'}
                          required
                          value={confirmPasswordInput}
                          onChange={(e) => setConfirmPasswordInput(e.target.value)}
                          placeholder="Re-type new password"
                          className="w-full px-4 py-3 rounded-xl bg-[#0b2b2a] border border-neutral-700 focus:border-[#12b39a] text-white text-sm focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isChangingPassword}
                        className="w-full gold-button py-4 rounded-xl text-xs font-bold uppercase tracking-widest cursor-pointer shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <Key className="w-4 h-4" />
                        <span>{isChangingPassword ? 'UPDATING PASSWORD...' : 'UPDATE ADMIN PASSWORD'}</span>
                      </button>
                    </form>
                  </div>

                  {/* Admin Email Configuration Card */}
                  <div className="p-6 rounded-3xl bg-[#072322] border border-neutral-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs uppercase font-bold text-[#5eead4] tracking-wider">
                        Admin Notification Email
                      </h4>
                      {adminEmailStatus && (
                        <span className="text-xs text-emerald-400 font-semibold">{adminEmailStatus}</span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400">You also sign in to this console with this email address.</p>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[#0b2b2a] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#12b39a]"
                        placeholder="admin@callingdesk.co.uk"
                      />
                      <button
                        type="button"
                        onClick={handleUpdateAdminEmail}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#0e3230] hover:bg-[#123a38] border border-neutral-700 cursor-pointer"
                      >
                        Update Email
                      </button>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </main>
      </div>
    </div>
  );
};
