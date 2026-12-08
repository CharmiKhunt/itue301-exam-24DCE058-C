import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  PackagePlus,
  Truck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Activity,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardStatCard from '../components/DashboardStatCard';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

const DashboardPage = () => {
  const { customer } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/parcels/my');
        setParcels(data.parcels || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchParcels();
  }, []);

  // Derive statistics directly from fetched database parcels
  const totalCount = parcels.length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const inTransitCount = parcels.filter(
    (p) => p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const recentParcels = parcels.slice(0, 4);

  const statusBreakdown = [
    { key: 'booked', label: 'Booked', count: bookedCount, color: 'bg-blue-500' },
    {
      key: 'in-transit',
      label: 'In Transit / Out for Delivery',
      count: inTransitCount,
      color: 'bg-orange-500',
    },
    { key: 'delivered', label: 'Delivered', count: deliveredCount, color: 'bg-emerald-500' },
    {
      key: 'cancelled',
      label: 'Cancelled',
      count: parcels.filter((p) => p.status === 'cancelled').length,
      color: 'bg-slate-400',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-slide-up">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#101D36] to-[#1E3A6E] rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
            Customer Dashboard
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold">
            Welcome back, {customer?.name || 'Customer'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Track active deliveries, review recent bookings, or dispatch a new parcel.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-[#101D36] bg-[#22D3EE] hover:bg-cyan-300 shadow-sm transition-colors"
          >
            <PackagePlus className="w-4 h-4" />
            Quick Book Parcel
          </Link>
          <Link
            to="/my-parcels"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
          >
            My Parcels
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="mt-4 h-8 w-16 bg-slate-200 rounded" />
              <div className="mt-3 h-3 w-32 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <DashboardStatCard
            title="Total Parcels"
            value={totalCount}
            subtitle="All-time bookings"
            icon={Package}
            variant="navy"
          />
          <DashboardStatCard
            title="Booked"
            value={bookedCount}
            subtitle="Awaiting dispatch"
            icon={Clock}
            variant="blue"
          />
          <DashboardStatCard
            title="In Transit"
            value={inTransitCount}
            subtitle="Active in network"
            icon={Truck}
            variant="orange"
          />
          <DashboardStatCard
            title="Delivered"
            value={deliveredCount}
            subtitle="Completed shipments"
            icon={CheckCircle2}
            variant="green"
          />
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Shipments */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#101D36]">Recent Shipments</h2>
              <p className="text-xs text-slate-500">Your latest parcel bookings from MongoDB</p>
            </div>
            <Link
              to="/my-parcels"
              className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentParcels.length === 0 ? (
            <EmptyState
              title="No shipments yet"
              description="You haven't booked any parcels yet. Book your first shipment in under a minute."
              actionLabel="Book First Parcel"
              actionTo="/book"
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentParcels.map((parcel) => (
                <div
                  key={parcel._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#101D36] bg-slate-100 px-2 py-0.5 rounded">
                        {parcel.trackingId}
                      </span>
                      {parcel.serviceType === 'express' && (
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                          EXPRESS
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {parcel.originHubId?.city || 'Origin'} →{' '}
                      <strong className="text-[#101D36]">{parcel.destinationCity}</strong> ·{' '}
                      {parcel.weightKg} kg · ₹{parcel.charge}
                    </p>
                  </div>
                  <StatusBadge status={parcel.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Overview & Recent Activity */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#101D36]">Parcel Status Overview</h2>
            <p className="text-xs text-slate-500 mb-5">Distribution across delivery stages</p>

            <div className="space-y-4">
              {statusBreakdown.map((item) => {
                const percentage = totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0;
                return (
                  <div key={item.key}>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-600">{item.label}</span>
                      <span className="text-[#101D36]">
                        {item.count} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-lg font-bold text-[#101D36]">Recent Activity</h2>
            </div>

            {recentParcels.length === 0 ? (
              <p className="text-xs text-slate-500">No recent parcel activity recorded.</p>
            ) : (
              <ul className="space-y-3">
                {recentParcels.slice(0, 3).map((parcel) => (
                  <li key={parcel._id} className="flex items-start gap-3 text-xs">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                    <div>
                      <p className="text-slate-700">
                        Parcel <strong className="font-mono">{parcel.trackingId}</strong> is{' '}
                        <span className="font-semibold capitalize">{parcel.status}</span>
                      </p>
                      <p className="text-slate-400 mt-0.5">
                        {new Date(parcel.updatedAt || parcel.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
