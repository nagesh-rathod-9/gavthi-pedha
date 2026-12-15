import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  MoreVertical,
  Phone,
  User,
  X,
} from 'lucide-react';
import {
  translations,
  type Language,
  type ProductTranslation,
} from '../content/translations';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { FeatureCard } from './components/FeatureCard';
import { HeroSlider } from './components/HeroSlider';
import { LanguageToggle } from './components/LanguageToggle';
import { OrderForm } from './components/OrderForm';
import { ProductCard } from './components/ProductCard';
import { ProductOrderModal } from './components/ProductOrderModal';
import { ReelsGrid, ReelsShowcase } from './components/ReelsShowcase';
import { SectionHeader } from './components/SectionHeader';

const LANG_STORAGE_KEY = 'gavthi_pedha_lang';
const SITE_URL = 'https://gavthipedhewala.in/';
const MAPS_LOCATION_URL =
  'https://www.google.com/maps/search/?api=1&query=19.688631862256685%2C74.89622736673844';

const NAV_SECTIONS = [
  { id: 'products', key: 'products' },
  { id: 'why-us', key: 'whyUs' },
  { id: 'bulk-orders', key: 'bulkOrders' },
  { id: 'reviews', key: 'reviews' },
  { id: 'contact', key: 'contact' },
] as const;

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'mr';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'mr';
  } catch {
    return 'mr';
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('products');
  const [showMobileBar, setShowMobileBar] = useState(false);
  const [orderModalProduct, setOrderModalProduct] = useState<ProductTranslation | null>(null);

  const t = translations[lang];

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Storage may be unavailable in restricted contexts
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.seo.title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', t.seo.description);
    setMeta('meta[property="og:title"]', t.seo.title);
    setMeta('meta[property="og:description"]', t.seo.description);
    setMeta('meta[property="og:site_name"]', t.brand.name);
    setMeta('meta[property="og:locale"]', t.seo.ogLocale);
    setMeta('meta[property="og:url"]', SITE_URL);
    setMeta('meta[name="twitter:title"]', t.seo.title);
    setMeta('meta[name="twitter:description"]', t.seo.description);
    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.href = SITE_URL;
    const socialImageUrl = new URL('/images/hero-packaging.webp', SITE_URL).href;
    setMeta('meta[property="og:image"]', socialImageUrl);
    setMeta(
      'meta[property="og:image:alt"]',
      lang === 'mr' ? 'गावठी पेढा आणि पारंपरिक पॅकिंग' : 'Gavthi Pedha in traditional packaging'
    );
    setMeta('meta[name="twitter:image"]', socialImageUrl);

    const jsonLdEl = document.getElementById('localbusiness-jsonld');
    if (jsonLdEl) {
      jsonLdEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': `${SITE_URL}#localbusiness`,
        url: SITE_URL,
        name: t.brand.name,
        alternateName: lang === 'mr' ? 'Gavthi Pedha' : 'गावठी पेढा',
        founder: t.brand.ownerName,
        description: t.seo.description,
        telephone: t.brand.phoneDisplay,
        image: socialImageUrl,
        hasMap: MAPS_LOCATION_URL,
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 19.688631862256685,
          longitude: 74.89622736673844,
        },
        address: {
          '@type': 'PostalAddress',
          streetAddress: t.seo.streetAddress,
          addressLocality: t.seo.addressLocality,
          addressRegion: t.seo.addressRegion,
          postalCode: t.seo.postalCode,
          addressCountry: 'IN',
        },
        areaServed: t.seo.areaServed,
        openingHours: t.seo.openingHours,
        makesOffer: t.products.items.map((product) => ({
          '@type': 'Offer',
          name: `${product.name} (${lang === 'mr' ? '५०० ग्रॅम' : '500g'})`,
          price: Math.round(product.pricePerKg / 2),
          priceCurrency: 'INR',
          itemOffered: {
            '@type': 'Product',
            name: product.name,
          },
        })),
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: t.brand.phoneDisplay,
          contactType: 'orders',
          availableLanguage: ['Marathi', 'English'],
        },
      });
    }
  }, [lang, t]);

  useEffect(() => {
    const fadeEls = Array.from(document.querySelectorAll('.fade-in-section'));
    const fadeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.08 }
    );
    fadeEls.forEach((el) => fadeObserver.observe(el));

    const navTargets = NAV_SECTIONS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    navTargets.forEach((el) => navObserver.observe(el));

    return () => {
      fadeObserver.disconnect();
      navObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    let footerInView = false;
    const footerEl = document.getElementById('site-footer');

    const updateVisibility = () => {
      setShowMobileBar(window.scrollY > 360 && !footerInView);
    };

    const footerObserver = new IntersectionObserver(
      (entries) => {
        footerInView = entries.some((e) => e.isIntersecting);
        updateVisibility();
      },
      { threshold: 0.05 }
    );

    if (footerEl) footerObserver.observe(footerEl);
    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();

    return () => {
      footerObserver.disconnect();
      window.removeEventListener('scroll', updateVisibility);
    };
  }, []);


  const heroWhatsappUrl = `https://wa.me/${t.brand.whatsappNumber}?text=${encodeURIComponent(
    t.hero.whatsappPrefill
  )}`;

  const contactWhatsappUrl = `https://wa.me/${t.brand.whatsappNumber}?text=${encodeURIComponent(
    t.contact.whatsappPrefill
  )}`;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FFF6E5] text-[#2D1B10]">
      {/* A. Fixed Always-Sticky Terracotta Maroon Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#7A2E1D]/98 backdrop-blur-sm text-[#FFF6E5] border-b border-[#E8A317]/35 shadow-sm">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-[58px] lg:h-[64px] flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center bg-[#FBF6E6] rounded-[2px] px-2 py-0.5 border border-[#E8A317]/40 shrink-0"
          >
            <img
              src="/images/logo.webp"
              alt={t.brand.logoAlt}
              className="h-8 lg:h-9 w-auto object-contain"
              decoding="async"
            />
          </a>

          <nav
            aria-label={t.nav.primaryNavLabel}
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_SECTIONS.map((item) => {
              const label = t.nav[item.key];
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`py-1.5 text-[15px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#E8A317] border-[#E8A317]'
                      : 'text-[#FFF6E5]/90 border-transparent hover:text-[#E8A317]'
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle lang={lang} onChange={handleLanguageChange} />

            <div className="hidden lg:block">
              <Button
                variant="primary"
                href={heroWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                showWhatsappIcon
                className="min-h-[38px] px-3.5 py-2 text-[14px]"
              >
                {t.hero.primaryCta}
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[2px] text-[#FFF6E5] hover:bg-black/20 transition-transform duration-200 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X size={22} strokeWidth={2} aria-hidden="true" />
              ) : (
                <MoreVertical size={22} strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Header Spacer */}
      <div className="h-[58px] lg:h-[64px]" aria-hidden="true" />

      {/* Animated Slide-In Side Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="absolute inset-0 bg-[#2D1B10]/55 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />

        <aside
          aria-label={t.nav.primaryNavLabel}
          className={`absolute top-0 right-0 bottom-0 w-[280px] max-w-[82vw] bg-[#7A2E1D] text-[#FFF6E5] border-l-2 border-[#E8A317] shadow-2xl flex flex-col justify-between transition-transform duration-300 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            <div className="px-4 h-[58px] flex items-center justify-between border-b border-white/15">
              <a
                href="#top"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center bg-[#FBF6E6] rounded-[2px] px-2 py-0.5"
              >
                <img
                  src="/images/logo.webp"
                  alt={t.brand.logoAlt}
                  className="h-7 w-auto object-contain"
                />
              </a>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.nav.closeMenu}
                className="w-9 h-9 rounded-[2px] inline-flex items-center justify-center text-[#FFF6E5] hover:bg-black/20 transition-colors cursor-pointer"
              >
                <X size={22} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <nav className="p-4 space-y-1">
              {NAV_SECTIONS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center min-h-[44px] px-3 rounded-[2px] text-[16px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E8A317] text-[#2D1B10] font-semibold'
                        : 'text-[#FFF6E5] hover:bg-white/10'
                    }`}
                  >
                    {t.nav[item.key]}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-white/15 space-y-3 bg-[#5C2012]">
            <a
              href={t.brand.phoneHref}
              className="flex items-center gap-2.5 text-[15px] font-semibold text-[#FFF6E5] tabular-nums"
            >
              <Phone size={17} strokeWidth={1.75} className="text-[#E8A317]" aria-hidden="true" />
              <span>{t.brand.phoneDisplay}</span>
            </a>
            <Button
              variant="primary"
              fullWidth
              showWhatsappIcon
              onClick={() => {
                setMobileMenuOpen(false);
                setOrderModalProduct(t.products.items[0]);
              }}
            >
              {t.hero.primaryCta}
            </Button>
          </div>
        </aside>
      </div>

      <main className="flex-1">
        {/* B. Refined Editorial Storefront Hero Section */}
        <section className="relative pt-6 pb-8 sm:pt-8 sm:pb-10 lg:py-12 bg-[#FFF6E5] overflow-hidden border-b border-[#E5D4B3]">
          {/* Subtle Warm Village Horizon Anchored Along Bottom Edge */}
          <div
            className="absolute inset-x-0 bottom-0 h-[140px] sm:h-[180px] lg:h-[220px] pointer-events-none select-none"
            aria-hidden="true"
          >
            <img
              src="/src/assets/images/gav_village_horizon_1796206147197.jpg"
              alt=""
              className="w-full h-full object-cover object-bottom opacity-[0.16] lg:opacity-[0.18]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FFF6E5] via-[#FFF6E5]/55 to-transparent" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              {/* Left: Authoritative Editorial Copy & Dual Action Row */}
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex max-w-full items-start sm:items-center gap-2 rounded-full border border-[#E8A317]/55 bg-[#FBF0D9] px-3 py-2 text-[13px] sm:text-[14px] font-semibold leading-snug text-[#7A2E1D] shadow-sm">
                  <MapPin
                    size={16}
                    strokeWidth={2}
                    className="mt-0.5 sm:mt-0 shrink-0 text-[#8B5A2B]"
                    aria-hidden="true"
                  />
                  <span>{t.brand.locationShort}</span>
                </div>

                <h1 className="text-[32px] sm:text-[40px] lg:text-[50px] font-bold leading-[1.14] text-[#7A2E1D]">
                  {t.hero.headline}
                </h1>

                <p className="text-[16px] md:text-[18px] text-[#4D321F] max-w-[490px] leading-relaxed">
                  {t.hero.subheading}
                </p>

                <div className="grid grid-cols-2 sm:inline-flex items-center gap-3 pt-1">
                  <Button
                    variant="primary"
                    showWhatsappIcon
                    onClick={() => setOrderModalProduct(t.products.items[0])}
                    className="px-3 sm:px-6 text-[14px] sm:text-[15px]"
                  >
                    {t.hero.primaryCta}
                  </Button>
                  <Button
                    variant="secondary"
                    href="#products"
                    className="px-3 sm:px-6 text-[14px] sm:text-[15px]"
                  >
                    {t.hero.secondaryCta}
                  </Button>
                </div>

                <div className="pt-4 mt-2 border-t border-[#E5D4B3] flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-[#4F6B3A] font-medium">
                  {t.hero.trustPoints.map((point) => (
                    <span key={point} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <CheckCircle2
                        size={16}
                        strokeWidth={2}
                        className="text-[#4F6B3A] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Right: Architectural 6-Column Branded Packaging Showcase */}
              <div className="lg:col-span-6">
                <HeroSlider
                  slides={t.hero.slides}
                  prevLabel={t.hero.prevSlideLabel}
                  nextLabel={t.hero.nextSlideLabel}
                  dotLabel={t.hero.slideDotLabel}
                />
              </div>
            </div>
          </div>
        </section>

        {/* C. Products Section — 3-4 Photo Gallery per card + Side-by-Side Price & Order Now + 2D Village Meadow Backdrop */}
        <section
          id="products"
          aria-labelledby="products-heading"
          className="relative py-10 md:py-14 bg-[#FBF0D9] overflow-hidden fade-in-section"
        >
          <div
            className="absolute inset-x-0 bottom-0 h-[140px] sm:h-[200px] pointer-events-none select-none"
            aria-hidden="true"
          >
            <img
              src="/src/assets/images/gav_village_meadow_1796207835238.jpg"
              alt=""
              className="w-full h-full object-cover object-bottom opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FBF0D9] via-[#FBF0D9]/45 to-transparent" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6">
            <SectionHeader
              id="products-heading"
              title={t.products.heading}
              subtitle={t.products.subtitle}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {t.products.items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  pureBadge={t.products.pureBadge}
                  rateUnitLabel={t.products.rateUnitLabel}
                  prevPhotoLabel={t.products.prevPhotoLabel}
                  nextPhotoLabel={t.products.nextPhotoLabel}
                  onOrderClick={(selected) => setOrderModalProduct(selected)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* D. Why Gavthi Pedha + 2D Village Horizon Panorama */}
        <section
          id="why-us"
          aria-labelledby="why-us-heading"
          className="relative pt-10 md:pt-12 pb-24 sm:pb-32 md:pb-36 bg-[#FFF6E5] overflow-hidden fade-in-section"
        >
          <div
            className="absolute inset-x-0 bottom-0 h-[150px] sm:h-[210px] md:h-[250px] pointer-events-none select-none"
            aria-hidden="true"
          >
            <img
              src="/src/assets/images/gav_village_horizon_1796206147197.jpg"
              alt=""
              className="w-full h-full object-cover object-bottom opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FFF6E5] via-[#FFF6E5]/25 to-transparent" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-3.5 sm:px-6">
            <SectionHeader
              id="why-us-heading"
              title={t.whyUs.heading}
              subtitle={t.whyUs.subtitle}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
              <Card className="lg:col-span-5 flex flex-col justify-center gap-5 border-t-4 border-t-[#7A2E1D]">
                <p className="text-[15px] md:text-[16px] text-[#2D1B10]">
                  {t.whyUs.story}
                </p>

                <div className="pt-4 border-t border-[#E5D4B3] grid grid-cols-3 gap-3">
                  {t.whyUs.stats.map((stat) => (
                    <div key={stat.label}>
                      <div className="text-[20px] md:text-[24px] font-bold text-[#7A2E1D] tabular-nums">
                        {stat.value}
                      </div>
                      <div className="mt-0.5 text-[14px] text-[#6E4F33]">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
                {t.whyUs.features.map((feature) => (
                  <FeatureCard key={feature.id} feature={feature} />
                ))}
              </div>
            </div>

            <div className="mt-7 sm:mt-9">
              <div className="flex items-center justify-center gap-3 mb-4 sm:mb-5">
                <span className="h-[1px] w-8 sm:w-14 bg-[#E5D4B3]" aria-hidden="true" />
                <h3 className="text-[18px] sm:text-[21px] font-semibold text-[#7A2E1D] text-center">
                  {t.whyUs.craftReelsHeading}
                </h3>
                <span className="h-[1px] w-8 sm:w-14 bg-[#E5D4B3]" aria-hidden="true" />
              </div>

              <ReelsGrid
                reels={t.whyUs.craftReels}
                labels={t.reviews.labels}
              />
            </div>
          </div>
        </section>

        {/* E. Bulk & Festival Orders */}
        <section
          id="bulk-orders"
          aria-labelledby="bulk-orders-heading"
          className="relative py-10 md:py-12 bg-[#FBF0D9] overflow-hidden fade-in-section"
        >
          <div
            className="absolute inset-x-0 top-0 h-[140px] sm:h-[180px] pointer-events-none select-none"
            aria-hidden="true"
          >
            <img
              src="/src/assets/images/gav_village_backdrop_1796206146128.jpg"
              alt=""
              className="w-full h-full object-cover object-center opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FBF0D9]/65 to-[#FBF0D9]" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6">
            <SectionHeader
              id="bulk-orders-heading"
              title={t.bulkOrders.heading}
              subtitle={t.bulkOrders.subtitle}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-5 space-y-4 pt-1">
                <ul className="space-y-3">
                  {t.bulkOrders.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 text-[15px] md:text-[16px] text-[#2D1B10]"
                    >
                      <span className="w-7 h-7 rounded-[2px] bg-[#FFFDF9] border border-[#E5D4B3] flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle2
                          size={18}
                          strokeWidth={1.75}
                          className="text-[#4F6B3A]"
                          aria-hidden="true"
                        />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[#E5D4B3] space-y-1">
                  <p className="text-[15px] text-[#6E4F33]">
                    {t.bulkOrders.callPrompt}
                  </p>
                  <a
                    href={t.brand.phoneHref}
                    className="inline-flex items-center gap-2 min-h-[42px] text-[21px] font-bold text-[#7A2E1D] hover:text-[#8B5A2B] transition-colors"
                  >
                    <Phone
                      size={20}
                      strokeWidth={1.75}
                      className="text-[#E8A317] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">{t.brand.phoneDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <OrderForm
                  formText={t.bulkOrders.form}
                  products={t.products.items}
                  whatsappNumber={t.brand.whatsappNumber}
                />
              </div>
            </div>
          </div>
        </section>

        {/* F. Sequential 9:16 Video Reels */}
        <ReelsShowcase
          id="reviews"
          headingId="reviews-heading"
          heading={t.reviews.heading}
          subtitle={t.reviews.subtitle}
          reels={t.reviews.items}
          labels={t.reviews.labels}
        />

        {/* G. Compact Contact Section (WhatsApp + Phone Only, No Email) + 2D Village Meadow Backdrop */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="relative pt-10 md:pt-12 pb-20 sm:pb-24 bg-[#FBF0D9] overflow-hidden fade-in-section"
        >
          <div
            className="absolute inset-x-0 bottom-0 h-[150px] sm:h-[210px] pointer-events-none select-none"
            aria-hidden="true"
          >
            <img
              src="/src/assets/images/gav_village_meadow_1796207835238.jpg"
              alt=""
              className="w-full h-full object-cover object-bottom opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FBF0D9] via-[#FBF0D9]/35 to-transparent" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6">
            <SectionHeader
              id="contact-heading"
              title={t.contact.heading}
              subtitle={t.contact.subtitle}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              <Card className="p-4 sm:p-5 flex flex-col justify-center gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-[#E5D4B3]/70">
                  <div className="flex items-start gap-2.5">
                    <User
                      size={19}
                      strokeWidth={1.75}
                      className="text-[#4F6B3A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="leading-snug">
                      <div className="text-[14px] text-[#6E4F33]">{t.contact.ownerLabel}</div>
                      <div className="text-[16px] font-semibold text-[#7A2E1D]">
                        {t.brand.ownerName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock
                      size={19}
                      strokeWidth={1.75}
                      className="text-[#8B5A2B] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="leading-snug">
                      <div className="text-[14px] text-[#6E4F33]">{t.contact.hoursLabel}</div>
                      <div className="text-[15px] font-medium text-[#2D1B10]">
                        {t.contact.hoursValue}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 pb-3 border-b border-[#E5D4B3]/70 leading-snug">
                  <MapPin
                    size={19}
                    strokeWidth={1.75}
                    className="text-[#8B5A2B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[14px] text-[#6E4F33]">{t.contact.addressLabel}</div>
                    <div className="text-[15px] font-medium text-[#2D1B10]">
                      {t.contact.addressValue}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 leading-snug">
                  <div className="flex items-start gap-2.5">
                    <Phone
                      size={19}
                      strokeWidth={1.75}
                      className="text-[#8B5A2B] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-[14px] text-[#6E4F33]">{t.contact.phoneLabel}</div>
                      <a
                        href={t.brand.phoneHref}
                        className="text-[15px] font-semibold text-[#7A2E1D] hover:underline tabular-nums"
                      >
                        {t.brand.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MessageCircle
                      size={19}
                      strokeWidth={1.75}
                      className="text-[#4F6B3A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-[14px] text-[#6E4F33]">{t.contact.whatsappLabel}</div>
                      <a
                        href={contactWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[15px] font-semibold text-[#4F6B3A] hover:underline"
                      >
                        {t.contact.whatsappValue}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5D4B3] grid grid-cols-2 gap-2.5">
                  <Button
                    variant="primary"
                    href={contactWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    showWhatsappIcon
                    className="px-3 text-[14px] sm:text-[15px]"
                  >
                    {t.contact.whatsappButton}
                  </Button>
                  <Button
                    variant="secondary"
                    href={t.brand.phoneHref}
                    leftIcon={<Phone size={17} strokeWidth={1.75} aria-hidden="true" />}
                    className="px-3 text-[14px] sm:text-[15px]"
                  >
                    {t.contact.callButton}
                  </Button>
                </div>
              </Card>

              <div className="p-2 bg-[#FFFDF9] rounded-[2px] border border-[#E5D4B3] shadow-[0_4px_14px_rgba(122,46,29,0.06)] flex h-full flex-col gap-2">
                <iframe
                  title={t.contact.mapTitle}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1225.2852647970085!2d74.89622736673844!3d19.688631862256685!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bdc7e1f43abb379%3A0xb4486dfd2e58b41a!2sNevargaon%2C%20Maharashtra!5e1!3m2!1sen!2sin!4v1796700075813!5m2!1sen!2sin"
                  width="600"
                  height="450"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="block w-full aspect-[4/3] rounded-[2px]"
                />
                <Button
                  variant="secondary"
                  href="https://www.google.com/maps/dir/?api=1&destination=19.688631862256685%2C74.89622736673844"
                  target="_blank"
                  rel="noopener noreferrer"
                  leftIcon={<MapPin size={17} strokeWidth={1.75} aria-hidden="true" />}
                  fullWidth
                >
                  {t.contact.navigateLabel}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* H. Modern Architectural Terracotta Footer with Subtle 2D Village Horizon */}
      <footer
        id="site-footer"
        className="relative overflow-hidden bg-gradient-to-b from-[#7A2E1D] to-[#541B0E] text-[#FFF6E5] border-t-2 border-[#E8A317]"
      >
        <div
          className="absolute inset-0 pointer-events-none select-none"
          aria-hidden="true"
        >
          <img
            src="/src/assets/images/gav_village_horizon_1796206147197.jpg"
            alt=""
            className="w-full h-full object-cover object-bottom opacity-[0.11] mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#7A2E1D]/85 via-[#7A2E1D]/55 to-[#541B0E]/85" />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 py-8 md:py-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/15">
            <div className="space-y-2.5 max-w-[440px]">
              <a
                href="#top"
                className="inline-flex items-center bg-[#FBF6E6] rounded-[2px] px-2.5 py-1 border border-[#E8A317]/40"
              >
                <img
                  src="/images/logo.webp"
                  alt={t.brand.logoAlt}
                  className="h-9 w-auto object-contain"
                />
              </a>
              <p className="text-[14px] sm:text-[15px] text-[#FFF6E5]/85 leading-relaxed">
                {t.footer.tagline}
              </p>
            </div>

            <div className="rounded-[2px] bg-black/20 border border-[#E8A317]/30 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5">
              <div className="space-y-1 text-[14px] sm:text-[15px]">
                <div>
                  <a
                    href={t.brand.phoneHref}
                    className="inline-flex items-center gap-2 font-semibold text-[#FFF6E5] hover:text-[#E8A317] transition-colors tabular-nums"
                  >
                    <Phone size={16} strokeWidth={1.75} className="text-[#E8A317]" aria-hidden="true" />
                    <span>{t.brand.phoneDisplay}</span>
                  </a>
                </div>
                <div>
                  <a
                    href={contactWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#FFF6E5]/90 hover:text-[#E8A317] transition-colors"
                  >
                    <MessageCircle size={16} strokeWidth={1.75} className="text-[#E8A317]" aria-hidden="true" />
                    <span>{t.footer.whatsappLabel}</span>
                  </a>
                </div>
              </div>

              <Button
                variant="primary"
                showWhatsappIcon
                onClick={() => setOrderModalProduct(t.products.items[0])}
                className="px-4 text-[14px]"
              >
                {t.hero.primaryCta}
              </Button>
            </div>
          </div>

          <nav
            aria-label={t.nav.primaryNavLabel}
            className="py-4 border-b border-white/15 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {NAV_SECTIONS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="text-[14px] sm:text-[15px] font-medium text-[#FFF6E5]/90 hover:text-[#E8A317] transition-colors whitespace-nowrap"
                >
                  {t.nav[item.key]}
                </a>
              ))}
            </div>
            <div className="text-[14px] font-medium text-[#E8A317]">
              {t.brand.ownerLabel}: {t.brand.ownerName}
            </div>
          </nav>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 items-center text-[13px] text-[#FFF6E5]/75">
            <div>{t.footer.copyright}</div>
            <div className="sm:text-right lg:text-center">{t.footer.cities}</div>
            <a
              href="https://www.instagram.com/nagesh_rathod_9/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#E8A317] bg-[#E8A317] px-3 py-1.5 font-semibold text-[#2D1B10] shadow-sm transition-colors hover:bg-[#F3C95D] hover:border-[#F3C95D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8A317] sm:col-span-2 sm:justify-self-end lg:col-span-1"
            >
              <span>{t.footer.designedBy}</span>
              <span className="font-bold">Nagesh Rathod</span>
              <Instagram size={14} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {/* Scroll-triggered Mobile Bottom Action Bar */}
      {showMobileBar && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFF6E5]/95 backdrop-blur-sm border-t border-[#E5D4B3] px-3 py-2 shadow-[0_-4px_14px_rgba(122,46,29,0.12)]">
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="primary"
              showWhatsappIcon
              onClick={() => setOrderModalProduct(t.products.items[0])}
              className="min-h-[40px] px-3 py-2 text-[14px]"
            >
              {t.hero.primaryCta}
            </Button>
            <Button
              variant="secondary"
              href={t.brand.phoneHref}
              leftIcon={<Phone size={17} strokeWidth={1.75} aria-hidden="true" />}
              className="min-h-[40px] px-3 py-2 text-[14px]"
            >
              {t.mobileBar.call}
            </Button>
          </div>
        </div>
      )}

      {/* Interactive Product Order Modal */}
      <ProductOrderModal
        isOpen={orderModalProduct !== null}
        initialProduct={orderModalProduct}
        products={t.products.items}
        modalText={t.orderModal}
        whatsappNumber={t.brand.whatsappNumber}
        onClose={() => setOrderModalProduct(null)}
      />
    </div>
  );
}
