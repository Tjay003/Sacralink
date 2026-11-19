import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
    ArrowLeft,
    CheckCircle,
    Upload,
    AlertTriangle,
    Calendar,
    MapPin,
    Clock,
    Sparkles,
    ArrowRight,
    Check
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { getRequirementsForService } from '../../lib/supabase/requirements';
import { findServiceByName, getBookableServiceTypes, type ServiceType } from '../../lib/supabase/serviceTypes';
import {
    createAppointmentWithDocuments,
    validateBookingSubmission,
    getAdvanceBookingErrorMessage,
} from '../../lib/supabase/appointments';
import { isWeddingService } from '../../lib/supabase/serviceTypes';
import { evaluateParishPool } from '../../lib/supabase/priestAvailability';
import { celebrantLabel, useParishClergy } from '../../hooks/useParishClergy';
import {
    evaluateSlotAndRecommendations,
    formatDateDisplay,
    formatTimeDisplay,
    STANDARD_TIME_SLOTS,
    getLocalTodayIso,
    getMinBookableDate,
    normalizeTime,
    type AvailabilityCheckResult,
    type SlotRecommendation
} from '../../lib/recommender';
import DocumentUploader from '../../components/documents/DocumentUploader';
import type { Church, Database } from '../../types/database';

type SacramentRequirement = Database['public']['Tables']['sacrament_requirements']['Row'];

export default function BookAppointmentPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    // State
    const [church, setChurch] = useState<Church | null>(null);
    const [allChurches, setAllChurches] = useState<Church[]>([]);
    const [services, setServices] = useState<ServiceType[]>([]);
    const [loadingServices, setLoadingServices] = useState(true);
    const [requirements, setRequirements] = useState<SacramentRequirement[]>([]);
    const [documents, setDocuments] = useState<Map<string, File>>(new Map());
    const [uploadedDocumentIds, setUploadedDocumentIds] = useState<Map<string, string>>(new Map());
    const [loadingChurch, setLoadingChurch] = useState(true);
    const [loadingRequirements, setLoadingRequirements] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Availability & Recommender State
    const [checkingAvailability, setCheckingAvailability] = useState(false);
    const [availabilityResult, setAvailabilityResult] = useState<AvailabilityCheckResult | null>(null);

    // Optional priest request: a preference only, the parish office still assigns the celebrant
    const { clergy } = useParishClergy(id);
    const [requestedPriestId, setRequestedPriestId] = useState('');
    const [priestCheck, setPriestCheck] = useState<{ key: string; unavailable: boolean } | null>(null);

    // Initial state from navigation if passed
    const locationState = location.state as { date?: string; time?: string; service_type?: string } | undefined;

    // Form Data
    const [formData, setFormData] = useState({
        service_type_id: '',
        appointment_date: locationState?.date || '',
        appointment_time: locationState?.time || '',
        notes: ''
    });

    // The name of the service the parishioner wants, so it survives a switch to another parish's own list
    const preferredServiceName = useRef(locationState?.service_type || '');
    const selectedService = services.find((service) => service.id === formData.service_type_id) ?? null;
    const selectedServiceName = selectedService?.name ?? '';
    const isWedding = isWeddingService(
        selectedService?.kind,
        selectedService?.name || preferredServiceName.current
    );

    const localToday = getLocalTodayIso();
    const minDaysAhead = selectedService?.min_advance_days ?? (isWedding ? 7 : 1);
    const minBookableDate = getMinBookableDate(new Date(), minDaysAhead);
    const isToday = formData.appointment_date === localToday;
    const isPastDate = Boolean(formData.appointment_date) && formData.appointment_date < minBookableDate;
    const now = new Date();
    const currentLocalTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const isPastTimeToday = isToday && Boolean(formData.appointment_time) && normalizeTime(formData.appointment_time) <= currentLocalTime;

    // Available slots: hide/disable past time slots when date is today
    const visibleSlots = STANDARD_TIME_SLOTS.filter((slot) => {
        if (isToday) {
            return slot > currentLocalTime;
        }
        return true;
    });

    // Fetch the services this parish offers (visible and not deleted, in the parish's own order)
    useEffect(() => {
        let cancelled = false;

        async function fetchServices() {
            if (!id) return;

            setLoadingServices(true);
            try {
                const list = await getBookableServiceTypes(id);
                if (cancelled) return;
                setServices(list);
                const keep = findServiceByName(list, preferredServiceName.current) ?? list[0];
                setFormData((prev) => ({ ...prev, service_type_id: keep?.id ?? '' }));
            } catch (err) {
                console.error('Error fetching services:', err);
                if (!cancelled) {
                    setServices([]);
                    setFormData((prev) => ({ ...prev, service_type_id: '' }));
                }
            } finally {
                if (!cancelled) setLoadingServices(false);
            }
        }

        fetchServices();
        return () => {
            cancelled = true;
        };
    }, [id]);

    // Fetch All Active Churches for Cross-Parish Recommendations
    useEffect(() => {
        async function fetchAllChurches() {
            try {
                const { data, error } = await supabase
                    .from('churches')
                    .select('*')
                    .order('name', { ascending: true });

                if (error) throw error;
                setAllChurches(data || []);
            } catch (err) {
                console.error('Error fetching churches for recommender:', err);
            }
        }

        fetchAllChurches();
    }, []);

    // Fetch Current Church Details
    useEffect(() => {
        async function fetchChurch() {
            if (!id) return;

            try {
                setLoadingChurch(true);
                const { data, error } = await supabase
                    .from('churches')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) throw error;
                setChurch(data);
            } catch (err) {
                console.error('Error fetching church:', err);
                setError('Failed to load church details.');
            } finally {
                setLoadingChurch(false);
            }
        }

        fetchChurch();
    }, [id]);

    // Fetch Requirements when service type or church changes
    useEffect(() => {
        async function fetchRequirements() {
            if (!id || !formData.service_type_id) {
                setRequirements([]);
                return;
            }

            setLoadingRequirements(true);
            try {
                const reqs = await getRequirementsForService(formData.service_type_id);
                setRequirements(reqs);
                // Clear documents when service type changes
                setDocuments(new Map());
                setUploadedDocumentIds(new Map());
            } catch (err) {
                console.error('Error fetching requirements:', err);
            } finally {
                setLoadingRequirements(false);
            }
        }

        fetchRequirements();
    }, [id, formData.service_type_id]);

    // Real-Time Availability Check & Recommender Engine
    const runAvailabilityCheck = useCallback(async (
        curChurch: Church,
        serviceType: string,
        date: string,
        time: string,
        signal: AbortSignal
    ) => {
        if (!date || !time) {
            setAvailabilityResult(null);
            return;
        }

        setCheckingAvailability(true);
        try {
            const result = await evaluateSlotAndRecommendations(
                curChurch,
                allChurches,
                serviceType,
                date,
                time,
                signal,
                { isWedding, serviceKind: selectedService?.kind, daysAhead: minDaysAhead }
            );
            // A newer date or time has replaced this check; its scan was stopped and its answer is stale
            if (signal.aborted) return;
            setAvailabilityResult(result);
        } catch (err) {
            console.error('Error checking availability:', err);
        } finally {
            if (!signal.aborted) setCheckingAvailability(false);
        }
    }, [allChurches, isWedding, selectedService?.kind, minDaysAhead]);

    // Trigger check on date, time, service_type, or church change
    useEffect(() => {
        if (!church || !formData.appointment_date || !formData.appointment_time) {
            setAvailabilityResult(null);
            setCheckingAvailability(false);
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(() => {
            runAvailabilityCheck(
                church,
                selectedServiceName,
                formData.appointment_date,
                formData.appointment_time,
                controller.signal
            );
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [church, selectedServiceName, formData.appointment_date, formData.appointment_time, runAvailabilityCheck]);

    // Only a priest of the church being booked counts, so a request never follows the parishioner to another parish
    const requestedPriest = clergy.find((member) => member.priestId === requestedPriestId) ?? null;
    const requestedPriestKey = requestedPriest && id && formData.appointment_date && formData.appointment_time
        ? `${id}|${requestedPriest.priestId}|${formData.appointment_date}|${formData.appointment_time}`
        : null;

    // Ask the database whether the requested priest is eligible at the chosen slot (day off, leave, collision, Canon 905)
    useEffect(() => {
        if (!requestedPriestKey || !requestedPriest || !id) return;

        let cancelled = false;
        const timer = setTimeout(() => {
            void evaluateParishPool(id, formData.appointment_date, formData.appointment_time).then(({ data }) => {
                if (cancelled) return;
                const verdict = data.find((entry) => entry.priestId === requestedPriest.priestId);
                setPriestCheck({ key: requestedPriestKey, unavailable: Boolean(verdict && !verdict.eligible) });
            });
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [requestedPriestKey, requestedPriest, id, formData.appointment_date, formData.appointment_time]);

    const requestedPriestUnavailable = Boolean(requestedPriestKey && priestCheck?.key === requestedPriestKey && priestCheck.unavailable);

    const handleFileSelect = (requirementId: string, file: File) => {
        const newDocs = new Map(documents);
        newDocs.set(requirementId, file);
        setDocuments(newDocs);
    };

    const handleFileRemove = (requirementId: string) => {
        const newDocs = new Map(documents);
        newDocs.delete(requirementId);
        setDocuments(newDocs);

        const newUploadedIds = new Map(uploadedDocumentIds);
        newUploadedIds.delete(requirementId);
        setUploadedDocumentIds(newUploadedIds);
    };

    // Handler for Card A: Select same church next slot
    const handleSelectSameChurchSlot = (rec: SlotRecommendation) => {
        setFormData(prev => ({
            ...prev,
            appointment_date: rec.date,
            appointment_time: rec.time
        }));
        setError('');
    };

    // Handler for Card B: Select nearest alternative parish
    const handleSelectAlternativeParish = (rec: SlotRecommendation) => {
        setFormData(prev => ({
            ...prev,
            appointment_date: rec.date,
            appointment_time: rec.time
        }));
        setError('');
        navigate(`/churches/${rec.churchId}/book`, {
            replace: true,
            state: {
                date: rec.date,
                time: rec.time,
                service_type: selectedServiceName
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !id || !selectedService) return;
        if (submitting) return; // Prevent double submit from rapid clicks

        const validation = validateBookingSubmission({
            appointmentDate: formData.appointment_date,
            appointmentTime: formData.appointment_time,
            availability: availabilityResult,
            requirements,
            documents,
            isWedding,
            serviceType: selectedService.name,
            serviceKind: selectedService.kind,
            daysAhead: minDaysAhead,
            allowSameDay: minDaysAhead === 0,
        });

        if (!validation.ok) {
            setError(validation.error || '');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const { error: bookingError } = await createAppointmentWithDocuments({
                userId: user.id,
                churchId: id,
                serviceType: selectedService.name,
                serviceTypeId: selectedService.id,
                appointmentDate: formData.appointment_date,
                appointmentTime: formData.appointment_time,
                notes: formData.notes,
                requestedPriestId: requestedPriest?.priestId ?? null,
                userName: user.user_metadata?.full_name || 'A user',
                documents,
            });

            if (bookingError) throw bookingError;

            setSuccess('Appointment request submitted successfully!');

            // Redirect after a short delay
            setTimeout(() => {
                navigate(`/churches/${id}`);
            }, 2000);

        } catch (err: unknown) {
            console.error('Error booking appointment:', err);
            let message = err instanceof Error ? err.message : 'Failed to submit appointment request.';

            // Catch 3-pending-appointment trigger error from Supabase
            const rawErrorStr = JSON.stringify(err);
            if (
                message.includes('limit of 3 pending sacrament appointments') ||
                rawErrorStr.includes('limit of 3 pending sacrament appointments')
            ) {
                message = 'You have reached the limit of 3 pending appointments. Please await confirmation before submitting additional requests.';
            }

            setError(message);
            setSubmitting(false);
        }
    };

    if (loadingChurch) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!church) {
        return (
            <div className="p-4 text-center">
                <p className="text-red-500">Church not found.</p>
                <button onClick={() => navigate('/churches')} className="text-primary hover:underline mt-2">
                    Back to Churches
                </button>
            </div>
        );
    }

    if (success) {
        return (
            <div className="max-w-xl mx-auto p-6">
                <div className="card text-center p-8 space-y-4">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-950/40 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-green-700 dark:text-green-400">Request Sent!</h2>
                    <p className="text-gray-600 dark:text-gray-300">
                        Your request for a <strong>{selectedServiceName}</strong> at {church.name} has been submitted.
                    </p>
                    <p className="text-sm text-gray-500">
                        The church admin will review your request and documents shortly. You will be redirected back to the church details...
                    </p>
                </div>
            </div>
        );
    }

    const isSlotConflict = availabilityResult && !availabilityResult.isAvailable;

    if (!loadingServices && services.length === 0) {
        return (
            <div className="max-w-3xl mx-auto space-y-6">
                <button
                    type="button"
                    onClick={() => navigate(`/churches/${id}`)}
                    className="flex items-center text-gray-500 hover:text-gray-900 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to {church.name}
                </button>

                <div className="card p-6">
                    <h1 className="text-2xl font-bold mb-2">Book an Appointment</h1>
                    <div
                        data-testid="no-services-message"
                        className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm flex items-start gap-3"
                        role="status"
                    >
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
                        <p className="leading-relaxed">
                            {church.name} is not accepting online appointment requests for any service right now. Please contact the parish office to arrange a sacrament or service.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <button
                type="button"
                onClick={() => navigate(`/churches/${id}`)}
                className="flex items-center text-gray-500 hover:text-gray-900 transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to {church.name}
            </button>

            <div className="card p-6">
                <h1 className="text-2xl font-bold mb-2">Book an Appointment</h1>
                <p className="text-gray-500 mb-6">Request a sacrament or service at {church.name}</p>

                {error && (
                    <div
                        className={`p-4 rounded-xl mb-4 text-sm flex items-start gap-3 animate-in fade-in ${
                            error.includes('limit of 3 pending sacrament appointments')
                                ? 'bg-amber-50 border border-amber-300 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200 shadow-xs'
                                : 'bg-red-50 border border-red-200 text-red-600 dark:bg-red-950/40 dark:border-red-900/50 dark:text-red-300'
                        }`}
                        role="alert"
                    >
                        <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${
                            error.includes('limit of 3 pending sacrament appointments')
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-red-500'
                        }`} />
                        <div className="space-y-1">
                            {error.includes('limit of 3 pending sacrament appointments') && (
                                <p className="font-semibold text-amber-800 dark:text-amber-300">
                                    Pending Appointment Limit Reached
                                </p>
                            )}
                            <p className="leading-relaxed">{error}</p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Service Type */}
                    <div>
                        <label htmlFor="service_type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Service Type
                        </label>
                        <select
                            id="service_type"
                            required
                            value={formData.service_type_id}
                            onChange={(e) => {
                                const next = services.find((service) => service.id === e.target.value);
                                preferredServiceName.current = next?.name ?? '';
                                setFormData({ ...formData, service_type_id: e.target.value });
                            }}
                            className="input w-full"
                        >
                            {services.map(service => (
                                <option key={service.id} value={service.id}>{service.name}</option>
                            ))}
                        </select>
                        {selectedService?.description && (
                            <p data-testid="service-description" className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                                {selectedService.description}
                            </p>
                        )}
                    </div>

                    {/* Date & Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="appointment_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Preferred Date
                            </label>
                            <div>
                                <input
                                    id="appointment_date"
                                    type="date"
                                    required
                                    min={minBookableDate}
                                    value={formData.appointment_date}
                                    onChange={(e) => {
                                        const nextDate = e.target.value;
                                        let nextTime = formData.appointment_time;
                                        if (nextDate === localToday && nextTime && normalizeTime(nextTime) <= currentLocalTime) {
                                            nextTime = '';
                                        }
                                        setFormData((prev) => ({ ...prev, appointment_date: nextDate, appointment_time: nextTime }));
                                        setError('');
                                    }}
                                    aria-invalid={isPastDate ? true : undefined}
                                    className="input w-full"
                                />
                            </div>
                            {isPastDate && (
                                <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                                    {getAdvanceBookingErrorMessage(minDaysAhead, selectedServiceName || (isWedding ? 'Wedding' : undefined))}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="appointment_time" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Preferred Time
                            </label>
                            <div className="relative">
                                <input
                                    id="appointment_time"
                                    name="appointment_time"
                                    type="time"
                                    required
                                    min={isToday ? currentLocalTime : undefined}
                                    value={formData.appointment_time}
                                    onChange={(e) => {
                                        setFormData((prev) => ({ ...prev, appointment_time: e.target.value }));
                                        setError('');
                                    }}
                                    className="input w-full"
                                />
                                {checkingAvailability && (
                                    <div className="absolute right-3 top-2.5 flex items-center gap-1.5 text-xs text-muted">
                                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary"></div>
                                        <span>Checking...</span>
                                    </div>
                                )}
                            </div>

                            {/* Smart Available Time-Slot Selector */}
                            <div className="mt-2.5 space-y-1.5">
                                <div className="flex items-center justify-between text-xs text-muted">
                                    <span className="font-medium text-foreground">Standard Available Slots:</span>
                                    {isToday && (
                                        <span className="text-amber-600 dark:text-amber-400 font-medium text-[11px]">
                                            Remaining future slots for today
                                        </span>
                                    )}
                                </div>

                                {!formData.appointment_date ? (
                                    <p className="text-xs text-muted">Select a date above to choose a time slot.</p>
                                ) : isToday && visibleSlots.length === 0 ? (
                                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-300 text-xs">
                                        No remaining slots available today. Please select tomorrow or a later date.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Available time slots">
                                        {visibleSlots.map((slot) => {
                                            const isSelected = normalizeTime(formData.appointment_time) === slot;
                                            return (
                                                <button
                                                    key={slot}
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData((prev) => ({ ...prev, appointment_time: slot }));
                                                        setError('');
                                                    }}
                                                    className={`py-1.5 px-2 text-xs font-semibold rounded-lg border transition-all text-center cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-primary text-white border-primary shadow-xs'
                                                            : 'bg-white hover:bg-secondary-50 text-foreground border-border hover:border-primary/40'
                                                    }`}
                                                >
                                                    {formatTimeDisplay(slot)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {isPastTimeToday && (
                                <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                                    Appointment time must be in the future.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* SMART RECOMMENDATIONS SECTION (RENDERED WHEN SLOT IS UNAVAILABLE) */}
                    {isSlotConflict && (
                        <div
                            data-testid="smart-recommendations-section"
                            className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl p-5 space-y-4 animate-in"
                        >
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg text-amber-700 dark:text-amber-300 mt-0.5">
                                    <AlertTriangle className="w-5 h-5" />
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-base font-semibold text-amber-900 dark:text-amber-200">
                                            Selected Slot Unavailable
                                        </h3>
                                        <span className="badge badge-warning text-xs">Schedule Conflict</span>
                                    </div>
                                    <p className="text-sm text-amber-800/90 dark:text-amber-300/80">
                                        <strong>{church.name}</strong> is already booked or unavailable on{' '}
                                        <span className="font-medium underline">
                                            {formatDateDisplay(formData.appointment_date)} at {formatTimeDisplay(formData.appointment_time)}
                                        </span>.
                                        {availabilityResult?.conflictReason && ` (${availabilityResult.conflictReason})`}
                                    </p>
                                </div>
                            </div>

                            <div className="pt-2">
                                <div className="flex items-center gap-2 mb-3">
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider">
                                        Recommended Smart Alternatives
                                    </h4>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* CARD A: Earliest Next Available Slot at Current Parish */}
                                    {availabilityResult.sameChurchAlternative ? (
                                        <div
                                            data-testid="recommendation-card-same-church"
                                            className="bg-white dark:bg-gray-900 border border-primary/20 hover:border-primary/50 rounded-xl p-4.5 shadow-xs flex flex-col justify-between transition-all"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="badge badge-primary flex items-center gap-1.5 font-medium">
                                                        <Calendar className="w-3.5 h-3.5" /> Same Parish
                                                    </span>
                                                    <span className="text-xs text-primary font-medium">Earliest Slot</span>
                                                </div>

                                                <div>
                                                    <h5 className="font-bold text-gray-900 dark:text-white text-base">
                                                        {availabilityResult.sameChurchAlternative.churchName}
                                                    </h5>
                                                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                                                        {availabilityResult.sameChurchAlternative.churchAddress || church.address}
                                                    </p>
                                                </div>

                                                <div className="bg-primary-50 dark:bg-primary-950/40 border border-primary-100 dark:border-primary-900/50 rounded-lg p-3 space-y-1">
                                                    <div className="flex items-center gap-2 text-xs font-semibold text-primary-800 dark:text-primary-300">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        <span>
                                                            {availabilityResult.sameChurchAlternative.formattedDate}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm font-bold text-primary">
                                                        {availabilityResult.sameChurchAlternative.formattedTime}
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleSelectSameChurchSlot(availabilityResult.sameChurchAlternative!)}
                                                className="btn-primary w-full mt-4 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg"
                                            >
                                                <Check className="w-4 h-4" />
                                                Select This Slot
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="bg-white dark:bg-gray-900 border border-gray-200 rounded-xl p-4 text-center text-sm text-gray-500">
                                            No additional slots found in the next 7 days at this parish.
                                        </div>
                                    )}

                                    {/* CARD B: Nearest Alternative Parish Offering Sacrament on Requested Date */}
                                    {availabilityResult.nearbyChurchAlternative ? (
                                        <div
                                            data-testid="recommendation-card-nearby-church"
                                            className="bg-white dark:bg-gray-900 border border-emerald-500/20 hover:border-emerald-500/50 rounded-xl p-4.5 shadow-xs flex flex-col justify-between transition-all"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 flex items-center gap-1.5 font-medium">
                                                        <MapPin className="w-3.5 h-3.5" /> Nearest Parish
                                                    </span>
                                                    <span
                                                        data-testid="nearby-church-distance-badge"
                                                        className="badge bg-emerald-200/80 text-emerald-900 dark:bg-emerald-800/50 dark:text-emerald-200 font-bold flex items-center gap-1 text-xs"
                                                    >
                                                        <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-300" />
                                                        {availabilityResult.nearbyChurchAlternative.distanceFormatted}
                                                    </span>
                                                </div>

                                                <div>
                                                    <h5 className="font-bold text-gray-900 dark:text-white text-base">
                                                        {availabilityResult.nearbyChurchAlternative.churchName}
                                                    </h5>
                                                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                                                        {availabilityResult.nearbyChurchAlternative.churchAddress}
                                                    </p>
                                                </div>

                                                <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50 rounded-lg p-3 space-y-1">
                                                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        <span>
                                                            {availabilityResult.nearbyChurchAlternative.formattedDate}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                                                        {availabilityResult.nearbyChurchAlternative.formattedTime}
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleSelectAlternativeParish(availabilityResult.nearbyChurchAlternative!)}
                                                className="btn bg-emerald-600 hover:bg-emerald-700 text-white w-full mt-4 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-colors"
                                            >
                                                <ArrowRight className="w-4 h-4" />
                                                Select This Parish
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="bg-white dark:bg-gray-900 border border-gray-200 rounded-xl p-4 text-center text-sm text-gray-500">
                                            No nearby alternative parishes found with open slots on this date.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Optional priest request */}
                    {clergy.length > 0 && (
                        <div>
                            <label htmlFor="preferred_priest" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Preferred priest <span className="text-xs font-normal text-muted">(Optional)</span>
                            </label>
                            <select
                                id="preferred_priest"
                                value={requestedPriest?.priestId ?? ''}
                                onChange={(e) => setRequestedPriestId(e.target.value)}
                                className="input w-full"
                            >
                                <option value="">Any available priest</option>
                                {clergy.map((member) => (
                                    <option key={member.priestId} value={member.priestId}>
                                        {celebrantLabel(member)}
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-muted mt-1">
                                This is a request only. The parish office confirms who will preside.
                            </p>
                            {requestedPriest && requestedPriestUnavailable && (
                                <div
                                    data-testid="preferred-priest-warning"
                                    role="status"
                                    className="mt-2 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
                                >
                                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                                    <span>
                                        <span className="font-semibold">{celebrantLabel(requestedPriest)}</span> is not available at this time.
                                        You can still submit your request; the parish office will confirm the celebrant.
                                    </span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Special Requests / Notes
                        </label>
                        <div>
                            <textarea
                                rows={4}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                className="input pt-2 w-full min-h-[100px]"
                                placeholder="Any specific details..."
                            />
                        </div>
                    </div>

                    {/* Required Documents Section */}
                    {loadingRequirements ? (
                        <div className="p-6 text-center border border-gray-200 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                            <p className="text-sm text-gray-500 mt-2">Loading requirements...</p>
                        </div>
                    ) : requirements.length > 0 ? (
                        <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Upload className="w-5 h-5 text-primary" />
                                <h3 className="text-lg font-semibold">Required Documents</h3>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                Please upload the following documents for your {selectedServiceName} request:
                            </p>

                            <div className="space-y-4">
                                {requirements.map((req) => (
                                    <DocumentUploader
                                        key={req.id}
                                        requirementId={req.id}
                                        requirementName={req.requirement_name}
                                        isRequired={Boolean(req.is_required)}
                                        description={req.description}
                                        allowedFileTypes={req.allowed_file_types || undefined}
                                        onFileSelect={(file) => handleFileSelect(req.id, file)}
                                        onFileRemove={() => handleFileRemove(req.id)}
                                        uploadedFile={documents.get(req.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    ) : null}

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={submitting || Boolean(isSlotConflict)}
                            className="btn-primary w-full justify-center rounded-lg py-2.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Submitting Request...</span>
                                </>
                            ) : isSlotConflict ? (
                                'Slot Unavailable - Select Alternative Above'
                            ) : (
                                'Submit Request'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
