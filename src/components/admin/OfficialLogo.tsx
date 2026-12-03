import React from 'react';

interface OfficialLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'navbar';
  showTagline?: boolean;
  showEmblem?: boolean;
  useImageOnly?: boolean;
  customLogoUrl?: string;
}

export const OfficialLogo: React.FC<OfficialLogoProps> = ({
  className = '',
  size = 'md',
  showTagline = true,
  showEmblem = true,
  customLogoUrl,
}) => {
  const heightMap = {
    navbar: 'h-[36px] sm:h-[40px] lg:h-[42px]',
    sm: 'h-9',
    md: 'h-12',
    lg: 'h-16',
    xl: 'h-24',
  };

  const emblemScaleMap = {
    navbar: 'w-[36px] h-[36px] sm:w-[40px] sm:h-[40px] lg:w-[42px] lg:h-[42px]',
    sm: 'w-9 h-9',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const textScaleMap = {
    navbar: 'text-[18px] min-[375px]:text-[21px] sm:text-[24px] lg:text-[21px] xl:text-[26px] 2xl:text-[28px]',
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
    xl: 'text-3xl sm:text-5xl',
  };

  const taglineScaleMap = {
    navbar: 'text-[8.5px] sm:text-[9.5px] tracking-[0.16em]',
    sm: 'text-[9px] tracking-[0.18em]',
    md: 'text-[11px] tracking-[0.22em]',
    lg: 'text-[13px] tracking-[0.25em]',
    xl: 'text-[16px] tracking-[0.28em]',
  };

  if (customLogoUrl) {
    return (
      <div className={`flex items-center gap-3 select-none ${className}`}>
        <img
          src={customLogoUrl}
          alt="Callingdesk Global Official Logo"
          className={`${heightMap[size]} w-auto object-contain rounded-md`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center select-none group cursor-pointer ${className}`}>
      <div className="flex items-center gap-2.5 sm:gap-3">
        {showEmblem && (
          <div className={`relative flex-shrink-0 ${emblemScaleMap[size]}`}>
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-105"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M 23 46 C 23 20, 77 20, 77 46"
                stroke="#F5F5F5"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <rect x="11" y="33" width="13" height="26" rx="6.5" fill="#F5F5F5" />
              <rect x="76" y="33" width="13" height="26" rx="6.5" fill="#F5F5F5" />
              <rect x="29" y="30" width="42" height="38" rx="17" fill="#F5F5F5" />
              <circle cx="43" cy="45" r="3.2" fill="#111111" />
              <circle cx="57" cy="45" r="3.2" fill="#111111" />
              <path
                d="M 44 53 C 46.5 58.5, 53.5 58.5, 56 53"
                stroke="#111111"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M 17 56 C 17 73, 34 76, 44 72"
                stroke="#F5F5F5"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <rect x="42" y="67" width="14" height="9" rx="4.5" fill="#FA5C1A" />
            </svg>
          </div>
        )}

        <div className="flex flex-col leading-none">
          <div className={`font-bold tracking-tight ${textScaleMap[size]} flex items-baseline font-display whitespace-nowrap`}>
            <span className="text-[#F5F5F5] font-bold">callingdesk</span>
            <span className="text-[#FA5C1A] font-extrabold ml-1.5">global</span>
          </div>

          {showTagline && (
            <div className={`flex items-center gap-1.5 mt-1.5 font-semibold text-[#FA5C1A] ${taglineScaleMap[size]} uppercase select-none whitespace-nowrap`}>
              <span className="h-[1px] w-3 bg-[#333333]" />
              <span>CONNECT</span>
              <span className="text-[#B0B0B0]">•</span>
              <span>SUPPORT</span>
              <span className="text-[#B0B0B0]">•</span>
              <span>GROW</span>
              <span className="h-[1px] w-3 bg-[#333333]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
