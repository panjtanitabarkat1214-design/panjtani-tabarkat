import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ThemeConfig } from '../types';

interface HeroSliderProps {
  theme: ThemeConfig;
  onCtaClick: () => void;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ theme, onCtaClick }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides = theme.sliderItems && theme.sliderItems.length > 0 
    ? theme.sliderItems 
    : (theme.sliderImages || []).map((img, idx) => ({
        id: `slide-${idx}`,
        image: img,
        headline: idx === 0 ? theme.headline : idx === 1 ? 'Yamani & Neishaburi Rings' : 'Authentic Saudi Sandalwood',
        subHeadline: idx === 0 ? theme.subHeadline : idx === 1 ? 'Intricately handcrafted in sterling 925 silver' : 'Scented 100-beads Tasbeeh items with certification',
        ctaLink: '#collection-grid'
      }));

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000); // changes every 6s
    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = () => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  if (slides.length === 0) return null;

  const currentSlide = slides[currentIndex];

  return (
    <div className="relative w-full h-[620px] md:h-[680px] overflow-hidden flex items-center justify-center bg-gray-900 mt-20">
      {/* Slider Images with transitions */}
      {slides.map((slide, idx) => (
        <div
          key={slide.id || idx}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
          }`}
          style={{ transition: 'opacity 1s ease-in-out, transform 1s ease-in-out' }}
        >
          <img
            alt={slide.headline || `Slide ${idx + 1}`}
            className="w-full h-full object-cover"
            src={slide.image}
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1600&auto=format&fit=crop&q=80";
            }}
          />
          {/* Elegant dark overlay gradient */}
          <div className="absolute inset-0 bg-black/45 md:bg-gradient-to-r md:from-black/70 md:via-black/30 md:to-transparent" />
        </div>
      ))}

      {/* Hero Grid lines for design style */}
      <div className="absolute inset-0 z-25 opacity-15">
        <div className="grid grid-cols-6 md:grid-cols-12 gap-0 h-full max-w-7xl mx-auto w-full">
          <div className="border-r border-[var(--secondary)]"></div>
          <div className="border-r border-[var(--secondary)]"></div>
          <div className="border-r border-[var(--secondary)]"></div>
          <div className="border-r border-[var(--secondary)]"></div>
          <div className="border-r border-[var(--secondary)]"></div>
          <div className="border-r border-[var(--secondary)]"></div>
          <div className="border-r border-[var(--secondary)] hidden md:block"></div>
          <div className="border-r border-[var(--secondary)] hidden md:block"></div>
          <div className="border-r border-[var(--secondary)] hidden md:block"></div>
          <div className="border-r border-[var(--secondary)] hidden md:block"></div>
          <div className="border-r border-[var(--secondary)] hidden md:block"></div>
          <div className="border-r border-[var(--secondary)] hidden md:block"></div>
        </div>
      </div>

      {/* Slide Controls Chevron Left */}
      {slides.length > 1 && (
        <button
          onClick={handlePrev}
          className="absolute left-4 z-30 p-2 border border-white/20 hover:border-white/80 hover:bg-white/10 text-white transition-all cursor-pointer rounded-none"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
        </button>
      )}

      {/* Slide Controls Chevron Right */}
      {slides.length > 1 && (
        <button
          onClick={handleNext}
          className="absolute right-4 z-30 p-2 border border-white/20 hover:border-white/80 hover:bg-white/10 text-white transition-all cursor-pointer rounded-none"
          aria-label="Next Slide"
        >
          <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
        </button>
      )}

      {/* Hero Content Overlay */}
      <div className="relative z-30 px-6 md:px-12 max-w-7xl mx-auto w-full text-center md:text-left text-white mt-12">
        <div className="max-w-2xl space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <p className="tracking-widest font-mono uppercase text-xs text-[var(--secondary)] font-semibold">
            Welcome to {theme.brandName}
          </p>
          <h1 className="leading-tight text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
            {currentSlide.headline || theme.headline}<br />
            <span className="font-serif italic text-[var(--secondary)] font-normal mt-2 block text-xl sm:text-2xl md:text-3xl leading-relaxed">
              {currentSlide.subHeadline || theme.subHeadline}
            </span>
          </h1>
          <p className="text-sm md:text-md text-gray-200/90 leading-relaxed max-w-lg font-light">
            Discover a curated collection of authentic Tabarkat, hand-crafted rings, and spiritual essentials designed for the discerning believer.
          </p>
          <div className="pt-4">
            <a
              href={currentSlide.ctaLink || '#collection-grid'}
              onClick={(e) => {
                if ((currentSlide.ctaLink || '#').startsWith('#')) {
                  e.preventDefault();
                  onCtaClick();
                }
              }}
              className="px-8 py-3 inline-block border border-[var(--secondary)] text-[var(--secondary)] hover:bg-[var(--secondary)] hover:text-[var(--primary)] transition-all text-xs font-bold tracking-widest uppercase bg-transparent rounded-none cursor-pointer"
            >
              EXPLORE CATALOG
            </a>
          </div>
        </div>
      </div>

      {/* Slide Indicators / Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-35 flex gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 transition-all cursor-pointer rounded-none ${
                idx === currentIndex ? 'w-10 bg-[var(--secondary)]' : 'w-4 bg-white/30 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
