import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator, Mail, Phone, Info } from 'lucide-react';

type ColorRange = '2-4' | '5-8';
type NfcOption = 'without' | 'with';

interface ClubPricingRow {
  minQty: number;
  label: string;
  prices: {
    '2-4': { without: number; with: number };
    '5-8': { without: number; with: number };
  };
}

const CLUB_PRICING_ROWS: ClubPricingRow[] = [
  {
    minQty: 10,
    label: '10 unitats',
    prices: {
      '2-4': { without: 4.8, with: 6.2 },
      '5-8': { without: 5.8, with: 7.2 },
    },
  },
  {
    minQty: 20,
    label: '20 unitats',
    prices: {
      '2-4': { without: 4.1, with: 5.4 },
      '5-8': { without: 4.9, with: 6.2 },
    },
  },
  {
    minQty: 35,
    label: '35 unitats',
    prices: {
      '2-4': { without: 3.5, with: 4.7 },
      '5-8': { without: 4.2, with: 5.4 },
    },
  },
  {
    minQty: 50,
    label: '50 unitats',
    prices: {
      '2-4': { without: 3.1, with: 4.2 },
      '5-8': { without: 3.7, with: 4.8 },
    },
  },
  {
    minQty: 100,
    label: '100 unitats',
    prices: {
      '2-4': { without: 2.6, with: 3.6 },
      '5-8': { without: 3.1, with: 4.1 },
    },
  },
];

const QUICK_QUANTITIES = [10, 20, 30, 35, 50, 100];

const MATRIX_COLUMNS: {
  colorRange: ColorRange;
  nfc: NfcOption;
  header: string;
}[] = [
  { colorRange: '2-4', nfc: 'without', header: '2-4 colors (Sense NFC)' },
  { colorRange: '2-4', nfc: 'with', header: '2-4 colors (Amb NFC)' },
  { colorRange: '5-8', nfc: 'without', header: '5-8 colors (Sense NFC)' },
  { colorRange: '5-8', nfc: 'with', header: '5-8 colors (Amb NFC)' },
];

function formatEuro(amount: number): string {
  return amount.toFixed(2).replace('.', ',') + ' €';
}

function getTierForQuantity(qty: number): ClubPricingRow {
  if (qty < 10) return CLUB_PRICING_ROWS[0];
  let matched = CLUB_PRICING_ROWS[0];
  for (const row of CLUB_PRICING_ROWS) {
    if (qty >= row.minQty) {
      matched = row;
    }
  }
  return matched;
}

export default function ClubPricingPage() {
  const [quantity, setQuantity] = useState<number>(30);
  const [colorRange, setColorRange] = useState<ColorRange>('2-4');
  const [nfcOption, setNfcOption] = useState<NfcOption>('without');

  const safeQuantity = Number.isFinite(quantity) && quantity > 0 ? Math.min(quantity, 1000) : 10;
  const isBelowClubMinimum = safeQuantity < 10;
  const appliedTier = getTierForQuantity(safeQuantity);
  const unitPrice = appliedTier.prices[colorRange][nfcOption];
  const estimatedTotal = safeQuantity * unitPrice;

  const handleQuantityInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (Number.isNaN(val)) {
      setQuantity(0);
    } else {
      setQuantity(Math.max(0, Math.min(1000, val)));
    }
  };

  const nfcLabel = nfcOption === 'with' ? 'Amb NFC (enllaç web)' : 'Sense NFC';
  const emailSubject = encodeURIComponent(
    `Pressupost Club — ${safeQuantity} clauers 3D (${colorRange} colors, ${nfcLabel})`
  );
  const emailBody = encodeURIComponent(
    `Hola Hablack,\n\nEns agradaria demanar pressupost per a una comanda de clauers personalitzats:\n\n- Quantitat aproximada: ${safeQuantity} unitats\n- Colors: ${colorRange} colors\n- Opció NFC: ${nfcLabel}${
      nfcOption === 'with' ? '\n- Pàgina web per enllaçar amb l’NFC: ' : ''
    }\n- Tram aplicat: ${appliedTier.label} (${formatEuro(unitPrice)}/unitat)\n- Total orientatiu: ${formatEuro(estimatedTotal)}\n\nAdjunto l'escut o logotip!`
  );

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 space-y-12">
      {/* Header */}
      <div className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-sm font-medium text-primary-600 mb-2">
          Clubs esportius, empreses i entitats
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold font-heading text-slate-900 tracking-tight">
          Tarifes per Volum de Clauers 3D
        </h1>
        <p className="mt-3 text-lg text-slate-600 leading-relaxed">
          Preus per clauer segons quantitat, nombre de colors i integració de xip NFC per portar directament a la teva pàgina web. Tots inclouen impressió 3D, anella, mosquetó i bosseta petita.
        </p>
      </div>

      {/* Main Split: 5-Column Pricing Table (Left) + Interactive Calculator (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: Pricing Table & Mandatory Note */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="xl:col-span-7 space-y-6"
        >
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold font-heading text-slate-900">
                  Tarifa de preus per clauer (Impressió 3D + Anella + Mosquetó)
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Fes clic a qualsevol preu de la taula per carregar-lo a la calculadora
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-500 whitespace-nowrap shrink-0">
                EUR / unitat
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-4 sm:px-5 whitespace-nowrap">Quantitat</th>
                    {MATRIX_COLUMNS.map((col) => {
                      const isActiveCol =
                        col.colorRange === colorRange && col.nfc === nfcOption;
                      return (
                        <th
                          key={col.header}
                          className={`py-3.5 px-3 sm:px-4 transition-colors ${
                            isActiveCol ? 'text-primary-700 bg-primary-50/70' : ''
                          }`}
                        >
                          {col.header}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {CLUB_PRICING_ROWS.map((row) => {
                    const isSelectedRow =
                      !isBelowClubMinimum && appliedTier.minQty === row.minQty;

                    return (
                      <tr
                        key={row.minQty}
                        className={`transition-colors ${
                          isSelectedRow ? 'bg-slate-50/70' : 'hover:bg-slate-50/50'
                        }`}
                      >
                        <td
                          onClick={() => setQuantity(row.minQty)}
                          className={`py-4 px-4 sm:px-5 font-semibold whitespace-nowrap cursor-pointer ${
                            isSelectedRow ? 'text-primary-700' : 'text-slate-900'
                          }`}
                        >
                          {row.label}
                        </td>

                        {MATRIX_COLUMNS.map((col) => {
                          const price = row.prices[col.colorRange][col.nfc];
                          const isExactActiveCell =
                            isSelectedRow &&
                            col.colorRange === colorRange &&
                            col.nfc === nfcOption;
                          const isActiveColumn =
                            col.colorRange === colorRange && col.nfc === nfcOption;

                          return (
                            <td
                              key={`${row.minQty}-${col.colorRange}-${col.nfc}`}
                              onClick={() => {
                                setQuantity(row.minQty);
                                setColorRange(col.colorRange);
                                setNfcOption(col.nfc);
                              }}
                              className={`py-4 px-3 sm:px-4 font-mono tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                                isExactActiveCell
                                  ? 'bg-primary-600 text-white font-bold'
                                  : isActiveColumn
                                    ? 'bg-primary-50/50 text-slate-900 font-semibold'
                                    : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {formatEuro(price)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Explanatory Note below the table */}
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
            <Info className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700 leading-relaxed">
              Per a comandes amb quantitats intermèdies, s'aplicarà el preu per unitat del tram immediatament inferior (per exemple, si demanes 30 clauers de 2-4 colors sense NFC, el preu serà de 4,10 €/unitat).
            </p>
          </div>
        </motion.section>

        {/* Right: Multi-Option Interactive Calculator */}
        <motion.aside
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.05 }}
          className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-heading text-slate-900">
                Calculadora de Pressupost
              </h2>
              <p className="text-xs text-slate-500">
                Tria quantitat, colors i si vols xip NFC cap al teu web
              </p>
            </div>
          </div>

          {/* Color Range Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-700">
              Nombre de colors
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setColorRange('2-4')}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  colorRange === '2-4'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2-4 colors
              </button>
              <button
                type="button"
                onClick={() => setColorRange('5-8')}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  colorRange === '5-8'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                5-8 colors
              </button>
            </div>
          </div>

          {/* NFC Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-700">
              Xip NFC per portar a la pàgina web
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setNfcOption('without')}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  nfcOption === 'without'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sense NFC
              </button>
              <button
                type="button"
                onClick={() => setNfcOption('with')}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  nfcOption === 'with'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Amb NFC (Web)
              </button>
            </div>
          </div>

          {/* Quantity Input + Slider */}
          <div className="space-y-3.5 pt-1">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="club-quantity"
                className="text-sm font-medium text-slate-700"
              >
                Nombre de clauers
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="club-quantity"
                  type="number"
                  min={1}
                  max={1000}
                  value={quantity || ''}
                  onChange={handleQuantityInput}
                  className="w-24 px-3 py-2 text-right font-mono tabular-nums font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white"
                />
                <span className="text-sm text-slate-500">unitats</span>
              </div>
            </div>

            <input
              type="range"
              aria-label="Selector de quantitat de clauers"
              min={10}
              max={150}
              step={1}
              value={Math.max(10, Math.min(150, safeQuantity))}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUANTITIES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuantity(preset)}
                  className={`px-3 py-1.5 text-xs font-mono tabular-nums font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    safeQuantity === preset
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {preset} u.
                </button>
              ))}
            </div>
          </div>

          {/* Calculation Breakdown */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-2.5">
            {isBelowClubMinimum ? (
              <p className="text-sm text-slate-700 leading-relaxed">
                Les tarifes de volum s’apliquen a partir de <strong>10 unitats</strong>. Per a comandes més petites, contacta per obtenir un pressupost personalitzat.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Modalitat</span>
                  <span className="font-medium text-slate-900">
                    {colorRange} colors · {nfcOption === 'with' ? 'Amb NFC' : 'Sense NFC'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Tram aplicat</span>
                  <span className="font-medium text-slate-900">{appliedTier.label}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Preu per unitat</span>
                  <span className="font-mono tabular-nums font-semibold text-primary-600">
                    {formatEuro(unitPrice)} / unitat
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-slate-900">
                    Total estimat ({safeQuantity} clauers)
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {formatEuro(estimatedTotal)}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Direct Conversion CTAs */}
          <div className="space-y-3 pt-1">
            <a
              href={`mailto:hablackplus@gmail.com?subject=${emailSubject}&body=${emailBody}`}
              className="w-full inline-flex items-center justify-center px-5 py-3.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4 mr-2 shrink-0" />
              Sol·licitar {safeQuantity} clauers per correu
            </a>

            <a
              href="tel:+34606519975"
              className="w-full inline-flex items-center justify-center px-5 py-3.5 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 mr-2 shrink-0 text-primary-600" />
              Trucar ara: +34 606 51 99 75
            </a>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
