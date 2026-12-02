import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Upload,
  X,
  Send,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import { supabase, sanitizeSafeHttpUrl } from '../lib/supabase';

interface OrderFormSectionProps {
  id?: string;
}

const MAX_LOGO_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export default function OrderFormSection({ id = 'comanda' }: OrderFormSectionProps) {
  const [nom, setNom] = useState('');
  const [telefon, setTelefon] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [linkNfc, setLinkNfc] = useState('');
  const [textPersonalitzat, setTextPersonalitzat] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = e.target.files?.[0] || null;

    if (!file) {
      clearSelectedFile();
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Si us plau, selecciona un fitxer d’imatge vàlid (PNG, JPG, WEBP o SVG).');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_LOGO_SIZE_BYTES) {
      setErrorMessage('La imatge supera el límit màxim de 10 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const clearSelectedFile = () => {
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(null);
    setLogoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const resetForm = () => {
    setNom('');
    setTelefon('');
    setLinkNfc('');
    setTextPersonalitzat('');
    clearSelectedFile();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedNom = nom.trim();
    const trimmedTelefon = telefon.trim();
    const trimmedDetails = textPersonalitzat.trim();
    const trimmedLink = linkNfc.trim();

    if (!trimmedNom || !trimmedTelefon || !trimmedDetails) {
      setErrorMessage('Completa tots els camps obligatoris abans d’enviar la comanda.');
      return;
    }

    let safeNfcUrl: string | null = null;
    if (trimmedLink) {
      safeNfcUrl = sanitizeSafeHttpUrl(trimmedLink);
      if (!safeNfcUrl) {
        setErrorMessage('L’enllaç NFC ha de ser una adreça web vàlida (per exemple, https://elmeuweb.cat).');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      let logoPublicUrl: string | null = null;

      if (logoFile) {
        try {
          const rawExt = logoFile.name.split('.').pop()?.toLowerCase() || '';
          const cleanExt = rawExt.replace(/[^a-z0-9]/g, '') || 'png';
          const fileName = `${Date.now()}.${cleanExt}`;

          const { error: uploadError } = await supabase.storage
            .from('logos')
            .upload(fileName, logoFile, {
              contentType: logoFile.type,
              upsert: true,
            });

          if (uploadError) {
            console.error('Error en pujar la imatge del logo a Supabase Storage:', uploadError);
            logoPublicUrl = null;
          } else {
            const { data: publicUrlData } = supabase.storage
              .from('logos')
              .getPublicUrl(fileName);

            logoPublicUrl = publicUrlData.publicUrl;
          }
        } catch (uploadErr) {
          console.error('Excepció en pujar la imatge del logo a Supabase Storage:', uploadErr);
          logoPublicUrl = null;
        }
      }

      const { error: insertError } = await supabase.from('comandes').insert([
        {
          nom: trimmedNom,
          telefon: trimmedTelefon,
          logo_url: logoPublicUrl,
          link_nfc: safeNfcUrl,
          text_personalitzat: trimmedDetails,
        },
      ]);

      if (insertError) {
        throw new Error(`No s'ha pogut desar la comanda: ${insertError.message}`);
      }

      resetForm();
      setSuccessMessage('Comanda rebuda! Ens posarem en contacte amb tu ben aviat.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Hi ha hagut un error en enviar la comanda. Torna-ho a provar.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id={id}
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10"
      aria-labelledby={`${id}-title`}
    >
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <p className="text-sm font-medium text-primary-600 mb-1.5">
            Encàrrec directe en línia
          </p>
          <h2
            id={`${id}-title`}
            className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 tracking-tight mb-2"
          >
            Fes la teva comanda
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Omple les dades del teu disseny o clauer 3D i adjunta una imatge si tens escut o logotip. Et respondré ben aviat per confirmar els detalls.
          </p>
        </div>

        {successMessage && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-sm font-medium leading-relaxed">{successMessage}</p>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm font-medium leading-relaxed">{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* 1. Nom */}
            <div>
              <label
                htmlFor={`${id}-nom`}
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Nom <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <input
                id={`${id}-nom`}
                type="text"
                required
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="El teu nom o nom del club"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
              />
            </div>

            {/* 2. Número de telèfon */}
            <div>
              <label
                htmlFor={`${id}-telefon`}
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Número de telèfon <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <input
                id={`${id}-telefon`}
                type="tel"
                required
                value={telefon}
                onChange={(e) => setTelefon(e.target.value)}
                placeholder="+34 600 00 00 00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
              />
            </div>
          </div>

          {/* 3. Logo (imatge opcional) */}
          <div>
            <label
              htmlFor={`${id}-logo`}
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Logo <span className="text-xs font-normal text-slate-500">(opcional · imatge del disseny o escut)</span>
            </label>

            {!logoPreview ? (
              <label
                htmlFor={`${id}-logo`}
                className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100/80 hover:border-primary-500 px-5 py-4 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-primary-600 shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-slate-800">
                      Selecciona una imatge des del dispositiu
                    </p>
                    <p className="text-xs text-slate-500">
                      PNG, JPG, WEBP o SVG · Màxim 10 MB
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center px-3.5 py-2 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 whitespace-nowrap shrink-0">
                  Triar fitxer
                </span>
              </label>
            ) : (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 h-14 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={logoPreview}
                      alt="Vista prèvia del logo seleccionat"
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-primary-600 shrink-0" />
                      <span className="truncate">{logoFile?.name}</span>
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      {logoFile ? `${(logoFile.size / 1024).toFixed(0)} KB` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearSelectedFile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Treure
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              id={`${id}-logo`}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>

          {/* 4. Link de la web (NFC opcional) */}
          <div>
            <label
              htmlFor={`${id}-nfc`}
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Link de la web (en cas que vulguis el clauer amb NFC){' '}
              <span className="text-xs font-normal text-slate-500">(opcional)</span>
            </label>
            <input
              id={`${id}-nfc`}
              type="url"
              value={linkNfc}
              onChange={(e) => setLinkNfc(e.target.value)}
              placeholder="https://instagram.com/elteuusuari o la teva web"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
            />
          </div>

          {/* 5. Text o detalls de la comanda */}
          <div>
            <label
              htmlFor={`${id}-detalls`}
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Text o detalls de la comanda <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <textarea
              id={`${id}-detalls`}
              required
              rows={4}
              value={textPersonalitzat}
              onChange={(e) => setTextPersonalitzat(e.target.value)}
              placeholder="Indica el tipus de clauer o figura, colors, nom personalitzat, quantitat d’unitats o qualsevol detall que necessitis..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors resize-y"
            />
          </div>

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-slate-500">
              Els camps marcats amb <span className="text-red-600">*</span> són obligatoris.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 disabled:bg-primary-500/75 disabled:cursor-not-allowed rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin shrink-0" />
                  Enviant comanda...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2 shrink-0" />
                  Enviar comanda
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
