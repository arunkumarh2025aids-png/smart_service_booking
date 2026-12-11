import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bot,
  Sparkles,
  MessageSquare,
  CalendarPlus,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { aiApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatCurrency, formatDuration } from '../../utils/formatters';

export default function AIAssistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('classify');
  const [aiHealth, setAiHealth] = useState(null);

  // Classify & Recommend state
  const [requestText, setRequestText] = useState(location.state?.initialRequest || '');
  const [classification, setClassification] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [classifying, setClassifying] = useState(false);
  const [classifyError, setClassifyError] = useState('');

  // NL Booking Assistant state
  const [bookingPrompt, setBookingPrompt] = useState('');
  const [bookingDraft, setBookingDraft] = useState(null);
  const [extracting, setExtracting] = useState(false);

  // Customer Support Q&A state
  const [question, setQuestion] = useState('');
  const [qaResponse, setQaResponse] = useState(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    aiApi.health().then((res) => setAiHealth(res)).catch(() => {});
  }, []);

  const runClassification = async (textToAnalyze) => {
    const cleanText = (textToAnalyze ?? requestText).trim();
    if (!cleanText) {
      toast.error('Please describe your service issue first.');
      return;
    }
    setClassifying(true);
    setClassifyError('');
    try {
      const [clsRes, recRes] = await Promise.all([
        aiApi.classify({ request: cleanText, userId: user?._id || 'guest' }),
        aiApi.recommend({ request: cleanText }),
      ]);
      setClassification(clsRes);
      setRecommendations(recRes?.recommendations || clsRes?.recommendations || []);
    } catch (err) {
      setClassifyError(err.message);
    } finally {
      setClassifying(false);
    }
  };

  useEffect(() => {
    if (location.state?.initialRequest) {
      runClassification(location.state.initialRequest);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExtractBooking = async (e) => {
    e.preventDefault();
    if (!bookingPrompt.trim()) {
      toast.error('Describe what you need and when.');
      return;
    }
    setExtracting(true);
    try {
      const res = await aiApi.bookingAssistant({ request: bookingPrompt.trim() });
      setBookingDraft(res);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExtracting(false);
    }
  };

  const handleAskAssistant = async (e) => {
    e.preventDefault();
    if (!question.trim()) {
      toast.error('Please enter a question.');
      return;
    }
    setAsking(true);
    try {
      const res = await aiApi.assistant({
        question: question.trim(),
        userId: user?._id || 'guest',
      });
      setQaResponse(res);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAsking(false);
    }
  };

  const goToBookingWithPrefill = ({ serviceId, problemDescription, preferredDate, preferredTime }) => {
    navigate('/customer/book', {
      state: {
        prefill: {
          serviceId: serviceId || '',
          problemDescription: problemDescription || requestText,
          appointmentDate: preferredDate || '',
          appointmentTime: preferredTime || '',
          aiClassification: classification
            ? {
                category: classification.category,
                problem: classification.description,
                urgency: classification.urgency,
                recommendedService: classification.service,
                confidence: classification.confidence || 0.85,
                source: classification.source || 'fallback',
              }
            : null,
        },
      },
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI Service Assistant</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Classify your request, discover database-verified services, and prepare
              appointments safely.
            </p>
          </div>
        </div>

        {aiHealth && (
          <div className="shrink-0 rounded-xl border border-slate-200 px-3.5 py-2 text-xs dark:border-slate-700">
            <span className="font-semibold">Engine:</span>{' '}
            <span className="text-indigo-600 dark:text-indigo-400">
              {aiHealth.configured ? `OpenAI (${aiHealth.model})` : 'Knowledge-Base Fallback'}
            </span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'classify', label: 'Classify & Recommend', icon: Sparkles },
          { id: 'booking', label: 'Natural-Language Booking Draft', icon: CalendarPlus },
          { id: 'support', label: 'Customer Support Q&A', icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Classify & Recommend */}
      {activeTab === 'classify' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runClassification();
            }}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <label className="block text-sm font-semibold">
              Describe your issue in plain language
            </label>
            <textarea
              rows={3}
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
              placeholder='Example: "I have a leaking kitchen tap. I need someone to repair it tomorrow."'
              className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent p-3.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  'My AC is running but not cooling properly.',
                  'I have a leaking kitchen tap under the sink.',
                  'My laptop is overheating and running very slow.',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setRequestText(sample)}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  >
                    Try: &ldquo;{sample.slice(0, 32)}...&rdquo;
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={classifying}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {classifying ? 'Analyzing...' : 'Classify & Recommend'}
              </button>
            </div>
          </form>

          {classifying && <LoadingSpinner label="Classifying request and matching catalog..." />}
          {classifyError && <ErrorMessage message={classifyError} />}

          {classification && !classifying && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <h2 className="text-base font-semibold">AI Classification Result</h2>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Source: {classification.source === 'openai' ? 'OpenAI LLM' : 'Fallback Mode'}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-slate-500">Category</p>
                    <p className="mt-1 font-semibold text-indigo-600 dark:text-indigo-400">
                      {classification.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Suggested Service</p>
                    <p className="mt-1 font-semibold">{classification.service}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Priority</p>
                    <p className="mt-1 font-semibold">{classification.priority}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Urgency</p>
                    <p className="mt-1 font-semibold">{classification.urgency || 'Normal'}</p>
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                  {classification.description}
                </p>
              </div>

              <div>
                <h2 className="mb-3 text-base font-semibold">
                  Recommended Database Services ({recommendations.length})
                </h2>
                {recommendations.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No matching services found in the database yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {recommendations.map((rec) => (
                      <div
                        key={rec._id || rec.serviceId || rec.serviceName}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold">{rec.name || rec.serviceName}</h3>
                            <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                              {formatCurrency(rec.price)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">{rec.category}</p>
                          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                            {rec.reason}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDuration(rec.duration)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              goToBookingWithPrefill({
                                serviceId: rec._id || rec.serviceId,
                                problemDescription: requestText,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                          >
                            Book With Confirmation
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Natural Language Booking Draft */}
      {activeTab === 'booking' && (
        <div className="space-y-6">
          <form
            onSubmit={handleExtractBooking}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <label className="block text-sm font-semibold">
              Describe your appointment request (including when you need it)
            </label>
            <textarea
              rows={3}
              value={bookingPrompt}
              onChange={(e) => setBookingPrompt(e.target.value)}
              placeholder='Example: "I need an electrician tomorrow afternoon because my ceiling fan is not working."'
              className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent p-3.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={extracting}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <CalendarPlus className="h-4 w-4" />
                {extracting ? 'Extracting...' : 'Extract Booking Draft'}
              </button>
            </div>
          </form>

          {extracting && <LoadingSpinner label="Preparing booking draft..." />}

          {bookingDraft && !extracting && (
            <div className="rounded-2xl border border-indigo-200 bg-white p-6 dark:border-indigo-800/60 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                <p className="text-xs font-semibold">
                  Confirmation Required: AI never confirms bookings automatically. Review and
                  submit on the booking page.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Detected Category</p>
                  <p className="font-semibold">
                    {bookingDraft.extractedBooking?.serviceCategory}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Matched Catalog Service</p>
                  <p className="font-semibold">
                    {bookingDraft.extractedBooking?.recommendedServiceName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Suggested Date</p>
                  <p className="font-semibold">
                    {bookingDraft.extractedBooking?.preferredDate}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Suggested Time Slot</p>
                  <p className="font-semibold">
                    {bookingDraft.extractedBooking?.preferredTime}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                <strong>Problem:</strong> {bookingDraft.extractedBooking?.problemDescription}
              </p>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    goToBookingWithPrefill({
                      serviceId: bookingDraft.extractedBooking?.recommendedServiceId,
                      problemDescription: bookingDraft.extractedBooking?.problemDescription,
                      preferredDate: bookingDraft.extractedBooking?.preferredDate,
                      preferredTime: bookingDraft.extractedBooking?.preferredTime,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Continue to Confirm Booking
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Customer Support Assistant */}
      {activeTab === 'support' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAskAssistant}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <label className="block text-sm font-semibold">
              Ask about bookings, cancellations, rescheduling, or available services
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder='Example: "How can I cancel my booking?"'
                className="flex-1 rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700"
              />
              <button
                type="submit"
                disabled={asking}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {asking ? 'Thinking...' : 'Ask'}
              </button>
            </div>
          </form>

          {asking && <LoadingSpinner label="Fetching policy-grounded response..." />}

          {qaResponse && !asking && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Assistant Answer</h3>
                <span className="text-xs text-slate-400">
                  Source: {qaResponse.source === 'openai' ? 'OpenAI LLM' : 'Policy Fallback'}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {qaResponse.answer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

