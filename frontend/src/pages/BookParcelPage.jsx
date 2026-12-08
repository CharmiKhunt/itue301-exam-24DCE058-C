import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PackagePlus,
  Building2,
  MapPin,
  Scale,
  Zap,
  CheckCircle2,
  ArrowRight,
  IndianRupee,
  Info,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const BookParcelPage = () => {
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    const fetchHubs = async () => {
      setHubsLoading(true);
      setHubsError('');
      try {
        const { data } = await api.get('/hubs');
        const fetchedHubs = data.hubs || [];
        setHubs(fetchedHubs);

        // Pre-select the first operational hub
        const firstActive = fetchedHubs.find((h) => h.isOperational);
        if (firstActive) {
          setOriginHubId(firstActive._id);
        }
      } catch (err) {
        setHubsError(err.response?.data?.message || 'Failed to load origin hubs.');
      } finally {
        setHubsLoading(false);
      }
    };
    fetchHubs();
  }, []);

  // Derived values calculated dynamically during render (not stored in state)
  const numericWeight = Number(weightKg);
  const isValidWeight =
    weightKg !== '' && !Number.isNaN(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30;
  const estimatedCharge = isValidWeight
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;
  const selectedHub = hubs.find((h) => h._id === originHubId) || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!originHubId) {
      setFormError('Please select an operational origin hub.');
      return;
    }

    if (selectedHub && !selectedHub.isOperational) {
      setFormError('Inactive hubs cannot be selected for booking.');
      return;
    }

    if (!destinationCity.trim()) {
      setFormError('Destination city is required.');
      return;
    }

    if (!isValidWeight) {
      setFormError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/parcels', {
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg: numericWeight,
        serviceType,
      });

      setBookedParcel(data.parcel);
      toast.success(`Parcel booked! Tracking ID: ${data.parcel.trackingId}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to book parcel.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookAnother = () => {
    setBookedParcel(null);
    setDestinationCity('');
    setWeightKg('2');
    setServiceType('standard');
    setFormError('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-slide-up">
      <div className="mb-7">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101D36] flex items-center gap-2.5">
          <PackagePlus className="w-7 h-7 text-[#2563EB]" />
          Book a Parcel
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Select an operational origin hub, enter shipment details, and get instant server-verified pricing.
        </p>
      </div>

      {bookedParcel ? (
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-sm p-8 text-center max-w-xl mx-auto animate-fade-slide-up">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-[#101D36]">Booking Confirmed!</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Your parcel has been registered and an asynchronous notification has been queued.
          </p>

          <div className="mt-6 bg-[#F5F8FC] rounded-2xl p-5 border border-slate-200/80 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Tracking ID</span>
              <span className="font-mono font-bold text-[#2563EB]">{bookedParcel.trackingId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Origin Hub</span>
              <span className="font-semibold text-[#101D36]">
                {bookedParcel.originHubId?.name} ({bookedParcel.originHubId?.city})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Destination</span>
              <span className="font-semibold text-[#101D36]">{bookedParcel.destinationCity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Weight &amp; Service</span>
              <span className="font-semibold text-[#101D36] capitalize">
                {bookedParcel.weightKg} kg · {bookedParcel.serviceType}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200">
              <span className="font-semibold text-[#101D36]">Final Server Charge</span>
              <span className="font-extrabold text-emerald-600 text-base">₹{bookedParcel.charge}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/my-parcels"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors"
            >
              Go to My Parcels
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleBookAnother}
              className="px-5 py-3 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Book Another Parcel
            </button>
          </div>
        </div>
      ) : hubsLoading ? (
        <LoadingSpinner message="Loading operational hubs..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-5"
            noValidate
          >
            {(hubsError || formError) && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {hubsError || formError}
              </div>
            )}

            <div>
              <label htmlFor="originHub" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Origin Hub *
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  id="originHub"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#101D36] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                >
                  <option value="">-- Select an Origin Hub --</option>
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                      {hub.name} — {hub.city} ({hub.pincode}){' '}
                      {!hub.isOperational ? '[Inactive - Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Inactive hubs are disabled and cannot accept new parcel bookings.
              </p>
            </div>

            <div>
              <label htmlFor="destinationCity" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Destination City *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="destinationCity"
                  type="text"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  placeholder="e.g., Pune, Hyderabad, Jaipur"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="weightKg" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Weight (kg) * (0.1 – 30)
                </label>
                <div className="relative">
                  <Scale className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="weightKg"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="30"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#101D36] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Service Type *
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setServiceType('standard')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                      serviceType === 'standard'
                        ? 'bg-[#101D36] text-white border-[#101D36] shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    Standard
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceType('express')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-semibold border inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      serviceType === 'express'
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Express
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || hubs.length === 0}
              className="w-full py-3 px-5 rounded-xl text-sm font-bold text-white bg-[#2563EB] hover:bg-blue-700 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
            </button>
          </form>

          {/* Live Booking Summary */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#101D36]">Booking Summary</h2>
              <p className="text-xs text-slate-500 mt-0.5">Live fare preview before submission</p>

              <div className="mt-5 space-y-3.5 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Origin Hub</span>
                  <span className="font-semibold text-[#101D36] text-right">
                    {selectedHub ? `${selectedHub.name} (${selectedHub.city})` : 'Not selected'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Destination City</span>
                  <span className="font-semibold text-[#101D36] text-right">
                    {destinationCity.trim() || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Parcel Weight</span>
                  <span className="font-semibold text-[#101D36]">
                    {isValidWeight ? `${numericWeight} kg` : 'Invalid'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Service Tier</span>
                  <span className="font-semibold text-[#101D36] capitalize">{serviceType}</span>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">Estimated Charge</span>
                  <span className="text-2xl font-extrabold text-[#2563EB] flex items-center">
                    <IndianRupee className="w-5 h-5" />
                    {estimatedCharge}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-slate-400 flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#22D3EE]" />
                  <span>
                    Formula: ₹50 base + ₹20/kg (×1.5 for Express, rounded). Final charge is
                    verified independently by the backend.
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookParcelPage;
