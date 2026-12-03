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
        body: JSON.stringify({ password }),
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md">
      <div className="relative w-full max-w-6xl h-[94vh] rounded-3xl bg-[#0F0F0F] border border-[#FA5C1A]/50 shadow-[0_25px_70px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-[#141414]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FA5C1A]/20 border border-[#FA5C1A]/40 flex items-center justify-center text-[#FA5C1A]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-bold tracking-widest text-[#FA5C1A]">
                CALLING DESK GLOBAL OPERATIONS
              </div>
              <h2 className="text-lg font-black uppercase text-white font-display">
                CENTRAL ADMIN CONTROL CONSOLE
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {saveStatus && (
              <div className="px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-xs font-semibold text-emerald-300 flex items-center gap-2 animate-in fade-in">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>{saveStatus}</span>
              </div>
            )}

            {isAuthenticated && onRefreshData && (
              <button
                onClick={async () => {
                  await onRefreshData();
                  triggerFeedback('Data reloaded from database!');
                }}
                className="p-2 rounded-full text-neutral-400 hover:text-white bg-[#1A1A1A] border border-neutral-800 hover:border-neutral-700 transition-colors"
                title="Reload Data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 rounded-full text-neutral-400 hover:text-white bg-[#1A1A1A] border border-neutral-800 hover:border-neutral-700 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close admin console"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Authentication Gate */}
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#0A0A0A] overflow-y-auto">
            <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#141414] border border-[#FA5C1A]/30 shadow-2xl text-center space-y-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FA5C1A]/10 border border-[#FA5C1A]/30 flex items-center justify-center text-[#FA5C1A]">
                <Lock className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold uppercase text-white font-display">
                  ADMIN AUTHENTICATION REQUIRED
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Sign in with the admin password to manage packages, services, clients and website content.
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs sm:text-sm text-red-200">
                  {authError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Admin Password"
                    aria-label="Admin password"
                    className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#1C1C1C] border border-neutral-800 focus:border-[#FA5C1A] text-white text-base focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isAuthLoading}
                  className="w-full min-h-[48px] gold-button py-3.5 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-widest cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isAuthLoading ? 'VERIFYING...' : 'UNLOCK ADMIN PORTAL'}
                </button>
              </form>

              <div className="text-[11px] text-neutral-500">
                Authorized for Calling Desk Global Operations Personnel Only
              </div>
            </div>
          </div>
        ) : (
          /* Authenticated Dashboard Body */
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-neutral-800 bg-[#111111] p-4 flex flex-row md:flex-col justify-between overflow-x-auto md:overflow-y-auto shrink-0">
              <div className="space-y-1 w-full flex md:block gap-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'overview'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Inbox className="w-4 h-4 shrink-0" />
                  <span>Overview & Leads</span>
                </button>

                <button
                  id="admin-tab-navbar"
                  onClick={() => setActiveTab('navbar')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                    activeTab === 'navbar'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Navigation className="w-4 h-4 shrink-0 text-[#FA5C1A]" />
                  <span>Navbar Management</span>
                </button>

                <button
                  onClick={() => setActiveTab('content')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'content'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>All Details & Content</span>
                </button>

                <button
                  onClick={() => setActiveTab('packages')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'packages'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Package className="w-4 h-4 shrink-0" />
                  <span>Packages CRUD</span>
                </button>

                <button
                  onClick={() => setActiveTab('services')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'services'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>Services CRUD</span>
                </button>

                <button
                  onClick={() => setActiveTab('industries')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'industries'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Building className="w-4 h-4 shrink-0" />
                  <span>Industries</span>
                </button>

                <button
                  onClick={() => setActiveTab('brands')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'brands'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Client Branding ({localBrands.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('socials')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'socials'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>Social Media Links</span>
                </button>

                <button
                  onClick={() => setActiveTab('security')}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors ${
                    activeTab === 'security'
                      ? 'gold-button shadow-md'
                      : 'text-neutral-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  <Key className="w-4 h-4 shrink-0" />
                  <span>Admin Password</span>
                </button>
              </div>

              <div className="pt-4 border-t border-neutral-800 hidden md:block">
                <button
                  onClick={() => {
                    setAdminToken(null);
                    setIsAuthenticated(false);
                  }}
                  className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-400 hover:text-red-400 hover:bg-[#1A1A1A] flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Lock Console</span>
                </button>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 bg-[#0A0A0A] p-6 overflow-y-auto">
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
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#FA5C1A] mb-3" />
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
                    <div className="p-5 rounded-2xl bg-[#141414] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Package Enquiries
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {packageEnquiries.length}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#141414] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Demo Requests
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {demoBookings.length}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#141414] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Partner Referrals
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {referralEnquiries.length}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#141414] border border-neutral-800">
                      <div className="text-xs text-neutral-400 uppercase font-semibold">
                        Contact Inquiries
                      </div>
                      <div className="text-3xl font-bold text-white mt-1">
                        {contactMessages.length}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Export */}
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#141414] border border-neutral-800">
                    <div className="flex items-center gap-2 text-xs text-neutral-300">
                      <Download className="w-4 h-4 text-[#FA5C1A]" />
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
                    <h3 className="text-sm font-bold uppercase text-[#FA5C1A] tracking-wider">
                      Recent Executive Demo Bookings ({demoBookings.length})
                    </h3>
                    <div className="rounded-2xl border border-neutral-800 overflow-hidden bg-[#121212]">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#181818] text-neutral-400 uppercase font-semibold border-b border-neutral-800">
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
                                <tr key={b.id} className="hover:bg-[#161616]">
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
                                  <td className="p-3.5 text-[#FA5C1A] font-medium">
                                    {b.serviceRequired}
                                  </td>
                                  <td className="p-3.5">
                                    <select
                                      value={b.status}
                                      onChange={(e) =>
                                        onUpdateLeadStatus('demo_request', b.id, e.target.value)
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#1F1F1F] border border-neutral-700 text-xs text-white focus:outline-none"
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
                    <h3 className="text-sm font-bold uppercase text-[#FA5C1A] tracking-wider">
                      Recent Package Inquiries ({packageEnquiries.length})
                    </h3>
                    <div className="rounded-2xl border border-neutral-800 overflow-hidden bg-[#121212]">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#181818] text-neutral-400 uppercase font-semibold border-b border-neutral-800">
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
                                <tr key={p.id} className="hover:bg-[#161616]">
                                  <td className="p-3.5 font-bold text-white">{p.fullName}</td>
                                  <td className="p-3.5 text-neutral-300">
                                    {p.companyName || 'Private'}
                                  </td>
                                  <td className="p-3.5 text-neutral-300">
                                    <div>{p.email}</div>
                                    <div className="text-neutral-500 text-[11px]">{p.phone}</div>
                                  </td>
                                  <td className="p-3.5 text-[#FA5C1A] font-semibold">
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
                                      className="px-2.5 py-1 rounded-lg bg-[#1F1F1F] border border-neutral-700 text-xs text-white focus:outline-none"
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
                  <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#141414] border border-neutral-800">
                    <button
                      onClick={() => setContentSubTab('hero')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'hero'
                          ? 'bg-[#FA5C1A] text-white shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#1F1F1F]'
                      }`}
                    >
                      1. Hero Section
                    </button>
                    <button
                      onClick={() => setContentSubTab('challenges')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'challenges'
                          ? 'bg-[#FA5C1A] text-white shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#1F1F1F]'
                      }`}
                    >
                      2. Challenges
                    </button>
                    <button
                      onClick={() => setContentSubTab('solution')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'solution'
                          ? 'bg-[#FA5C1A] text-white shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#1F1F1F]'
                      }`}
                    >
                      3. Solution
                    </button>
                    <button
                      onClick={() => setContentSubTab('whyUs')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'whyUs'
                          ? 'bg-[#FA5C1A] text-white shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#1F1F1F]'
                      }`}
                    >
                      4. Why Choose Us
                    </button>
                    <button
                      onClick={() => setContentSubTab('howItWorks')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'howItWorks'
                          ? 'bg-[#FA5C1A] text-white shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#1F1F1F]'
                      }`}
                    >
                      5. How It Works
                    </button>
                    <button
                      onClick={() => setContentSubTab('contact')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        contentSubTab === 'contact'
                          ? 'bg-[#FA5C1A] text-white shadow'
                          : 'text-neutral-400 hover:text-white hover:bg-[#1F1F1F]'
                      }`}
                    >
                      6. Office & Contact
                    </button>
                  </div>

                  {/* SubTab 1: HERO */}
                  {contentSubTab === 'hero' && (
                    <div className="p-6 rounded-3xl bg-[#141414] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#FA5C1A] tracking-wider">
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#FA5C1A]"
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#FA5C1A]"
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#FA5C1A]"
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
                              className="w-full px-4 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-xs text-white"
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
                              className="w-full px-4 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-xs text-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SubTab 2: CHALLENGES */}
                  {contentSubTab === 'challenges' && (
                    <div className="p-6 rounded-3xl bg-[#141414] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <div>
                          <h4 className="text-xs uppercase font-bold text-[#FA5C1A] tracking-wider">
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
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#222222] hover:bg-[#2A2A2A] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#FA5C1A]" />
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
                            className="w-full px-4 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-4 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                              className="flex items-center gap-3 p-3 rounded-xl bg-[#1A1A1A] border border-neutral-800"
                            >
                              <span className="text-xs font-bold text-[#FA5C1A] w-6">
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
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#242424] border border-neutral-700 text-xs text-white"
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
                                className="p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-[#2A2A2A] cursor-pointer"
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
                    <div className="p-6 rounded-3xl bg-[#141414] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#FA5C1A] tracking-wider">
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
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#222222] hover:bg-[#2A2A2A] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#FA5C1A]" />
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-4 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-xs text-white"
                          />
                        </div>

                        <div className="pt-2 space-y-2">
                          <label className="block text-xs font-bold uppercase text-neutral-400">
                            Key Solution Benefits Checklist ({localContent.solution.benefits.length})
                          </label>
                          {localContent.solution.benefits.map((benefit, bIdx) => (
                            <div
                              key={bIdx}
                              className="flex items-center gap-3 p-3 rounded-xl bg-[#1A1A1A] border border-neutral-800"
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
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#242424] border border-neutral-700 text-xs text-white"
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
                                className="p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-[#2A2A2A] cursor-pointer"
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
                    <div className="p-6 rounded-3xl bg-[#141414] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#FA5C1A] tracking-wider">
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
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#222222] hover:bg-[#2A2A2A] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#FA5C1A]" />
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
                          className="w-full px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {localContent.whyChooseUs.items.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            className="p-4 rounded-2xl bg-[#181818] border border-neutral-800 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#FA5C1A]">Item 0{idx + 1}</span>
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
                                className="p-1.5 rounded text-neutral-500 hover:text-red-400 hover:bg-[#222222]"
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
                              className="w-full px-3 py-1.5 rounded-lg bg-[#222222] border border-neutral-700 text-xs font-bold text-white"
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
                              className="w-full px-3 py-1.5 rounded-lg bg-[#222222] border border-neutral-700 text-xs text-neutral-300"
                              placeholder="Description"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SubTab 5: HOW IT WORKS */}
                  {contentSubTab === 'howItWorks' && (
                    <div className="p-6 rounded-3xl bg-[#141414] border border-neutral-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#FA5C1A] tracking-wider">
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
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#222222] hover:bg-[#2A2A2A] border border-neutral-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#FA5C1A]" />
                          <span>Add Step</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {localContent.howItWorks.steps.map((step, sIdx) => (
                          <div
                            key={sIdx}
                            className="p-4 rounded-2xl bg-[#181818] border border-neutral-800 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-[#FA5C1A]">Step</span>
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
                                  className="w-12 px-2 py-0.5 rounded bg-[#222222] border border-neutral-700 text-xs text-white text-center font-bold"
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
                                className="p-1.5 rounded text-neutral-500 hover:text-red-400 hover:bg-[#222222]"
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
                              className="w-full px-3 py-1.5 rounded-lg bg-[#222222] border border-neutral-700 text-xs font-bold text-white"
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
                              className="w-full px-3 py-1.5 rounded-lg bg-[#222222] border border-neutral-700 text-xs text-neutral-300"
                              placeholder="Step Description"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SubTab 6: OFFICE & CONTACT */}
                  {contentSubTab === 'contact' && (
                    <div className="p-6 rounded-3xl bg-[#141414] border border-neutral-800 space-y-5">
                      <div className="border-b border-neutral-800 pb-3">
                        <h4 className="text-xs uppercase font-bold text-[#FA5C1A] tracking-wider">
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
                            className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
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
                            className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white"
                          />
                        </div>

                        {/* Social Media Links shortcut */}
                        <div className="md:col-span-2 pt-4 mt-2 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3 bg-[#111111] p-4 rounded-2xl">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#FA5C1A]/10 border border-[#FA5C1A]/30 flex items-center justify-center text-[#FA5C1A]">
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
                            className="px-4 py-2 rounded-xl bg-[#1C1C1C] border border-[#FA5C1A]/50 text-xs font-bold text-[#FA5C1A] hover:bg-[#FA5C1A] hover:text-white transition-colors cursor-pointer flex items-center gap-2"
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
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#1F1F1F] hover:bg-[#282828] border border-neutral-700 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4 text-[#FA5C1A]" />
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

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {localPackages.map((pkg, idx) => (
                      <div
                        key={pkg.id}
                        className={`p-6 rounded-3xl border flex flex-col justify-between space-y-6 ${
                          pkg.isFeatured
                            ? 'bg-[#161616] border-[#FA5C1A] shadow-lg'
                            : 'bg-[#121212] border-neutral-800'
                        }`}
                      >
                        <div className="space-y-4">
                          {/* Featured toggle & Actions */}
                          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#FA5C1A]">
                              Card 0{idx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleFeatured(pkg.id)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                                  pkg.isFeatured
                                    ? 'bg-[#FA5C1A] text-white'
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
                              className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-neutral-700 text-sm font-bold text-white focus:outline-none"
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
                              className="w-full px-3 py-1.5 rounded-xl bg-[#1E1E1E] border border-neutral-700 text-xs text-white"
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
                              className="w-full px-3 py-1.5 rounded-xl bg-[#1E1E1E] border border-neutral-700 text-xs text-white"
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
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#1E1E1E] border border-neutral-700 text-xs text-white"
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
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#1E1E1E] border border-neutral-700 text-xs text-white"
                              />
                            </div>
                          </div>

                          {/* Pricing settings */}
                          <div className="p-3 rounded-xl bg-[#1A1A1A] border border-neutral-800 space-y-2">
                            <label className="block text-[11px] font-bold text-[#FA5C1A] uppercase">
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
                                className="px-2 py-1.5 rounded bg-[#242424] border border-neutral-700 text-xs text-white"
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
                                className="px-2 py-1.5 rounded bg-[#242424] border border-neutral-700 text-xs text-white"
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
                                  className="flex items-center justify-between gap-2 p-1.5 rounded bg-[#1C1C1C] border border-neutral-800 text-xs"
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
                                className="w-full px-2.5 py-1.5 rounded bg-[#1E1E1E] border border-neutral-700 text-xs text-white"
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
                                className="px-2.5 py-1 rounded bg-[#2A2A2A] hover:bg-[#FA5C1A] hover:text-white text-white text-xs font-bold cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Save Button for Package */}
                        <button
                          onClick={handleSavePackages}
                          className="w-full py-2.5 rounded-xl bg-[#1C1C1C] hover:bg-[#FA5C1A] hover:text-white border border-neutral-700 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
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
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#1F1F1F] hover:bg-[#282828] border border-neutral-700 flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#FA5C1A]" />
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
                        className="p-5 rounded-2xl bg-[#141414] border border-neutral-800 space-y-3"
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
                            className="font-bold text-white bg-transparent border-b border-transparent focus:border-[#FA5C1A] text-sm focus:outline-none flex-1"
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
                                className="rounded text-[#FA5C1A]"
                              />
                              <span>{svc.enabled ? 'Active' : 'Hidden'}</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(svc.id)}
                              className="p-1.5 rounded text-neutral-500 hover:text-red-400 hover:bg-[#222222]"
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
                          className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-xs text-neutral-300 focus:outline-none"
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
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#1F1F1F] hover:bg-[#282828] border border-neutral-700 flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#FA5C1A]" />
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

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {localIndustries.map((ind) => (
                      <div
                        key={ind.id}
                        className="p-5 rounded-2xl bg-[#141414] border border-neutral-800 space-y-3"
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
                            className="font-bold text-white bg-transparent border-b border-transparent focus:border-[#FA5C1A] text-sm focus:outline-none flex-1"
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
                          className="w-full px-2.5 py-1.5 rounded bg-[#1C1C1C] border border-neutral-700 text-xs text-neutral-300"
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
                      <div className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-[#FA5C1A]">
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
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white bg-[#1F1F1F] hover:bg-[#282828] border border-neutral-700 transition-colors cursor-pointer"
                        title="Add 3 popular Global partners"
                      >
                        + Add 3 Global Presets
                      </button>

                      <button
                        onClick={handleAddBrand}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#FA5C1A] hover:bg-[#964E28] flex items-center gap-2 cursor-pointer shadow-md transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+ ADD NEW CLIENT / BRAND</span>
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
                    <div className="p-12 text-center rounded-3xl bg-[#141414] border border-neutral-800 space-y-4">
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
                          className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#222222] text-white border border-neutral-700 cursor-pointer"
                        >
                          IMPORT GLOBAL PRESETS
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {localBrands.map((brand, idx) => (
                        <div
                          key={brand.id}
                          className="p-5 rounded-2xl bg-[#141414] border border-neutral-800 hover:border-neutral-700 space-y-3 transition-colors"
                        >
                          {/* Card Header & Reordering */}
                          <div className="flex items-center justify-between pb-2 border-b border-neutral-800/80">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FA5C1A]">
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
                              className="w-full px-3 py-2 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm font-bold text-white focus:outline-none focus:border-[#FA5C1A]"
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
                              className="w-full px-3 py-1.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-xs text-white"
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
                              className="w-full px-3 py-1.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-xs text-white"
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
                                className="rounded text-[#FA5C1A]"
                              />
                              <span>{brand.enabled ? 'Visible in Carousel' : 'Hidden'}</span>
                            </label>

                            <div className="px-2.5 py-1 rounded-md bg-[#222222] border border-neutral-700 text-[10px] font-bold text-[#FA5C1A] uppercase tracking-wider">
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
                      <div className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-[#FA5C1A]">
                        <Share2 className="w-3.5 h-3.5 text-[#FA5C1A]" />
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
                  <div className="p-5 rounded-3xl bg-[#141414] border border-[#FA5C1A]/30 shadow-lg space-y-3">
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

                    <div className="p-4 rounded-2xl bg-[#0C0C0C] border border-neutral-800 flex flex-wrap items-center justify-between gap-4">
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
                        <span className="text-[10px] text-[#FA5C1A] block">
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
                          className={`p-5 rounded-3xl bg-[#141414] border transition-colors ${
                            isConfigured
                              ? 'border-[#FA5C1A]/40 shadow-sm'
                              : 'border-neutral-800 hover:border-neutral-700'
                          } space-y-4`}
                        >
                          {/* Card Header */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-colors ${
                                  isConfigured
                                    ? 'bg-[#1D1D1D] border-[#FA5C1A]/60 text-[#FA5C1A]'
                                    : 'bg-[#111111] border-neutral-800 text-neutral-500'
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
                                  : 'bg-[#1C1C1C] border border-neutral-800 text-neutral-500'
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
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-neutral-700 focus:border-[#FA5C1A] text-white text-xs focus:outline-none placeholder:text-neutral-600 transition-colors"
                            />
                          </div>

                          {/* Action Row */}
                          <div className="flex items-center justify-between pt-1 text-xs">
                            {isConfigured ? (
                              <a
                                href={formatted}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FA5C1A] hover:text-white transition-colors cursor-pointer"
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
                  <div className="p-5 rounded-3xl bg-[#111111] border border-neutral-800 flex flex-wrap items-center justify-between gap-4">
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
                    <div className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-[#FA5C1A]">
                      <Key className="w-3.5 h-3.5 text-[#FA5C1A]" />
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

                  <div className="p-6 sm:p-8 rounded-3xl bg-[#141414] border border-[#FA5C1A]/40 shadow-2xl space-y-6">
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
                            className="w-full px-4 py-3 rounded-xl bg-[#1C1C1C] border border-neutral-700 focus:border-[#FA5C1A] text-white text-sm focus:outline-none pr-11"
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
                            className="w-full px-4 py-3 rounded-xl bg-[#1C1C1C] border border-neutral-700 focus:border-[#FA5C1A] text-white text-sm focus:outline-none pr-11"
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
                          className="w-full px-4 py-3 rounded-xl bg-[#1C1C1C] border border-neutral-700 focus:border-[#FA5C1A] text-white text-sm focus:outline-none"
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
                  <div className="p-6 rounded-3xl bg-[#141414] border border-neutral-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs uppercase font-bold text-[#FA5C1A] tracking-wider">
                        Admin Notification Email
                      </h4>
                      {adminEmailStatus && (
                        <span className="text-xs text-emerald-400 font-semibold">{adminEmailStatus}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[#1C1C1C] border border-neutral-700 text-sm text-white focus:outline-none focus:border-[#FA5C1A]"
                        placeholder="admin@callingdesk.co.uk"
                      />
                      <button
                        type="button"
                        onClick={handleUpdateAdminEmail}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#222222] hover:bg-[#2A2A2A] border border-neutral-700 cursor-pointer"
                      >
                        Update Email
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
