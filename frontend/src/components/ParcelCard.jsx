import { Package, MapPin, Scale, IndianRupee, Zap, XCircle, Building2, Eye } from 'lucide-react';

const STATUS_COLOR_MAP = {
  booked: 'bg-blue-50 text-blue-700 border-blue-200',
  'in-transit': 'bg-orange-50 text-orange-700 border-orange-200',
  'out-for-delivery': 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_LABELS = {
  booked: 'Booked',
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
  onTrack,
}) => {
  const badgeClasses = STATUS_COLOR_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const statusLabel = STATUS_LABELS[status] || status;
  const isExpress = serviceType === 'express';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 p-5 flex flex-col justify-between gap-4">
      {/* Top Row: Tracking ID, Express Tag & Status */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#101D36] bg-slate-100 px-2.5 py-1 rounded-lg font-mono">
              <Package className="w-3.5 h-3.5 text-[#2563EB]" />
              {trackingId}
            </span>
            {isExpress && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide bg-amber-100 text-amber-800 border border-amber-200">
                <Zap className="w-3 h-3 fill-amber-500 text-amber-600" />
                EXPRESS
              </span>
            )}
          </div>
          {originHub && (
            <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                From: <strong className="text-slate-700">{originHub.name}</strong> ({originHub.city})
              </span>
            </p>
          )}
        </div>

        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeClasses}`}
        >
          {statusLabel}
        </span>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Destination</p>
          <p className="mt-0.5 text-sm font-semibold text-[#101D36] flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <span className="truncate">{destinationCity}</span>
          </p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Weight</p>
          <p className="mt-0.5 text-sm font-semibold text-[#101D36] flex items-center gap-1">
            <Scale className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {weightKg} kg
          </p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Service</p>
          <p className="mt-0.5 text-sm font-semibold text-[#101D36] capitalize">{serviceType}</p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Charge</p>
          <p className="mt-0.5 text-sm font-bold text-[#101D36] flex items-center gap-0.5">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            {charge}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      {(onTrack || (status === 'booked' && onCancel)) && (
        <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
          {onTrack && (
            <button
              type="button"
              onClick={() => onTrack(trackingId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Track Progress
            </button>
          )}
          {status === 'booked' && onCancel && (
            <button
              type="button"
              onClick={() => onCancel(trackingId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/70 transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ParcelCard;
