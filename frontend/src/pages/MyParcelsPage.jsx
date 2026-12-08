import { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Package,
  AlertCircle,
  CheckCircle2,
  Truck,
  Clock,
  MapPin,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import ParcelCard from '../components/ParcelCard';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

const TRACKING_STEPS = [
  { key: 'booked', label: 'Booked', icon: Clock },
  { key: 'in-transit', label: 'In Transit', icon: Truck },
  { key: 'out-for-delivery', label: 'Out for Delivery', icon: MapPin },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In-transit' },
  { value: 'out-for-delivery', label: 'Out-for-delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const MyParcelsPage = () => {
  // Mandatory state variables: loading, parcels, error
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Client-side filter & search state
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Tracking timeline selection
  const [trackedTrackingId, setTrackedTrackingId] = useState('');

  // Cancel confirmation dialog state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/parcels/my');
        const list = data.parcels || [];
        setParcels(list);
        if (list.length > 0) {
          setTrackedTrackingId(list[0].trackingId);
        }
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to load your parcels.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, []);

  // Client-side filtering & search on already-fetched parcels (zero extra API calls)
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'all' || parcel.status === statusFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      parcel.trackingId.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleOpenCancelDialog = (trackingId) => {
    const found = parcels.find((p) => p.trackingId === trackingId);
    if (found) {
      setCancelTarget(found);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.patch(`/parcels/${cancelTarget._id}/cancel`);
      const updatedParcel = data.parcel;

      // Update parcel directly in state without refetching the entire list
      setParcels((prev) =>
        prev.map((item) => (item._id === updatedParcel._id ? updatedParcel : item))
      );

      toast.success(`Parcel ${updatedParcel.trackingId} cancelled.`);
      setCancelTarget(null);
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to cancel parcel.';
      toast.error(msg);
    } finally {
      setCancelling(false);
    }
  };

  const trackedParcel =
    parcels.find((p) => p.trackingId === trackedTrackingId) || parcels[0] || null;
  const currentStepIndex = trackedParcel
    ? TRACKING_STEPS.findIndex((s) => s.key === trackedParcel.status)
    : -1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-slide-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101D36] flex items-center gap-2.5">
            <Package className="w-7 h-7 text-[#2563EB]" />
            My Parcels
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View, filter, track, and manage all parcels booked under your account.
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-500 bg-white px-3.5 py-2 rounded-xl border border-slate-200">
          Showing <span className="text-[#101D36] font-bold">{filteredParcels.length}</span> of{' '}
          <span className="text-[#101D36] font-bold">{parcels.length}</span> parcels
        </div>
      </div>

      {/* Parcel Tracking Experience Timeline */}
      {!loading && trackedParcel && (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Live Database Tracking View
              </p>
              <h2 className="text-lg font-bold text-[#101D36] mt-0.5 flex items-center gap-2 flex-wrap">
                <span className="font-mono">{trackedParcel.trackingId}</span>
                <StatusBadge status={trackedParcel.status} />
              </h2>
            </div>
            <div className="text-xs text-slate-500 space-y-0.5 sm:text-right">
              <p>
                Booked:{' '}
                <strong className="text-[#101D36]">
                  {new Date(trackedParcel.createdAt).toLocaleString()}
                </strong>
              </p>
              <p>
                Charge: <strong className="text-[#101D36]">₹{trackedParcel.charge}</strong>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4 text-xs bg-[#F5F8FC] p-3.5 rounded-xl border border-slate-200/60">
            <div>
              <span className="text-slate-400 uppercase font-semibold">Origin Hub: </span>
              <span className="font-semibold text-[#101D36]">
                {trackedParcel.originHubId?.name} ({trackedParcel.originHubId?.city})
              </span>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-semibold">Destination: </span>
              <span className="font-semibold text-[#101D36]">{trackedParcel.destinationCity}</span>
            </div>
          </div>

          {trackedParcel.status === 'cancelled' ? (
            <div className="mt-4 p-4 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-3 text-sm text-slate-700">
              <XCircle className="w-5 h-5 text-slate-500 shrink-0" />
              <span>This parcel booking was cancelled. No further transit milestones apply.</span>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {TRACKING_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;

                return (
                  <div
                    key={step.key}
                    className={`relative p-3.5 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-blue-50/80 border-[#2563EB] shadow-xs'
                        : isCompleted
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-slate-50 border-slate-200/70 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isCurrent
                            ? 'bg-[#2563EB] text-white'
                            : isCompleted
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Step {idx + 1}
                        </p>
                        <p className="text-xs font-bold text-[#101D36]">{step.label}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Search & Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Tracking ID (e.g. SP-...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          />
        </div>

        <div className="relative sm:w-56">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter parcels by status"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#101D36] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Status: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Skeleton / Parcel List / Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse space-y-4">
              <div className="flex justify-between">
                <div className="h-5 w-32 bg-slate-200 rounded" />
                <div className="h-5 w-20 bg-slate-200 rounded-full" />
              </div>
              <div className="grid grid-cols-4 gap-3 pt-3 border-t border-slate-100">
                <div className="h-8 bg-slate-100 rounded" />
                <div className="h-8 bg-slate-100 rounded" />
                <div className="h-8 bg-slate-100 rounded" />
                <div className="h-8 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredParcels.length === 0 ? (
        <EmptyState
          title={parcels.length === 0 ? 'No parcels booked yet' : 'No matching parcels'}
          description={
            parcels.length === 0
              ? 'Book your first parcel to start tracking shipments in real time.'
              : 'Try adjusting your tracking ID search or status filter.'
          }
          actionLabel={parcels.length === 0 ? 'Book a Parcel' : undefined}
          actionTo={parcels.length === 0 ? '/book' : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              onCancel={handleOpenCancelDialog}
              onTrack={(id) => {
                setTrackedTrackingId(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ))}
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Parcel Booking?"
        message={
          cancelTarget
            ? `Are you sure you want to cancel parcel ${cancelTarget.trackingId} to ${cancelTarget.destinationCity}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Yes, Cancel Parcel"
        cancelLabel="Keep Booking"
        isLoading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => !cancelling && setCancelTarget(null)}
      />
    </div>
  );
};

export default MyParcelsPage;
