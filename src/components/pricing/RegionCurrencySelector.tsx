import React, { useState, useRef, useEffect } from 'react';
import { usePricing } from '../../context/PricingContext';
import { SupportedRegion } from '../../types';
import { Globe, ChevronDown, Check } from 'lucide-react';

export const RegionCurrencySelector: React.FC = () => {
  const { region, setRegion } = usePricing();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options: { region: SupportedRegion; label: string; currencyName: string; symbol: string }[] = [
    { region: 'UA', label: 'Україна', currencyName: 'UAH', symbol: '₴' },
    { region: 'EU', label: 'Європа (EU)', currencyName: 'EUR', symbol: '€' },
    { region: 'US', label: 'США (USA)', currencyName: 'USD', symbol: '$' }
  ];

  const currentOption = options.find((o) => o.region === region) || options[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Вибір регіону та валюти"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`flex items-center gap-1.5 h-[38px] px-3 rounded-xl cursor-pointer transition-all duration-200 border ${
          isOpen
            ? 'border-[#FF6B00] shadow-[0_0_0_3px_var(--accent-orange-soft)]'
            : 'border-[var(--input-border)] hover:border-[var(--accent-orange-border)]'
        }`}
        style={{
          background: 'var(--input-bg)',
          color: 'var(--text-primary)'
        }}
      >
        <div className="flex items-center gap-1 text-xs font-bold leading-none">
          <span className="font-extrabold tracking-wide">{currentOption.region}</span>
          <span className="opacity-40 font-normal">·</span>
          <span className="tracking-wide">{currentOption.currencyName}</span>
          <span className="text-[#FF6B00] font-bold">({currentOption.symbol})</span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#FF6B00] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Glassmorphic Dropdown Panel */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute right-0 mt-2 w-56 py-2 z-50 rounded-2xl border border-[var(--glass-border-strong)]"
          style={{
            background: 'var(--dropdown-bg)',
            backdropFilter: 'blur(20px) saturate(160%)',
            WebkitBackdropFilter: 'blur(20px) saturate(160%)',
            boxShadow: 'var(--glass-shadow), var(--glass-inset)',
            color: 'var(--text-primary)'
          }}
        >
          <div className="px-3 pb-2 mb-1 border-b border-[var(--divider-color)] flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Регіон та валюта
            </span>
            <Globe className="w-3.5 h-3.5 text-[#FF6B00]" />
          </div>

          <div className="space-y-1 px-1.5">
            {options.map((opt) => {
              const isSelected = opt.region === region;
              return (
                <button
                  key={opt.region}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setRegion(opt.region);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'bg-[#FF6B00] text-white shadow-sm'
                      : 'hover:bg-[var(--pill-bg)] text-[var(--text-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold leading-none ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--pill-bg)] text-[#FF6B00]'
                      }`}
                    >
                      {opt.region}
                    </span>
                    <span className="font-medium text-xs leading-none">{opt.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono tabular-numbers text-[11px] leading-none">
                    <span className={isSelected ? 'text-white font-extrabold' : 'text-[#FF6B00] font-bold'}>
                      {opt.currencyName} ({opt.symbol})
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
