import React from 'react';
import { Instagram, Facebook, Linkedin } from 'lucide-react';
import type { SocialLinks } from '../../lib/types';

export interface SocialItemConfig {
  key: keyof SocialLinks;
  name: string;
  placeholder: string;
  defaultDomain: string;
  helperText: string;
}

export const SUPPORTED_SOCIAL_PLATFORMS: SocialItemConfig[] = [
  {
    key: 'instagram',
    name: 'Instagram',
    placeholder: 'https://instagram.com/callingdeskglobal',
    defaultDomain: 'instagram.com',
    helperText: 'Instagram profile or page link',
  },
  {
    key: 'whatsapp',
    name: 'WhatsApp',
    placeholder: 'https://wa.me/442081234567 or +44 20 8123 4567',
    defaultDomain: 'wa.me',
    helperText: 'Direct wa.me link or global phone number with country code',
  },
  {
    key: 'facebook',
    name: 'Facebook',
    placeholder: 'https://facebook.com/callingdeskglobal',
    defaultDomain: 'facebook.com',
    helperText: 'Facebook official business page URL',
  },
  {
    key: 'linkedin',
    name: 'LinkedIn',
    placeholder: 'https://linkedin.com/company/callingdeskglobal',
    defaultDomain: 'linkedin.com',
    helperText: 'LinkedIn company or executive profile URL',
  },
];

export function formatSocialUrl(platform: keyof SocialLinks, rawUrl: string): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  if (platform === 'whatsapp') {
    if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
      return trimmed;
    }
    const cleanDigits = trimmed.replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanDigits}`;
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function getActiveSocialList(
  socialLinks?: SocialLinks,
  socialsArray?: { platform: string; url: string }[]
): { key: keyof SocialLinks; name: string; url: string }[] {
  const merged: Record<keyof SocialLinks, string> = {
    instagram: socialLinks?.instagram || '',
    whatsapp: socialLinks?.whatsapp || '',
    facebook: socialLinks?.facebook || '',
    linkedin: socialLinks?.linkedin || '',
  };

  // Fallback to socials array if values not populated in socialLinks
  if (socialsArray && Array.isArray(socialsArray)) {
    for (const item of socialsArray) {
      const p = (item.platform || '').toLowerCase();
      const u = item.url || '';
      if (!u) continue;
      if (p.includes('insta') && !merged.instagram) merged.instagram = u;
      else if (p.includes('whats') && !merged.whatsapp) merged.whatsapp = u;
      else if (p.includes('face') && !merged.facebook) merged.facebook = u;
      else if (p.includes('link') && !merged.linkedin) merged.linkedin = u;
    }
  }

  const result: { key: keyof SocialLinks; name: string; url: string }[] = [];

  for (const config of SUPPORTED_SOCIAL_PLATFORMS) {
    const raw = merged[config.key];
    if (raw && typeof raw === 'string' && raw.trim().length > 0) {
      result.push({
        key: config.key,
        name: config.name,
        url: formatSocialUrl(config.key, raw),
      });
    }
  }

  return result;
}

/**
 * Renders the accurate vector icon for each supported platform.
 */
export const SocialPlatformIcon: React.FC<{
  platform: keyof SocialLinks;
  className?: string;
}> = ({ platform, className = 'w-5 h-5' }) => {
  switch (platform) {
    case 'instagram':
      return <Instagram className={className} />;

    case 'facebook':
      return <Facebook className={className} />;

    case 'linkedin':
      return <Linkedin className={className} />;

    case 'whatsapp':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24h.02zm-3.6 3.6c-.2 0-.44.07-.67.33-.23.26-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.76 2.69 4.26 3.77 2.09.9 2.51.72 2.96.68.45-.04 1.45-.59 1.65-1.17.21-.58.21-1.07.15-1.17-.06-.1-.23-.17-.48-.29-.26-.13-1.45-.72-1.68-.8-.23-.08-.39-.13-.56.13-.17.26-.64.8-.79.96-.15.17-.29.19-.55.06-.26-.13-1.09-.4-2.07-1.28-.77-.68-1.28-1.53-1.43-1.79-.15-.26-.02-.4.11-.53.12-.11.26-.3.39-.45.13-.15.17-.26.26-.43.09-.17.04-.33-.02-.46-.07-.13-.56-1.35-.77-1.85-.2-.5-.41-.43-.56-.44l-.48-.01z" />
        </svg>
      );

    default:
      return null;
  }
};

interface SocialMediaBarProps {
  socialLinks?: SocialLinks;
  socialsArray?: { platform: string; url: string }[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SocialMediaBar: React.FC<SocialMediaBarProps> = ({
  socialLinks,
  socialsArray,
  size = 'md',
  className = '',
}) => {
  const activeLinks = getActiveSocialList(socialLinks, socialsArray);

  // If all links are empty, hide the container completely
  if (activeLinks.length === 0) {
    return null;
  }

  const sizeClasses = {
    sm: {
      button: 'w-10 h-10 rounded-xl',
      icon: 'w-4 h-4',
    },
    md: {
      button: 'w-11 h-11 sm:w-12 sm:h-12 rounded-2xl',
      icon: 'w-4.5 h-4.5 sm:w-5 sm:h-5',
    },
    lg: {
      button: 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl',
      icon: 'w-5 h-5 sm:w-6 sm:h-6',
    },
  }[size];

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {activeLinks.map((item) => (
        <a
          key={item.key}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${sizeClasses.button} bg-[#171717] border border-[#333333] flex items-center justify-center text-[#B0B0B0] hover:text-white hover:border-[#FA5C1A] hover:bg-[#FA5C1A]/15 transition-all duration-200`}
          aria-label={`Callingdesk Global on ${item.name}`}
          title={`Open ${item.name} in new tab`}
        >
          <SocialPlatformIcon platform={item.key} className={sizeClasses.icon} />
        </a>
      ))}
    </div>
  );
};
