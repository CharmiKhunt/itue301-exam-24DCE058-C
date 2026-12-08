import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Building2,
  Package,
  ArrowRight,
  Power,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const NEXT_STATUS_LABELS = {
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  delivered: 'Delivered',
};

const AgentPanel = () => {
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingParcelId, setUpdatingParcelId] = useState(null);
  const [togglingHubId, setTogglingHubId] = useState(null);

  const loadAgentData = async () => {
    setLoading(true);
    setError('');
    try {
      const [parcelsRes, hubsRes] = await Promise.all([api.get('/parcels'), api.get('/hubs')]);
      setParcels(parcelsRes.data.parcels || []);
      setHubs(hubsRes.data.hubs || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load agent operations data.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgentData();
  }, []);

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = NEXT_STATUS[parcel.status];
    if (!nextStatus) return;

    setUpdatingParcelId(parcel._id);
    try {
      const { data } = await api.patch(`/parcels/${parcel._id}/status`, {
        status: nextStatus,
      });
      const updated = data.parcel;
      setParcels((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      toast.success(`Updated ${updated.trackingId} to ${nextStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update parcel status.');
    } finally {
      setUpdatingParcelId(null);
    }
  };

  const handleToggleHub = async (hub) => {
    setTogglingHubId(hub._id);
    try {
      const { data } = await api.patch(`/hubs/${hub._id}`);
      const updatedHub = data.hub;
      setHubs((prev) => prev.map((h) => (h._id === updatedHub._id ? updatedHub : h)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update hub status.');
    } finally {
      setTogglingHubId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading agent operations..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#101D36] text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
            Operations Console
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-[#22D3EE]" />
            Agent Operations Panel
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Advance parcel delivery milestones sequentially and manage regional hub availability.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAgentData}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/15 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Parcel Status Update Section */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#101D36] flex items-center gap-2">
              <Package className="w-5 h-5 text-[#2563EB]" />
              Parcel Status Management
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Strict sequence: Booked → In-transit → Out-for-delivery → Delivered
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
            {parcels.length} Parcels
          </span>
        </div>

        {parcels.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No parcels found in the system yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F8FC] text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="py-3.5 px-5 font-semibold">Tracking ID</th>
                  <th className="py-3.5 px-5 font-semibold">Route</th>
                  <th className="py-3.5 px-5 font-semibold">Current Status</th>
                  <th className="py-3.5 px-5 font-semibold">Next Valid Status</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {parcels.map((parcel) => {
                  const nextStatus = NEXT_STATUS[parcel.status];
                  const isBusy = updatingParcelId === parcel._id;

                  return (
                    <tr key={parcel._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5">
                        <span className="font-mono text-xs font-bold text-[#101D36] bg-slate-100 px-2.5 py-1 rounded-lg">
                          {parcel.trackingId}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-slate-600">
                        <span className="font-medium text-[#101D36]">
                          {parcel.originHubId?.city || 'Hub'}
                        </span>{' '}
                        → <span className="font-semibold text-[#101D36]">{parcel.destinationCity}</span>
                        <p className="text-xs text-slate-400">
                          {parcel.weightKg} kg · {parcel.serviceType}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <StatusBadge status={parcel.status} />
                      </td>
                      <td className="py-4 px-5">
                        {nextStatus ? (
                          <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                            {NEXT_STATUS_LABELS[nextStatus]}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Terminal state</span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right">
                        {nextStatus ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleAdvanceStatus(parcel)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isBusy ? 'Updating...' : 'Update Status'}
                            {!isBusy && <ArrowRight className="w-3.5 h-3.5" />}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">No action</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Hub Management Section */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#101D36] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#2563EB]" />
              Hub Management
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Toggling hub status updates MongoDB and invalidates the backend node-cache key.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hubs.map((hub) => {
            const isToggling = togglingHubId === hub._id;
            return (
              <div
                key={hub._id}
                className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4 bg-[#F5F8FC]/60"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-[#101D36]">{hub.name}</h3>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                        hub.isOperational
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {hub.isOperational ? 'Operational' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {hub.city} — Pincode: <span className="font-mono">{hub.pincode}</span>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isToggling}
                  onClick={() => handleToggleHub(hub)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50 ${
                    hub.isOperational
                      ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {isToggling
                    ? 'Saving...'
                    : hub.isOperational
                    ? 'Set Inactive'
                    : 'Set Operational'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default AgentPanel;
