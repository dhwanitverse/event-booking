import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Armchair } from 'lucide-react';
import { addEventSeats, fetchEventById, updateEvent } from '../../api/events';
import { getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { EventForm, EventFormValues } from '../../components/admin/EventForm';
import { LoadingSkeleton } from '../../components/admin/LoadingSkeleton';

export function AdminEditEventPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [event, setEvent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [seatsToAdd, setSeatsToAdd] = useState('10');

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const data = await fetchEventById(id);
        setEvent(data);
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Failed to load event'), 'error');
        navigate('/admin/events');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate, showToast]);

  const handleSubmit = async (values: EventFormValues) => {
    if (!id) return;
    try {
      await updateEvent(id, {
        eventCode: values.eventCode,
        name: values.name,
        venue: values.venue,
        category: values.category,
        dateTime: new Date(values.dateTime).toISOString(),
        ticketPrice: values.ticketPrice,
        description: values.description || undefined,
      });
      showToast('Event updated successfully');
      navigate('/admin/events');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update event'), 'error');
    }
  };

  const handleAddSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    const count = Number(seatsToAdd);
    if (!Number.isInteger(count) || count < 1) {
      showToast('Enter a valid whole number of seats', 'error');
      return;
    }
    try {
      const updated = await addEventSeats(id, count);
      setEvent(updated);
      showToast(`Added ${count} seats`);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add seats'), 'error');
    }
  };

  return (
    <AdminLayout title="Edit Event" subtitle="Update event details and add seat capacity">
      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : event ? (
        <div className="max-w-3xl space-y-6">
          <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#FAFAFA] flex items-center gap-2">
                <Armchair className="h-4 w-4 text-[#A78BFA]" />
                Atomic Seat Management
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Currently {event.seatsAvailable} available out of {event.totalSeats} total seats.
              </p>
            </div>
            <form onSubmit={handleAddSeats} className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                value={seatsToAdd}
                onChange={(e) => setSeatsToAdd(e.target.value)}
                className="w-24 px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-semibold text-white"
              >
                + Add Seats
              </button>
            </form>
          </div>

          <EventForm
            isEdit
            submitLabel="Save Changes"
            initialValues={{
              eventCode: event.eventCode,
              name: event.name,
              venue: event.venue,
              category: event.category,
              dateTime: new Date(event.dateTime).toISOString().slice(0, 16),
              ticketPrice: Number(event.ticketPrice),
              seatsAvailable: event.seatsAvailable,
              description: event.description || '',
            }}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/admin/events')}
          />
        </div>
      ) : null}
    </AdminLayout>
  );
}
