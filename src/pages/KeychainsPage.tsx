import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ShieldCheck,
  Type,
  QrCode,
  ExternalLink,
  Mail,
  Check,
  Phone,
  Globe,
} from 'lucide-react';

import crestSanLuis from '../assets/images/crest_clasp_san_luis_1795968728216.jpg';
import crestPenyaGirona from '../assets/images/crest_fix2_penya_girona_1795969926381.jpg';
import crestTtRipoll from '../assets/images/crest_clasp_tt_ripoll_1795968788185.jpg';
import crestHcSalt from '../assets/images/crest_clasp_hc_salt_1795968830431.jpg';
import crestHablack from '../assets/images/crest_clasp_hablack_1795968788230.jpg';
import crestStg from '../assets/images/crest_fix2_stg_1795969926485.jpg';
import crestTtBisbal from '../assets/images/crest_fix_tt_bisbal_1795969828509.jpg';
import crestCerva from '../assets/images/crest_clasp_cerva_1795968711349.jpg';
import crestMascota from '../assets/images/crest_fix_mascota_1795969832202.jpg';
import crestBraseriaSarria from '../assets/images/crest_white_braseria_sarria_v2.jpg';
import crestAvapGirona from '../assets/images/crest_clasp_avap_girona_1795968710286.jpg';

import customNameImg1 from '../assets/images/name_clasp_liam_1795968711932.jpg';
import customNameImg2 from '../assets/images/name_fix_sofia_1795969829923.jpg';
import customNameImg3 from '../assets/images/name_clasp_marc_1795968712017.jpg';

import qrImg1 from '../assets/images/qr_fix_slate_1795969926239.jpg';
import qrImg3 from '../assets/images/qr_fix_navy_1795969928177.jpg';

import makerworldFiguresImg from '../assets/images/makerworld_flexi_figures_1795967815810.jpg';

interface KeychainsPageProps {
  onNavigate: (page: string) => void;
}

type CategoryFilter = 'all' | 'clubs' | 'personal' | 'qr' | 'makerworld';

interface CarouselSlide {
  src: string;
  alt: string;
}

interface KeychainOption {
  id: string;
  category: Exclude<CategoryFilter, 'all'>;
  categoryLabel: string;
  title: string;
  description: string;
  highlights: string[];
  images: CarouselSlide[];
  fallbackIcon: React.ComponentType<{ className?: string }>;
  isMakerWorld?: boolean;
}

const SPORTS_CREST_SLIDES: CarouselSlide[] = [
  { src: crestSanLuis, alt: 'Clauer 3D C.F.S. San Luis de Palafolls amb anella i mosquetó' },
  { src: crestPenyaGirona, alt: 'Clauer 3D Penya Barcelonista de Girona amb anella i mosquetó' },
  { src: crestTtRipoll, alt: 'Clauer 3D Tennis Taula Ripoll amb anella i mosquetó' },
  { src: crestHcSalt, alt: 'Clauer 3D H.C. Salt amb anella i mosquetó' },
  { src: crestHablack, alt: 'Clauer 3D logotip Hablack amb anella i mosquetó' },
  { src: crestStg, alt: 'Clauer 3D inicials STG amb anella i mosquetó' },
  { src: crestTtBisbal, alt: 'Clauer 3D Club Tennis de Taula La Bisbal amb anella i mosquetó' },
  { src: crestCerva, alt: 'Clauer 3D C.E.R.V.A. amb anella i mosquetó' },
  { src: crestMascota, alt: 'Clauer 3D mascota personalitzada amb anella i mosquetó' },
  { src: crestBraseriaSarria, alt: 'Clauer 3D Bar Restaurant Braseria de Sarrià amb anella i mosquetó' },
  { src: crestAvapGirona, alt: 'Clauer 3D Club Voleibol AVAP Girona amb anella i mosquetó' },
];

const KEYCHAIN_OPTIONS: KeychainOption[] = [
  {
    id: 'sports-crest',
    category: 'clubs',
    categoryLabel: 'Esport i Clubs',
    title: 'Escut Esportiu en Relleu',
    description:
      'Dissenyat per a clubs esportius, escoles i penyes. Reproduïm l’escut oficial amb volums definits i anella d’acer inoxidable reforçada.',
    highlights: [
      'Fins a 8 colors en una mateixa peça',
      'Inclou anella, mosquetó i bosseta petita',
      'Opció d’integrar un NFC que porti a la teva pàgina web',
      'Opció d’afegir dorsal o nom al revers',
      'Descomptes especials a partir de 10 unitats',
    ],
    images: SPORTS_CREST_SLIDES,
    fallbackIcon: ShieldCheck,
  },
  {
    id: 'custom-name',
    category: 'personal',
    categoryLabel: 'Personalitzats',
    title: 'Nom Personalitzat 3D',
    description:
      'Clauers lleugers i resistents amb tipografia moderna en relleu. Ideals per a motxilles escolars, bosses d’entrenament, regals o identificació d’equips.',
    highlights: [
      'Tipografia neta amb cantells arrodonits',
      'Combinació lliure de base i color de lletra',
      'Inclou anella, mosquetó i bosseta petita',
      'Opció d’integrar un NFC que porti a la teva pàgina web',
    ],
    images: [
      { src: customNameImg1, alt: 'Clauer 3D amb nom personalitzat blau i blanc' },
      { src: customNameImg2, alt: 'Clauer 3D arrodonit amb nom en color corall i blanc' },
      { src: customNameImg3, alt: 'Clauer 3D esportiu amb nom i dorsal en blau marí i daurat' },
    ],
    fallbackIcon: Type,
  },
  {
    id: 'qr-only',
    category: 'qr',
    categoryLabel: 'Codi QR',
    title: 'Clauer amb Codi QR',
    description:
      'Connecta directament amb la web del teu club, el teu perfil social, targeta de contacte o telèfon d’emergència escanejant el codi QR en relleu amb qualsevol mòbil.',
    highlights: [
      'Codi QR físic en relleu d’alt contrast',
      'Lectura ràpida amb la càmera de qualsevol telèfon',
      'Inclou anella, mosquetó i bosseta petita',
      'Opció d’afegir també NFC que porti a la teva pàgina web',
    ],
    images: [
      { src: qrImg1, alt: 'Clauer 3D gris pissarra amb codi QR en relleu, una anella i un mosquetó' },
      { src: qrImg3, alt: 'Clauer 3D blau marí i blanc amb codi QR, una anella i un mosquetó' },
    ],
    fallbackIcon: QrCode,
  },
  {
    id: 'makerworld',
    category: 'makerworld',
    categoryLabel: 'MakerWorld',
    title: 'Models de MakerWorld (Clauers, Figures i Més)',
    description:
      'Explora el catàleg immens de MakerWorld: no només hi ha clauers, també pots triar figures o qualsevol model que hi trobis i enviar-me l’enllaç per correu perquè te l’imprimeixi en 3D.',
    highlights: [
      'Clauers, figures decoratives o qualsevol model de MakerWorld',
      'Si esculls un clauer, inclou anella, mosquetó, bosseta petita i opció d’NFC per portar al teu web',
      'Envia’ns l’enllaç directe a hablackplus@gmail.com',
    ],
    images: [
      { src: makerworldFiguresImg, alt: 'Figures articulades i miniatures impreses en 3D de MakerWorld' },
      { src: '/model3.jpg', alt: 'Model personalitzat de trofeu imprès en 3D multicolor' },
      { src: '/model4.jpg', alt: 'Model circular en relleu imprès en 3D amb acabat net' },
    ],
    fallbackIcon: Globe,
    isMakerWorld: true,
  },
];

const FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Tots els estils' },
  { id: 'clubs', label: 'Esport i Clubs' },
  { id: 'personal', label: 'Personalitzats' },
  { id: 'qr', label: 'Codi QR' },
  { id: 'makerworld', label: 'MakerWorld' },
];

interface KeychainCarouselProps {
  slides: CarouselSlide[];
  title: string;
  FallbackIcon: React.ComponentType<{ className?: string }>;
  isHovered: boolean;
}

const pageFlipVariants = {
  enter: (dir: number) =>
    dir < 0
      ? {
          rotateY: -102,
          opacity: 0.25,
          scale: 1,
          zIndex: 20,
        }
      : {
          rotateY: 0,
          opacity: 0.85,
          scale: 0.98,
          zIndex: 10,
        },
  center: {
    rotateY: 0,
    opacity: 1,
    scale: 1,
    zIndex: 15,
  },
  exit: (dir: number) =>
    dir < 0
      ? {
          rotateY: 0,
          opacity: 0,
          scale: 0.98,
          zIndex: 10,
        }
      : {
          rotateY: -105,
          opacity: 0,
          scale: 1,
          zIndex: 20,
        },
};

function KeychainCarousel({
  slides,
  title,
  FallbackIcon,
  isHovered,
}: KeychainCarouselProps) {
  const [[activeIndex, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!isHovered || slides.length <= 1 || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setSlideState(([prev]) => [(prev + 1) % slides.length, 1]);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [isHovered, slides.length, prefersReducedMotion]);

  const currentSlide = slides[activeIndex] || slides[0];
  const isFailed = failedSlides[activeIndex];

  return (
    <div
      className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-200 select-none"
      style={{ perspective: 1400 }}
    >
      {/* Subtle book spine crease highlight on left edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/15 to-transparent z-30"
      />

      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={currentSlide.src}
          custom={direction}
          variants={prefersReducedMotion ? undefined : pageFlipVariants}
          initial={prefersReducedMotion ? { opacity: 1 } : 'enter'}
          animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
          exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
          }}
          className="absolute inset-0 w-full h-full shadow-lg"
        >
          {!isFailed ? (
            <img
              src={currentSlide.src}
              alt={currentSlide.alt}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedSlides((prev) => ({ ...prev, [activeIndex]: true }))
              }
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-6 text-center">
              <FallbackIcon className="w-12 h-12 text-primary-600 mb-3" />
              <span className="font-heading font-semibold text-slate-800">{title}</span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function KeychainsPage({ onNavigate }: KeychainsPageProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  const visibleItems =
    activeFilter === 'all'
      ? KEYCHAIN_OPTIONS
      : KEYCHAIN_OPTIONS.filter((item) => item.category === activeFilter);

  const makerWorldMailHref =
    "mailto:hablackplus@gmail.com?subject=Model%20de%20MakerWorld%20per%20imprimir&body=Hola%20Hablack%2C%0A%0AHe%20trobat%20aquest%20model%20(clauer%2C%20figura%20o%20pe%C3%A7a)%20a%20MakerWorld%20i%20m'agradaria%20demanar%20pressupost%3A%0A%0A-%20Enlla%C3%A7%20de%20MakerWorld%3A%20%0A-%20Colors%20desitjats%3A%20%0A-%20Quantitat%3A%20";

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 space-y-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary-600 mb-2">
            Catàleg de fabricació 3D
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold font-heading text-slate-900 tracking-tight">
            Opcions de Clauers 3D
          </h1>
          <p className="mt-3 text-lg text-slate-600 leading-relaxed">
            Explora els diferents estils de clauers personalitzats o escull qualsevol clauer, figura o model directament de MakerWorld per encarregar-lo a mida.
          </p>
        </div>

        {/* Segmented Filter Controls */}
        <div
          role="tablist"
          aria-label="Filtrar estils de clauers"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl self-start lg:self-end"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {visibleItems.map((item, index) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            onMouseEnter={() => setHoveredCardId(item.id)}
            onMouseLeave={() =>
              setHoveredCardId((current) => (current === item.id ? null : current))
            }
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
          >
            {/* 4:3 Book Page-Turn Carousel */}
            <KeychainCarousel
              slides={item.images}
              title={item.title}
              FallbackIcon={item.fallbackIcon}
              isHovered={hoveredCardId === item.id}
            />

            {/* Card Content */}
            <div className="p-6 sm:p-8 flex flex-col flex-1">
              <p className="text-xs font-medium text-primary-600 mb-2">
                {item.categoryLabel}
              </p>

              <h2 className="text-2xl font-bold font-heading text-slate-900 mb-3">
                {item.title}
              </h2>

              <p className="text-slate-600 leading-relaxed mb-6">
                {item.description}
              </p>

              <ul className="space-y-2.5 mb-8 text-sm text-slate-700 border-t border-slate-100 pt-5">
                {item.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-primary-600 mt-0.5 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                {item.isMakerWorld ? (
                  <>
                    <a
                      href="https://makerworld.com/es"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Anar a MakerWorld
                      <ExternalLink className="w-4 h-4 ml-1.5" />
                    </a>
                    <a
                      href={makerWorldMailHref}
                      className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Mail className="w-4 h-4 mr-1.5" />
                      Enviar model per correu
                    </a>
                  </>
                ) : (
                  <button
                    onClick={() => onNavigate('request')}
                    className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Demanar aquest estil
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Club Pricing Callout Strip */}
      <section className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary-600 mb-1">
            Comandes en volum
          </p>
          <h2 className="text-2xl font-bold font-heading text-slate-900 mb-2">
            Encàrrecs per a clubs esportius, escoles o entitats?
          </h2>
          <p className="text-slate-600">
            Consulta els trams de preu per volum des de 10 fins a 100 unitats i calcula el pressupost exacte amb la calculadora interactiva.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigate('club-pricing')}
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Veure Tarifes Clubs
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
          <a
            href="tel:+34606519975"
            className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Phone className="w-4 h-4 mr-2" />
            +34 606 51 99 75
          </a>
        </div>
      </section>
    </div>
  );
}
