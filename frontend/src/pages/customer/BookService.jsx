import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bot, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { aiApi, bookingsApi, servicesApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { TIME_SLOTS, formatCurrency, formatDuration } from '../../utils/formatters';

export default function BookService() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const prefill = location.state?.prefill || {};
  const initialServiceId = prefill.serviceId || searchParams.get('serviceId') || '';

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewStep, setReviewStep] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(prefill.aiClassification || null);

  const [form, setForm] = useState({
    serviceId: initialServiceId,
    problemDescription: prefill.problemDescription || '',
    address: user?.address || '',
    appointmentDate: prefill.appointmentDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    appointmentTime: prefill.appointmentTime || '10:30',
  });

  useEffect(() => {
    const loadServices = async () => {
      try {
        const res = await servicesApi.getAll({ available: 'true', limit: 100 });
        setServices(res?.data?.services || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadServices();
  }, []);

  const selectedService = services.find((s) => s._id === form.serviceId);

  const handleAnalyzeProblem = async () => {
    if (!form.problemDescription.trim()) {
      toast.error('Please enter your problem description first.');
      return;
    }
    try {
      const res = await aiApi.classify({
        request: form.problemDescription,
        userId: user?._id,
      });
      setAiSuggestion(res);
      if (res.recommendations?.[0]?.serviceId && !form.serviceId) {
        setForm((prev) => ({ ...prev, serviceId: res.recommendations[0].serviceId }));
      }
      toast.success(`AI identified category: ${res.category}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    try {
      const res = await bookingsApi.create({
        ...form,
        aiClassification: aiSuggestion
          ? {
              category: aiSuggestion.category || '',
              problem: aiSuggestion.description || '',
              urgency: aiSuggestion.urgency || '',
              recommendedService: aiSuggestion.service || '',
              confidence: aiSuggestion.confidence || 0.85,
              source: aiSuggestion.source || 'fallback',
            }
          : null,
      });
      toast.success('Booking confirmed!');
      navigate(`/customer/bookings/${res.data.booking._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading available services..." />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Book a Service</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Select a service, describe your issue, choose a slot, and review before confirming.
        </p>
      </div>

      {!reviewStep ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.serviceId) {
              toast.error('Please select a service.');
              return;
            }
            setReviewStep(true);
          }}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Select Service
            </label>
            <select
              required
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">-- Choose an available service --</option>
              {services.map((svc) => (
                <option key={svc._id} value={svc._id}>
                  {svc.name} ({svc.category?.name}) — {formatCurrency(svc.price)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                2. Describe Your Problem
              </label>
              <button
                type="button"
                onClick={handleAnalyzeProblem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <Bot className="h-3.5 w-3.5" />
                Analyze with AI
              </button>
            </div>
            <textarea
              required
              minLength={5}
              rows={3}
              value={form.problemDescription}
              onChange={(e) => setForm({ ...form, problemDescription: e.target.value })}
              placeholder="Describe the issue in detail..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-transparent p-3.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              3. Service Address
            </label>
            <input
              type="text"
              required
              minLength={5}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street, apartment/suite, landmark"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                4. Appointment Date
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={form.appointmentDate}
                onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                5. Time Slot
              </label>
              <select
                required
                value={form.appointmentTime}
                onChange={(e) => setForm({ ...form, appointmentTime: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Review Booking
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5 rounded-2xl border border-indigo-200 bg-white p-6 dark:border-indigo-800/60 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
            <CalendarCheck className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold">Review & Confirm Your Booking</h2>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Selected Service</dt>
              <dd className="font-semibold">{selectedService?.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Catalog Price & Duration</dt>
              <dd className="font-semibold text-indigo-600 dark:text-indigo-400">
                {formatCurrency(selectedService?.price)} · {formatDuration(selectedService?.duration)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Appointment Date & Time</dt>
              <dd className="font-semibold">
                {form.appointmentDate} at {form.appointmentTime}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Address</dt>
              <dd className="font-semibold">{form.address}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Problem Description</dt>
              <dd className="mt-1 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                {form.problemDescription}
              </dd>
            </div>
          </dl>

          <div className="flex justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setReviewStep(false)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Edit Details
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmBooking}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

