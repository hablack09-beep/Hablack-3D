import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Star,
  User,
  Trash2,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { supabase, RessenyaRow } from '../lib/supabase';

interface ReviewsPageProps {
  isAdmin?: boolean;
}

function formatReviewDate(isoDate?: string): string {
  if (!isoDate) return 'Ara mateix';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return new Intl.DateTimeFormat('ca-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export default function ReviewsPage({ isAdmin = false }: ReviewsPageProps) {
  const [reviews, setReviews] = useState<RessenyaRow[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [nom, setNom] = useState('');
  const [estrelles, setEstrelles] = useState<number>(5);
  const [hoverStar, setHoverStar] = useState<number | null>(null);
  const [comentari, setComentari] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | number | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const formRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const fetchReviews = async () => {
    setLoadingReviews(true);
    setLoadError(null);

    try {
      const { data, error } = await supabase
        .from('ressenyes')
        .select('id, created_at, nom, estrelles, comentari')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setReviews((data as RessenyaRow[]) || []);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? `No s'han pogut carregar les ressenyes: ${err.message}`
          : "No s'han pogut carregar les ressenyes."
      );
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const totalReviews = reviews.length;
  const averageNumeric =
    totalReviews > 0
      ? reviews.reduce((sum, r) => sum + Math.min(5, Math.max(1, Number(r.estrelles) || 5)), 0) /
        totalReviews
      : 0;
  const averageDisplay = averageNumeric.toFixed(1);
  const roundedStars = Math.round(averageNumeric);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    const trimmedNom = nom.trim();
    const trimmedComentari = comentari.trim();
    const safeStars = Math.min(5, Math.max(1, Math.round(estrelles)));

    if (!trimmedNom || !trimmedComentari) {
      setSubmitError('Introdueix el teu nom i el teu comentari per publicar la ressenya.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('ressenyes')
        .insert([
          {
            nom: trimmedNom,
            estrelles: safeStars,
            comentari: trimmedComentari,
          },
        ])
        .select('id, created_at, nom, estrelles, comentari')
        .single();

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        setReviews((prev) => [data as RessenyaRow, ...prev]);
      } else {
        await fetchReviews();
      }

      setNom('');
      setEstrelles(5);
      setHoverStar(null);
      setComentari('');
      setSubmitSuccess('Gràcies! La teva ressenya s’ha publicat correctament.');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? `No s'ha pogut desar la ressenya: ${err.message}`
          : "No s'ha pogut desar la ressenya. Torna-ho a provar."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReview = async (id: string | number) => {
    setDeleteError(null);
    setDeletingId(id);

    try {
      const { error } = await supabase.from('ressenyes').delete().eq('id', id);

      if (error) {
        throw new Error(error.message);
      }

      setReviews((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? `No s'ha pogut eliminar la ressenya: ${err.message}`
          : "No s'ha pogut eliminar la ressenya."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const activeStarPreview = hoverStar ?? estrelles;

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 space-y-12">
      {/* Header + Real Average Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary-600 mb-2">
            Experiències reals
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold font-heading text-slate-900 tracking-tight">
            Opinions dels Clients
          </h1>
          <p className="mt-3 text-lg text-slate-600 leading-relaxed">
            Descobreix què opinen particulars i clubs esportius que ja porten els seus clauers personalitzats en 3D.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div
              className="flex items-center text-amber-400"
              aria-label={
                totalReviews > 0
                  ? `Puntuació mitjana ${averageDisplay} sobre 5`
                  : 'Sense valoracions encara'
              }
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    totalReviews > 0 && star <= roundedStars
                      ? 'fill-current text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono tabular-nums text-lg font-bold text-slate-900">
              {totalReviews > 0 ? `${averageDisplay}/5` : '—/5'}
            </span>
            <span className="text-sm text-slate-500">
              · <span className="font-mono tabular-nums">{totalReviews}</span>{' '}
              {totalReviews === 1 ? 'valoració' : 'valoracions'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToForm}
          className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-end"
        >
          <MessageSquare className="w-4 h-4 mr-2 shrink-0" />
          Deixar una opinió
        </button>
      </div>

      {/* Inline Add Review Form */}
      <section
        ref={formRef}
        id="formulari-ressenya"
        aria-labelledby="add-review-title"
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8"
      >
        <div className="max-w-3xl">
          <h2
            id="add-review-title"
            className="text-2xl font-bold font-heading text-slate-900 mb-1.5"
          >
            Explica’ns la teva experiència
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Si ja tens el teu clauer o figura 3D de Hablack&apos;s 3d, comparteix la teva valoració amb altres clients.
          </p>

          {submitSuccess && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium leading-relaxed">{submitSuccess}</p>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium leading-relaxed">{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
              {/* Nom */}
              <div>
                <label
                  htmlFor="review-author"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Nom <span className="text-red-600" aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="review-author"
                  type="text"
                  required
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="El teu nom"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
                />
              </div>

              {/* Estrelles clicables */}
              <div>
                <span className="block text-sm font-medium text-slate-800 mb-1.5">
                  Puntuació <span className="font-mono tabular-nums text-slate-500">({estrelles}/5)</span>
                </span>
                <div
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2"
                  onMouseLeave={() => setHoverStar(null)}
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= activeStarPreview;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setEstrelles(star)}
                        onMouseEnter={() => setHoverStar(star)}
                        aria-label={`${star} ${star === 1 ? 'estrella' : 'estrelles'}`}
                        aria-pressed={estrelles === star}
                        className="p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-md cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            active ? 'text-amber-400 fill-current' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Comentari */}
            <div>
              <label
                htmlFor="review-comment"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Comentari <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                value={comentari}
                onChange={(e) => setComentari(e.target.value)}
                placeholder="Explica’ns què t’han semblat els teus clauers o figures personalitzades..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors resize-y"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-xs text-slate-500">
                La teva valoració s’afegirà directament a la llista pública d’opinions.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-70 disabled:cursor-not-allowed rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin shrink-0" />
                    Publicant opinió...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2 shrink-0" />
                    Publicar opinió
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {deleteError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-sm font-medium">{deleteError}</p>
          </div>
          <button
            type="button"
            onClick={() => setDeleteError(null)}
            className="text-xs font-medium underline cursor-pointer"
          >
            Amagar
          </button>
        </div>
      )}

      {/* Real Reviews Grid / Loading / Empty */}
      {loadingReviews ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-slate-100" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-slate-100 rounded" />
                    <div className="h-3 w-20 bg-slate-100 rounded" />
                  </div>
                </div>
                <div className="h-4 w-24 bg-slate-100 rounded" />
              </div>
              <div className="h-4 w-full bg-slate-100 rounded" />
              <div className="h-4 w-4/5 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4"
        >
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-sm font-medium text-red-900">{loadError}</p>
          <button
            type="button"
            onClick={fetchReviews}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Tornar a intentar
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <MessageSquare className="w-9 h-9 text-slate-300 mx-auto mb-3" />
          <p className="text-lg font-semibold font-heading text-slate-900">
            Encara no hi ha ressenyes. Sigues el primer a opinar!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((review, index) => {
            const safeRating = Math.min(5, Math.max(1, Number(review.estrelles) || 5));
            const isConfirming = confirmDeleteId === review.id;
            const isDeleting = deletingId === review.id;

            return (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index, 5) * 0.04 }}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold font-heading text-slate-900 leading-tight truncate">
                          {review.nom}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                          {formatReviewDate(review.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className="flex items-center text-amber-400 shrink-0"
                        aria-label={`${safeRating} de 5 estrelles`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= safeRating ? 'fill-current' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>

                      {isAdmin && !isConfirming && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(review.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Eliminar ressenya"
                          aria-label={`Eliminar ressenya de ${review.nom}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    «{review.comentari}»
                  </p>
                </div>

                {isAdmin && isConfirming && (
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-red-700">
                      Vols eliminar aquesta ressenya?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel·lar
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteReview(review.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer disabled:opacity-70"
                      >
                        {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
                        Esborrar
                      </button>
                    </div>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
