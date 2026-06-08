import { Product, ThemeConfig, Order } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Yamani Aqeeq Silver Ring',
    price: 12500,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAT2e6ZQeYaV7Dj_7LAEvK3n3xgjoqOlE3LScrR5geFcU6epn-A03Bc9_DxACF0_UX3GFZ7l-BTHAyVEWAEj5CnRcdhaDOLw4O35cp2k8xofMxqACF_Yf9AB0S1YDrVAr3g845vmrYh7c9K-FUpcATBtCg8UzqstxfZqJV5JfmEvpFuj3p9_hM7mV5VrvWmAKC9eNaO84vjSSM96ExYiRkoF4kK7gXBf512qmcqAPaR32CSq5ZvdLpw6GwJGOmPlAosv4BGtuvzl4w',
    category: 'Aqeeq Rings',
    stock: 15,
    inStock: true,
    featured: true
  },
  {
    id: 'p2',
    title: 'Nishapuri Feroza Classic',
    price: 18000,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDk91hta2pDqeIGiIpelO1k9jNcKsy7qor0ds2pkpbrPOywkBoch8m7hue1QTxUA4u0KuJrCSR_DviqbTU59UeBLrtR6C5tSw01QQpR7AjDXstdAmUyV5Hn5SOb6gq-Wz4hmRE3kN4MbrQB8-YAS0y151OrtSalbC6-E-dpT-gC6csx0PbeE7WfmDeaJ9wSjCd9C-sRCaKoPj_-g0wXgPR7K9ybFUwU_1lUcXP9k_4W-lbKy8bu7np7jQS8pQGXCKe3rg94hH0D8k4',
    category: 'Feroza Rings',
    stock: 8,
    inStock: true,
    featured: true
  },
  {
    id: 'p3',
    title: 'Sandalwood Tasbeeh 100',
    price: 3500,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD6KrpA3VOaw7_Gf0lM2Rs8TR30F968ORGI-O3L8TQ__zEOm_PqROEty4QpX_gEnrrWAWhUKuLiQz1QHC34thysVScAl7ODABsL67fc12YWF5GwC5bGcuLehGG5vHAdjZ5EgdxvJ_9VDIohoo6y9jdyvrPYHuP4HUgHwehPqrozwWit2n8XgDkWvrrlD5Sm-KekKN-Hv87O0YJVsj8g1MebrchX7EGbupSnZ5qkuwmsaB6it9CmX2fWWCtJwv5_gxeYAPwGwzZavpE',
    category: 'Tasbeeh Collection',
    stock: 50,
    inStock: true,
    featured: true
  },
  {
    id: 'p4',
    title: 'Yemeni Kabadi Red Aqeeq',
    price: 14500,
    salePrice: 12900,
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
    category: 'Aqeeq Rings',
    stock: 5,
    inStock: true
  },
  {
    id: 'p5',
    title: 'Pure Neishabur Feroza Ring',
    price: 24000,
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
    category: 'Feroza Rings',
    stock: 3,
    inStock: true
  },
  {
    id: 'p6',
    title: 'Real Khak-e-Shifa Karbala',
    price: 1500,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80',
    category: 'Khak-e-Shifa',
    stock: 200,
    inStock: true
  },
  {
    id: 'p7',
    title: 'Medina Janamaz (Premium Velvet)',
    price: 4800,
    salePrice: 4200,
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80',
    category: 'Ja-Namaz / Ahram',
    stock: 30,
    inStock: true
  },
  {
    id: 'p8',
    title: 'Dehn Al Oudh (Cambodi Ittar)',
    price: 8500,
    image: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600&auto=format&fit=crop&q=80',
    category: 'Ittar / Perfumes',
    stock: 25,
    inStock: true
  },
  {
    id: 'p9',
    title: 'Authentic Musk Al Kaaba',
    price: 6000,
    image: 'https://images.unsplash.com/photo-1528740564264-7a9689487c88?w=600&auto=format&fit=crop&q=80',
    category: 'Ittar / Perfumes',
    stock: 18,
    inStock: true
  },
  {
    id: 'p10',
    title: 'Golden Frame Ayat-ul-Kursi',
    price: 11000,
    image: 'https://images.unsplash.com/photo-1601887389937-0b02c26b6c3c?w=600&auto=format&fit=crop&q=80',
    category: 'Islamic Art & Frames',
    stock: 12,
    inStock: true
  },
  {
    id: 'p11',
    title: 'Luxury Gift Box Set',
    price: 9500,
    salePrice: 8500,
    image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=600&auto=format&fit=crop&q=80',
    category: 'Gift Boxes',
    stock: 40,
    inStock: true
  },
  {
    id: 'p12',
    title: 'Complete Karbala Ziyarat Guide',
    price: 950,
    image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80',
    category: 'Ziyarat Guides',
    stock: 150,
    inStock: true
  }
];

export const DEFAULT_THEME: ThemeConfig = {
  brandName: 'Panjtani Tabarkat & Ziyarat',
  logoUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAQACAYAAAB/HSuDAAAQAElEQVR4Aez9Cfy+zx/Q837P4diXg4REWZOU7SSlKKJsRU6KpCwlqYSSSlJCshaJ4mSJQnZZ2qRsyb4nSpbILmvWM8/v/zu///zu771vn/u+P6/P45rPzDXXXLO8Zn/PXHP/Pz/0F4EIRCACEYhABCIQgQhEIAIRiMCrE/iQAODls7gERiACEYhABCIQgQhEIAIRiEAEPiQAqBBEIAIRiEAEIhCBCEQgAhGIQARensBIYDsABoSuCEQgAhGIQAQiEIEIRCACEYjAKxOQtgQAKKQiEIEIRCACEYhABCIQgQhEIAKvS+BjyhIAfMTQvwhEIAIRiEAEIhCBCEQgAhGIwKsS+Eq6EgB8hUP/IxCBCEQgAhGIQAQiEIEIRCACer0ngU6oSAHwCkRaBCEQgAhGIQAQiEIEIRCACEXhFAjNNCQAmifQIRCACEYhABCIQgQhEIAIRiMDrEfgiRQkAvkCRIQIRiEAEIhCBCEQgAhGIQAQi8GoEvpqeBABfZZEpAhGIQAQiEIEIRCACEYhABCLwWgSW1CQAWGBkjEAEIhCBCEQgAhGIQAQiEIEIvBKBNS0JAFYamSMQgQhEIAIRiEAEIhCBCEQgAq9D4EspSQDwJRzdRCACEYhABCIQgQhEIAIRiEAEXoXAl9ORAODLPLqLQAQiEIEIRCACEYhABCIQgQi8BoGNVCQA2ADSbQQiEIEIRCACEYhABCIQgQhE4BUIbKYhAcAmke4jEIEIRCACEYhABCIQgQhEIALPT+CzFCQA+AxJFhGIQAQiEIEIRCACEYhABCIQgWcn8Hn8EwB8ziSbCEQgAhGIQAQiEIEIRCACEYjAcxPYEvsEAFugZBWBCEQgAhGIQAQiEIEIRCACEXhmAtvingBgG5XsIhCBCEQgAhGIQAQiEIEIRCACz0tga8wTAGzFkmUEIhCBCEQgAhGIQAQiEIEIROBZCWyPdwKA7VyyjUAEIhCBCEQgAhGIQAQiEIEIPCeBHbFOALADTNYRiEAEIhCBCEQgAhGIQAQiEIFnJLArzgkAdpHJPgIRiEAEIhCBCEQgAhGIQAQi8HwEdsY4AcBOND2IQAQiEIEIRCACEYhABCIQgQg8G4Hd8U0AsJtNTyIQgQhEIAIRiEAEIhCBCEQgAs9FYE9sEwDsgdOjCEQgAhGIQAQiEIEIRCACEYjAMxHYF9cEAPvo9CwCEYhABCIQgQhEIAIRiEAEIvA8BPbGNAHAXjw9jEAEIhCBCEQgAhGIQAQiEIEIPAuB/fFMALCfT08jEIEIRCACEYhABCIQgQhEIALPTeBALBMAHADU4whEIAIRiEAEIhCBCEQgAhGIwDMQOBTHBACHCPU8AhGIQAQiEIEIRCACEYhABCLw+AQOxjABwEFEOYhABCIQgQhEIAIRiEAEIhCBCDw6gcPxSwBwmFEuIhCBCEQgAhGIQAQiEIEIRCACj03giNglADgCUk4iEIEIRCACEYhABCIQgQhEIAKPTOCYuCUAOIZSbiIQgQhEIAIRiEAEIhCBCEQgAo9L4KiYJQA4ClOOIhCBCEQgAhGIQAQiEIEIRCACj0rguHglADiOU64iEIEIRCACEYhABCIQgQhEIAKPSeDIWCUAOBJUziIQgQhEIAIRiEAEIhCBCEQgAo9I4Ng4JQA4llTuIhCBCEQgAhGIQAQiEIEIRCACj0fg6BglADgaVQ4jEIEIRCACEYhABCIQgQhEIAKPRuD4+CQAOJ5VLiMQgQhEIAIRiEAEIhCBCEQgAo9F4ITYJAA4AVZOIxCBCEQgAhGIQAQiEIEIRCAC0fglLgkADiFVm4jEIEIRCACEYhABCIQgQhEIAKPQ4BkmCQAOAlXjiMQgQhEIAIRiEAEIhCBCEQgAo9C4LR4JAA4jVeuIxCBCEQgAhGIQAQiEIEIRCACj0HgxFgkADgRWM4jEIEIRCACEYhABCIQgQhEIAKPQODUOCQAOJVY7iMQgQhEIAIRiEAEIhCBCEQgAm9P4OQYJAA4GVkvRCACEYhABCIQgQhEIAIRiEAE3prA6eEnADidWW9EIAIRiEAEIhCBCEQgAhGIQATelsAZoScAOANar0QgAhGIQAQiEIEIRCACEYhABN6SwDlhJwA4h1rvRCACEYhABCIQgQhEIAIRiEAE3o7AWSEnADgLWy9FIAIRiEAEIhCBCEQgAhGIQATeisB54SYAOI9bb0UgAhGIQAQiEIEIRCACEYhABN6GwJmhJgA4E1yvRSACEYhABCIQgQhEIAIRiEAE3oLAuWEmADiXXO9FIAIRiEAEIhCBCEQgAhGIQATuT+DsEBMAnI2uFyMQgQhEIAIRiEAEIhCBCEQgAvcmcH54CQDOZ9ebEYhABCIQgQhEIAIRiEAEIhCB+xK4ILQEABfA69UIRCACEYhABCIQgQhEIAIRiMA9CVwSVgKAS+j1bgQiEIEIRCACEYhABCIQgQhE4H4ELgopAcBF+Ho5AhGIQAQiEIEIRCACEYhABCJwLwKXhZMA4DJ+vR2BCEQgAhGIQAQiEIEIRCACEbgPgQtDSQBwIcBej0AEIhCBCEQgAhGIQAQiEIEI3IPApWEkALiUYO9HIAIRiEAEIhCBCEQgAhGIQARuT+DiEBIAXIwwDyIQgQhEIAIRiEAEIhCBCEQgArcmcLn/CQAuZ5gPEYhABCIQgQhEIAIRiEAEIhCB2xK4gu8JAK4AMS8iEIEIRCACEYhABCIQgQhEIAK3JHANvxMAXINifkQgAhGIQAQiEIEIRCACEYhABG5H4Co+JwC4CsY8iUAEIhCBCEQgAhGIQAQiEIEI3IrAdfxNAHAdjvkSgQhEIAIRiEAEIhCBCEQgAhG4DYEr+ZoA4Eog8yYCEYhABCIQgQhEIAIRiEAEInALAtfyMwHAtUjmTwQiEIEIRCACEYhABCIQgQhE4PoEruZjAoCrocyjCEQgAhGIQAQiEIEIRCACEYjAtQlcz78EANdjmU8RiEAEIhCBCEQgAhGIQAQiEIHrEriibwkArggzryIQgQhEIAIRiEAEIhCBCEQgAtckcE2/EgBck2Z+RSACEYhABCIQgQhEIAIRiEAErkfgqj4lALgqzjyLQAQiEIEIRCACEYhABCIQgQhci8B1/UkAcF2e+RaBCEQgAhGIQAQiEIEIRCACEbgOgSv7kgDgykDzLgIRiEAEIhCBCEQgAhGIQAQicA0C1/YjAcC1ieZfBCIQgQhEIAIRiEAEIhCBCEQgAo9H4ITYJAA4AVZOIxCBCEQgAhGIQAQiEIEIRCAC0fglLgkADiFVm4jEIEIRCACEYhABCIQgQhEIAKPQ4BkmCQAOAlXjiMQgQhEIAIRiEAEIhCBCEQgAo9C4LR4JAA4jVeuIxCBCEQgAhGIQAQiEIEIRCACj0HgxFgkADgRWM4jEIEIRCACEYhABCIQgQhEIAKPQODUOCQAOJVY7iMQgQhEIAIRiEAEIhCBCEQgAm9P4OQYJAA4GVkvRCACEYhABCIQgQhEIAIRiEAE3prA6eEnADidWW9EIAIRiEAEIhCBCEQgAhGIQATelsAZoScAOANar0QgAhGIQAQiEIEIRCACEYhABN5SwDlhJwA4h1rvRCACEYhABCIQgQhEIAIRiEAE3o7AWSEnADgLWy9FIAIRiEAEIhCBCEQgAhGIQATeisB54SYAOI9bb0UgAhGIQAQiEIEIRCACEYhABN6GwJmhJgA4E1yvRSACEYhABCIQgQhEIAIRiEAE3oLAuWEmADiXXO9FIAIRiEAEIhCBCEQgAhGIQATuT+DsEBMAnI2uFyMQgQhEIAIRiEAEIhCBCEQgAvcmcH54CQDOZ9ebEYhABCIQgQhEIAIRiEAEIhCB+xK4ILQEABfA69UIRCACEYhABCIQgQhEIAIRiMA9CVwSVgKAS+j1bgQiEIEIRCACEYhABCIQgQhE4H4ELgopAcBF+Ho5AhGIQAQiEIEIRCACEYhABCJwLwKXhZMA4DJ+vR2BCEQgAhGIQAQiEIEIRCACEbgPgQtDSQBwIcBej0AEIhCBCEQgAhGIQAQiEIEI3IPApWEkALiUYO9HIAIRiEAEIhCBCEQgAhGIQARuT+DiEBIAXIwwDyIQgQhEIAIRiEAEIhCBCEQgArcmcLn/CQAuZ5gPEYhABCIQgQhEIAIRiEAEIhCB2xK4gu8JAK4AMS8iEIEIRCACEYhABCIQgQhEIAK3JHANvxMAXINifkQgAhGIQAQI/BfA6B9g9O79S6eHAAAAAElFTkSuQmCC',
  headline: 'Premium Tabarkat Collection',
  subHeadline: 'Sacred Artifacts Delivered to Multan & Beyond',
  primaryColor: '#1a3a3a', // Deep Pine Green
  secondaryColor: '#d4af37', // Elegant Gold
  buttonColor: '#d4af37',
  typography: 'serif',
  sliderImages: [
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA0RCmwXa1QAbPEiyIThH-rnVC-kB_8tLDyOin_maX8eTUTP9nxzNWvCdGbsCMEv5fAgRpzshBsQYbSt4OHAB-JYeJKjLDUWU1lIY4r__co3iFqjFBeOfmYCkBpLL-xqXc2PiSomUCTFok-uDoOtQXLGAiPRIqx0adur_ZaVTWoHn5fiJSfn0DXM2WhGrOPWLCiI7hoZKyAOLrUUNlpUTfLPmSG6qY4iD8WqjuPvW5JRkl6ut3jY4VujGKD-nWDUbIFkLkALPP3xGk',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAfuSCuIo0lR30F4RusKHK9lKSztZsebiTiItcmsRPpgoAaIZaWV5k0MGySNirpF8hZFMUPfVDpVz5LNgAqEHnIXM3i41WSdkf7X5H2J7oYEPDfvttHb17MTIw6xC_N7yghHXt19ODjW_ZvrbYFLBa1hEgcitq8M39lHhAs0ZzxBUrYk-uwBKwk8FRDozSSvAvwk79_a6JSYv1tgzaD_obAIfINlB7ORJEpLcmw1SHVPWwzW9pIvyj2AcG8n6WOahcg-hb8lsccHhY',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB0mPU25uEt69Um-1x0ADALa1DkE4A5IGpRwcnKlOII7SbBH5rQCOVOH47IS0KpAHJxON7-pCjoC576Wtegoh8D3Wch9SL70vdTUOAbl253XoECCHyZsqPjSQxQJy72ep-qbEVdUVyP9WB_Fgmx_maj8l6LKw_1ATEuSqEGtnlZI9hgt43pVZWRPJicRG8DRDpmw8RbQiys2ky_tRDa09BZrVO4wznV2Cq--mwDDmi30czj6VuLc4RT2tzcV8mTu5fmSMO6ReIpMbY'
  ],
  sliderItems: [
    {
      id: 'slide-1',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA0RCmwXa1QAbPEiyIThH-rnVC-kB_8tLDyOin_maX8eTUTP9nxzNWvCdGbsCMEv5fAgRpzshBsQYbSt4OHAB-JYeJKjLDUWU1lIY4r__co3iFqjFBeOfmYCkBpLL-xqXc2PiSomUCTFok-uDoOtQXLGAiPRIqx0adur_ZaVTWoHn5fiJSfn0DXM2WhGrOPWLCiI7hoZKyAOLrUUNlpUTfLPmSG6qY4iD8WqjuPvW5JRkl6ut3jY4VujGKD-nWDUbIFkLkALPP3xGk',
      headline: 'Authentic Kiswa Tul Kaaba',
      subHeadline: 'Blessed relics directly from the House of Allah',
      ctaLink: '#collection-grid'
    },
    {
      id: 'slide-2',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfuSCuIo0lR30F4RusKHK9lKSztZsebiTiItcmsRPpgoAaIZaWV5k0MGySNirpF8hZFMUPfVDpVz5LNgAqEHnIXM3i41WSdkf7X5H2J7oYEPDfvttHb17MTIw6xC_N7yghHXt19ODjW_ZvrbYFLBa1hEgcitq8M39lHhAs0ZzxBUrYk-uwBKwk8FRDozSSvAvwk79_a6JSYv1tgzaD_obAIfINlB7ORJEpLcmw1SHVPWwzW9pIvyj2AcG8n6WOahcg-hb8lsccHhY',
      headline: 'Yamani & Neishaburi Rings',
      subHeadline: 'Intricately handcrafted in sterling 925 silver',
      ctaLink: '#collection-grid'
    },
    {
      id: 'slide-3',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB0mPU25uEt69Um-1x0ADALa1DkE4A5IGpRwcnKlOII7SbBH5rQCOVOH47IS0KpAHJxON7-pCjoC576Wtegoh8D3Wch9SL70vdTUOAbl253XoECCHyZsqPjSQxQJy72ep-qbEVdUVyP9WB_Fgmx_maj8l6LKw_1ATEuSqEGtnlZI9hgt43pVZWRPJicRG8DRDpmw8RbQiys2ky_tRDa09BZrVO4wznV2Cq--mwDDmi30czj6VuLc4RT2tzcV8mTu5fmSMO6ReIpMbY',
      headline: 'Authentic Saudi Sandalwood',
      subHeadline: 'Scented 100-beads Tasbeeh items with certification',
      ctaLink: '#collection-grid'
    }
  ],
  googleAdSenseCode: '<!-- Google AdSense - Responsive Ad Banner -->\n<div style="width: 100%; min-height: 90px; background: repeating-linear-gradient(45deg, #f9f9fa, #f9f9fa 10px, #f1f2f4 10px, #f1f2f4 20px); text-align: center; border: 2px dashed #d4af37; padding: 25px; color: #1a3a3a; font-family: monospace; font-size: 11px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; box-shadow: inset 0 0 10px rgba(0,0,0,0.02)">\n  ✦ Sponsored Google AdSense Banner Slot (970x90) ✦\n</div>',
  collections: [
    'All',
    'Aqeeq Rings',
    'Feroza Rings',
    'Tasbeeh Collection',
    'Khak-e-Shifa',
    'Ja-Namaz / Ahram',
    'Ittar / Perfumes',
    'Islamic Art & Frames',
    'Gift Boxes',
    'Ziyarat Guides',
    'New Arrivals'
  ]
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-1002',
    customerName: 'Muhammad Ali',
    customerPhone: '+923001234567',
    customerAddress: 'Gulgasht Colony, Multan',
    items: [
      {
        productId: 'p1',
        productTitle: 'Yamani Aqeeq Silver Ring',
        price: 12500,
        quantity: 1
      }
    ],
    total: 12500,
    status: 'Pending',
    createdAt: '2026-05-26T18:15:00Z'
  },
  {
    id: 'ORD-1001',
    customerName: 'Zainab Bibi',
    customerPhone: '+923129876543',
    customerAddress: 'DHA Phase 6, Lahore',
    items: [
      {
        productId: 'p3',
        productTitle: 'Sandalwood Tasbeeh 100',
        price: 3500,
        quantity: 2
      }
    ],
    total: 7000,
    status: 'Shipped',
    createdAt: '2026-05-25T10:30:00Z'
  }
];
