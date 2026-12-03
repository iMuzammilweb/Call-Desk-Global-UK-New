import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './AdminPanel';
import { adminFetch, getAdminToken } from '../../lib/adminFetch';
import type {
  BrandItem,
  ContactMessage,
  DemoBooking,
  IndustryItem,
  NavbarConfig,
  PackageEnquiry,
  PackageItem,
  ReferralEnquiry,
  ServiceItem,
  WebsiteContent,
} from '../../lib/types';

/**
 * Data + persistence wrapper around the (legacy React) AdminPanel.
 * Rendered on /admin as a client-only island.
 */
export default function AdminApp() {
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [content, setContent] = useState<WebsiteContent | null>(null);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [industries, setIndustries] = useState<IndustryItem[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [navbarConfig, setNavbarConfig] = useState<NavbarConfig | undefined>(undefined);

  const [packageEnquiries, setPackageEnquiries] = useState<PackageEnquiry[]>([]);
  const [demoBookings, setDemoBookings] = useState<DemoBooking[]>([]);
  const [referralEnquiries, setReferralEnquiries] = useState<ReferralEnquiry[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);

  const loadLeads = useCallback(async () => {
    if (!getAdminToken()) return;
    const res = await adminFetch('/api/leads');
    if (!res.ok) return;
    const data = await res.json();
    setPackageEnquiries(data.packageEnquiries || []);
    setDemoBookings(data.demoBookings || []);
    setReferralEnquiries(data.referrals || []);
    setContactMessages(data.contactMessages || []);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [c, p, s, i, b, n] = await Promise.all(
        ['/api/content', '/api/packages', '/api/services', '/api/industries', '/api/brands', '/api/navbar'].map((u) =>
          fetch(u).then((r) => {
            if (!r.ok) throw new Error(`${u} → ${r.status}`);
            return r.json();
          }),
        ),
      );
      setContent(c);
      setPackages(p);
      setServices(s);
      setIndustries(i);
      setBrands(b);
      setNavbarConfig(n.navbar);
      await loadLeads();
      setLoadError('');
    } catch (err) {
      console.error(err);
      setLoadError('Could not load website data. Please refresh the page.');
    } finally {
      setLoaded(true);
    }
  }, [loadLeads]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  /** PUT a resource; surfaces failures instead of silently pretending to save. */
  const save = async (url: string, body: unknown) => {
    const res = await adminFetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const message = data.error || `Save failed (${res.status})`;
      window.alert(`Not saved: ${message}`);
      throw new Error(message);
    }
    return res.json();
  };

  if (!loaded) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="w-11 h-11 rounded-full border-2 border-[#FA5C1A] border-t-transparent animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6 text-center text-[#B0B0B0]">
        <p>{loadError || 'Website data unavailable.'}</p>
      </div>
    );
  }

  return (
    <AdminPanel
      isOpen
      onClose={() => {
        window.location.href = '/';
      }}
      packages={packages}
      services={services}
      industries={industries}
      brands={brands}
      content={content}
      packageEnquiries={packageEnquiries}
      demoBookings={demoBookings}
      referralEnquiries={referralEnquiries}
      contactMessages={contactMessages}
      navbarConfig={navbarConfig}
      onRefreshData={loadAll}
      onUpdatePackages={async (next) => {
        const data = await save('/api/packages', next);
        setPackages(data.packages || next);
      }}
      onUpdateServices={async (next) => {
        const data = await save('/api/services', next);
        setServices(data.services || next);
      }}
      onUpdateIndustries={async (next) => {
        const data = await save('/api/industries', next);
        setIndustries(data.industries || next);
      }}
      onUpdateBrands={async (next) => {
        const data = await save('/api/brands', next);
        setBrands(data.brands || next);
      }}
      onUpdateContent={async (next) => {
        const data = await save('/api/content', next);
        setContent(data.content || next);
      }}
      onUpdateLeadStatus={async (type, id, status) => {
        const res = await adminFetch(`/api/leads/${encodeURIComponent(type)}/${encodeURIComponent(id)}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
        if (!res.ok) window.alert('Could not update the lead status.');
        await loadLeads();
      }}
      onUpdateNavbar={async (next) => {
        setNavbarConfig(next);
        return true;
      }}
      onResetNavbar={async () => {
        const res = await fetch('/api/navbar');
        if (res.ok) setNavbarConfig((await res.json()).navbar);
        return true;
      }}
    />
  );
}
