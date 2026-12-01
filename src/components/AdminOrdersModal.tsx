import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Search,
  ExternalLink,
  Download,
  Trash2,
  LogOut,
  RefreshCw,
  MessageCircle,
  AlertCircle,
  ShieldAlert,
  Github,
  Loader2,
  ImageOff,
  Maximize2,
  PackageOpen,
} from 'lucide-react';
import {
  supabase,
  ADMIN_EMAIL,
  ORDER_STATUSES,
  ComandaRow,
  OrderStatus,
  normalizeOrderStatus,
  sanitizeSafeHttpUrl,
  formatWhatsAppUrl,
} from '../lib/supabase';

interface AdminOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string | null;
  authChecked: boolean;
  authDeniedMessage: string | null;
  onGitHubLogin: () => Promise<void>;
  onSignOut: () => Promise<void>;
  isLoggingIn: boolean;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pendent: 'bg-amber-50 text-amber-800 border-amber-200',
  'En procés': 'bg-blue-50 text-blue-800 border-blue-200',
  Fet: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Entregat: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

function formatDateCatalan(isoDate?: string): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ca-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function AdminOrdersModal({
  isOpen,
  onClose,
  userEmail,
  authChecked,
  authDeniedMessage,
  onGitHubLogin,
  onSignOut,
  isLoggingIn,
}: AdminOrdersModalProps) {
  const [orders, setOrders] = useState<ComandaRow[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Totes' | OrderStatus>('Totes');

  const [updatingId, setUpdatingId] = useState<string | number | null>(null);
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState<ComandaRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [previewLogoUrl, setPreviewLogoUrl] = useState<{ url: string; nom: string } | null>(null);
  const [downloadingLogo, setDownloadingLogo] = useState(false);

  const isAuthorizedAdmin =
    authChecked && userEmail?.toLowerCase() === ADMIN_EMAIL;

  const fetchOrders = async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingOrders(true);
    setLoadError(null);

    try {
      const { data, error } = await supabase
        .from('comandes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setOrders((data as ComandaRow[]) || []);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? `No s'han pogut carregar les comandes: ${err.message}`
          : 'Error en carregar les comandes.'
      );
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAuthorizedAdmin) {
      fetchOrders();
    }
  }, [isOpen, isAuthorizedAdmin]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewLogoUrl) {
          setPreviewLogoUrl(null);
        } else if (confirmDeleteOrder) {
          setConfirmDeleteOrder(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, previewLogoUrl, confirmDeleteOrder, onClose]);

  const statusCounts = useMemo(() => {
    const counts: Record<'Totes' | OrderStatus, number> = {
      Totes: orders.length,
      Pendent: 0,
      'En procés': 0,
      Fet: 0,
      Entregat: 0,
    };
    for (const row of orders) {
      const st = normalizeOrderStatus(row.estat);
      counts[st] += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((row) => {
      const rowStatus = normalizeOrderStatus(row.estat);
      if (statusFilter !== 'Totes' && rowStatus !== statusFilter) {
        return false;
      }
      if (!query) return true;
      const matchNom = row.nom?.toLowerCase().includes(query);
      const matchTel = row.telefon?.toLowerCase().includes(query);
      return Boolean(matchNom || matchTel);
    });
  }, [orders, searchQuery, statusFilter]);

  const handleStatusChange = async (orderId: string | number, nextStatus: OrderStatus) => {
    setActionError(null);
    const previousOrders = orders;
    setUpdatingId(orderId);

    setOrders((prev) =>
      prev.map((row) => (row.id === orderId ? { ...row, estat: nextStatus } : row))
    );

    try {
      const { error } = await supabase
        .from('comandes')
        .update({ estat: nextStatus })
        .eq('id', orderId);

      if (error) {
        throw new Error(error.message);
      }
    } catch (err) {
      setOrders(previousOrders);
      setActionError(
        err instanceof Error
          ? `No s'ha pogut actualitzar l'estat: ${err.message}`
          : "No s'ha pogut actualitzar l'estat."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteOrder) return;
    const targetId = confirmDeleteOrder.id;
    setDeletingId(targetId);
    setActionError(null);

    try {
      const { error } = await supabase.from('comandes').delete().eq('id', targetId);
      if (error) {
        throw new Error(error.message);
      }
      setOrders((prev) => prev.filter((row) => row.id !== targetId));
      setConfirmDeleteOrder(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? `No s'ha pogut eliminar la comanda: ${err.message}`
          : "No s'ha pogut eliminar la comanda."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownloadLogo = async (url: string, customerName: string) => {
    setDownloadingLogo(true);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Download error');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeName =
        customerName
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '-')
          .replace(/-+/g, '-') || 'logo';
      link.href = blobUrl;
      link.download = `logo-${safeName}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback: direct anchor download handled cleanly in modal
      const fallback = document.createElement('a');
      fallback.href = url;
      fallback.target = '_blank';
      fallback.rel = 'noopener noreferrer';
      document.body.appendChild(fallback);
      fallback.click();
      document.body.removeChild(fallback);
    } finally {
      setDownloadingLogo(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-50 text-slate-900 overflow-y-auto flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Panell d'Administrador"
    >
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/logo_Hablack_s_3d_8844261b.png`}
              alt="Hablack's 3d"
              className="h-8 w-8 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold font-heading text-slate-900 truncate">
                Panell de Comandes
              </h2>
              {isAuthorizedAdmin && (
                <p className="text-xs text-slate-500 truncate">
                  {userEmail} · <span className="font-mono tabular-nums">{orders.length}</span> comandes
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAuthorizedAdmin && (
              <>
                <button
                  type="button"
                  onClick={fetchOrders}
                  disabled={loadingOrders}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingOrders ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Actualitzar</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Tancar sessió</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Tancar panell"
            >
              <X className="w-4 h-4" />
              <span>Tancar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!authChecked ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600 mb-3" />
            <p className="text-sm font-medium">Comprovant sessió...</p>
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="max-w-md mx-auto mt-12 bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold font-heading text-slate-900 mb-2">
              Accés d’Administrador
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Aquest panell és exclusiu per gestionar les comandes de Hablack&apos;s 3d. Inicia sessió amb el compte autoritzat.
            </p>

            {authDeniedMessage && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-2.5 text-left rounded-xl border border-red-200 bg-red-50 p-3.5 text-red-900"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{authDeniedMessage}</p>
              </div>
            )}

            <button
              type="button"
              onClick={onGitHubLogin}
              disabled={isLoggingIn}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-70 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  Connectant amb GitHub...
                </>
              ) : (
                <>
                  <Github className="w-4 h-4 shrink-0" />
                  Iniciar sessió amb GitHub
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Search & Status Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cercar per nom o telèfon..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                {(['Totes', ...ORDER_STATUSES] as const).map((statusOption) => {
                  const active = statusFilter === statusOption;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      onClick={() => setStatusFilter(statusOption)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 border border-slate-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {statusOption}{' '}
                      <span className="font-mono tabular-nums text-slate-400 ml-1">
                        {statusCounts[statusOption]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {loadError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <p className="text-sm font-medium">{loadError}</p>
                </div>
                <button
                  type="button"
                  onClick={fetchOrders}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reintentar
                </button>
              </div>
            )}

            {actionError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <p className="text-sm font-medium">{actionError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActionError(null)}
                  className="text-xs font-medium underline cursor-pointer"
                >
                  Amagar
                </button>
              </div>
            )}

            {/* Orders Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {loadingOrders && orders.length === 0 ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3, 4].map((skeleton) => (
                    <div
                      key={skeleton}
                      className="h-14 rounded-xl bg-slate-100 animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="py-16 px-6 text-center">
                  <PackageOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-base font-semibold font-heading text-slate-900 mb-1">
                    {orders.length === 0
                      ? 'Encara no hi ha cap comanda'
                      : 'Cap comanda coincideix amb els filtres'}
                  </p>
                  <p className="text-sm text-slate-500">
                    {orders.length === 0
                      ? 'Les noves comandes que enviïn els clients apareixeran aquí automàticament.'
                      : 'Prova de netejar la cerca o seleccionar un altre estat.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                        <th className="py-3.5 px-4 whitespace-nowrap">Data</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Nom</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Telèfon</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Logo</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Link NFC</th>
                        <th className="py-3.5 px-4 min-w-[220px]">Text / Detalls</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Estat</th>
                        <th className="py-3.5 px-4 text-right whitespace-nowrap">Accions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredOrders.map((row) => {
                        const rowStatus = normalizeOrderStatus(row.estat);
                        const safeLogoUrl = sanitizeSafeHttpUrl(row.logo_url);
                        const safeNfcUrl = sanitizeSafeHttpUrl(row.link_nfc);
                        const waUrl = formatWhatsAppUrl(row.telefon);

                        return (
                          <tr
                            key={row.id}
                            className="hover:bg-slate-50/70 transition-colors align-top"
                          >
                            {/* Data */}
                            <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                              {formatDateCatalan(row.created_at)}
                            </td>

                            {/* Nom */}
                            <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                              {row.nom}
                            </td>

                            {/* Telèfon + WhatsApp */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex flex-col items-start gap-1.5">
                                <span className="font-mono tabular-nums text-xs text-slate-800">
                                  {row.telefon}
                                </span>
                                {waUrl && (
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors whitespace-nowrap"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                                    WhatsApp
                                  </a>
                                )}
                              </div>
                            </td>

                            {/* Logo */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {safeLogoUrl ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewLogoUrl({
                                        url: safeLogoUrl,
                                        nom: row.nom,
                                      })
                                    }
                                    className="w-11 h-11 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center hover:border-primary-500 transition-colors cursor-pointer shrink-0"
                                    title="Ampliar imatge"
                                  >
                                    <img
                                      src={safeLogoUrl}
                                      alt={`Logo de ${row.nom}`}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-contain p-0.5"
                                    />
                                  </button>
                                  <div className="flex flex-col gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewLogoUrl({
                                          url: safeLogoUrl,
                                          nom: row.nom,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 cursor-pointer"
                                    >
                                      <Maximize2 className="w-3 h-3" />
                                      Veure
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadLogo(safeLogoUrl, row.nom)}
                                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                                    >
                                      <Download className="w-3 h-3" />
                                      Descarregar
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                                  <ImageOff className="w-3.5 h-3.5" />
                                  Sense logo
                                </span>
                              )}
                            </td>

                            {/* Link NFC */}
                            <td className="py-3.5 px-4 max-w-[200px]">
                              {safeNfcUrl ? (
                                <a
                                  href={safeNfcUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2 break-all"
                                >
                                  <span className="line-clamp-2">{safeNfcUrl}</span>
                                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                </a>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>

                            {/* Text / Detalls */}
                            <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-700 max-w-sm whitespace-pre-wrap leading-relaxed">
                              {row.text_personalitzat}
                            </td>

                            {/* Estat */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <select
                                aria-label={`Estat de la comanda de ${row.nom}`}
                                value={rowStatus}
                                disabled={updatingId === row.id}
                                onChange={(e) =>
                                  handleStatusChange(row.id, e.target.value as OrderStatus)
                                }
                                className={`text-xs font-medium rounded-lg border px-2.5 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:opacity-60 ${STATUS_STYLES[rowStatus]}`}
                              >
                                {ORDER_STATUSES.map((statusOption) => (
                                  <option
                                    key={statusOption}
                                    value={statusOption}
                                    className="bg-white text-slate-900"
                                  >
                                    {statusOption}
                                  </option>
                                ))}
                              </select>
                            </td>

                            {/* Eliminar */}
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrder(row)}
                                className="inline-flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                                title="Eliminar comanda"
                                aria-label={`Eliminar comanda de ${row.nom}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* In-app Logo Preview & Download Modal */}
      {previewLogoUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4"
          onClick={() => setPreviewLogoUrl(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-lg font-bold font-heading text-slate-900 truncate">
                Logo de {previewLogoUrl.nom}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewLogoUrl(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                aria-label="Tancar vista prèvia"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-center max-h-[60vh] overflow-hidden">
              <img
                src={previewLogoUrl.url}
                alt={`Logo ampliat de ${previewLogoUrl.nom}`}
                referrerPolicy="no-referrer"
                className="max-h-[54vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <a
                href={previewLogoUrl.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Obrir en pestanya nova
              </a>
              <button
                type="button"
                disabled={downloadingLogo}
                onClick={() =>
                  handleDownloadLogo(previewLogoUrl.url, previewLogoUrl.nom)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors cursor-pointer disabled:opacity-70"
              >
                {downloadingLogo ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Descarregar imatge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteOrder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => !deletingId && setConfirmDeleteOrder(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold font-heading text-slate-900">
              Eliminar comanda?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Estàs segur que vols eliminar definitivament la comanda de{' '}
              <strong className="text-slate-900">{confirmDeleteOrder.nom}</strong>? Aquesta acció no es pot desfer.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setConfirmDeleteOrder(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer disabled:opacity-70"
              >
                {deletingId ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Eliminar comanda
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
