import React from 'react';
import { Mail, Phone, MapPin, Award, Globe, Share2 } from 'lucide-react';
import { ThemeConfig } from '../types';

interface FooterProps {
  theme: ThemeConfig;
  onNavigateToCollection: (category: string) => void;
  onOpenPrivacyModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ theme, onNavigateToCollection, onOpenPrivacyModal }) => {
  return (
    <footer className="bg-[var(--primary)] text-neutral-100 mt-auto border-t-2 border-[var(--secondary)]">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 px-6 md:px-12 py-16 max-w-7xl mx-auto">
        {/* Column 1: Brand Intro */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="font-serif text-lg font-bold tracking-widest text-[var(--secondary)] uppercase">
              PANJTANI
            </span>
          </div>
          <p className="text-neutral-200 text-xs leading-relaxed font-light">
            Preserving the sanctity of spiritual heritage through authentic artifacts and premium craftsmanship. A gateway to elegance and devotion.
          </p>
          <div className="flex gap-2">
            <button className="p-2 border border-white/20 hover:border-white text-white hover:bg-white/10 transition rounded-none" title="Award">
              <Award className="h-4 w-4" />
            </button>
            <button className="p-2 border border-white/20 hover:border-white text-white hover:bg-white/10 transition rounded-none" title="Global Shipping">
              <Globe className="h-4 w-4" />
            </button>
            <button className="p-2 border border-white/20 hover:border-white text-white hover:bg-white/10 transition rounded-none" title="Share App">
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 className="font-bold text-xs uppercase tracking-widest text-[var(--secondary)] mb-5">
            Explore
          </h4>
          <ul className="space-y-3 text-xs tracking-wider uppercase font-semibold text-neutral-300">
            <li>
              <button onClick={() => onNavigateToCollection('All')} className="hover:text-[var(--secondary)] transition-colors">
                Home
              </button>
            </li>
            <li>
              <button onClick={() => onNavigateToCollection('New Arrivals')} className="hover:text-[var(--secondary)] transition-colors">
                New Arrivals
              </button>
            </li>
            <li>
              <button onClick={() => onNavigateToCollection('Aqeeq Rings')} className="hover:text-[var(--secondary)] transition-colors">
                Aqeeq Rings
              </button>
            </li>
            <li>
              <button onClick={() => onNavigateToCollection('Tasbeeh Collection')} className="hover:text-[var(--secondary)] transition-colors">
                Tasbeeh Sets
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Policy Links */}
        <div>
          <h4 className="font-bold text-xs uppercase tracking-widest text-[var(--secondary)] mb-5">
            Policies
          </h4>
          <ul className="space-y-3 text-xs tracking-wider uppercase font-semibold text-neutral-300">
            <li>
              <button onClick={onOpenPrivacyModal} className="hover:text-[var(--secondary)] transition-colors text-left">
                Privacy Policy
              </button>
            </li>
            <li>
              <button onClick={onOpenPrivacyModal} className="hover:text-[var(--secondary)] transition-colors text-left text-neutral-300">
                Terms of Service
              </button>
            </li>
            <li>
              <button onClick={onOpenPrivacyModal} className="hover:text-[var(--secondary)] transition-colors text-left text-neutral-300">
                Returns & Refunds
              </button>
            </li>
            <li>
              <button onClick={onOpenPrivacyModal} className="hover:text-[var(--secondary)] transition-colors text-left text-neutral-300">
                Shipping Terms
              </button>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact Info */}
        <div>
          <h4 className="font-bold text-xs uppercase tracking-widest text-[var(--secondary)] mb-5">
            Contact Info
          </h4>
          <ul className="space-y-4 text-xs font-light text-neutral-200">
            <li className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[var(--secondary)] flex-shrink-0" />
              <span>Multan, Pakistan</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-[var(--secondary)]" />
              <span>+92 316 5512143</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-[var(--secondary)]" />
              <span className="break-all">sales@panjtani.pk</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Sub-footer bottom */}
      <div className="border-t border-neutral-800 py-8 px-6 md:px-12 bg-neutral-950 text-neutral-500 text-xs text-center">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center gap-2 text-center">
          <p>© 2026 {theme.brandName}. All Rights Reserved.</p>
          <p className="flex items-center justify-center gap-1.5 flex-wrap">
            Built with <span className="text-red-500">❤️</span> for the Faithful in Multan, PK
            <span className="text-neutral-700">|</span>
            <a href="/admin" className="text-neutral-400 hover:text-[var(--secondary)] font-bold transition-colors">Staff Login</a>
          </p>
        </div>
      </div>
    </footer>
  );
};
