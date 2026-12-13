import { useNavigate } from 'react-router-dom';
import { createEvent } from '../../api/events';
import { getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { EventForm, EventFormValues } from '../../components/admin/EventForm';

export function AdminCreateEventPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (values: EventFormValues) => {
    try {
      await createEvent({
        eventCode: values.eventCode,
        name: values.name,
        venue: values.venue,
        category: values.category,
        dateTime: new Date(values.dateTime).toISOString(),
        ticketPrice: values.ticketPrice,
        seatsAvailable: values.seatsAvailable,
        description: values.description || undefined,
      });
      showToast('Event created successfully');
      navigate('/admin/events');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to create event'), 'error');
    }
  };

  return (
    <AdminLayout title="Create Event" subtitle="Publish a new event to Venuza">
      <div className="max-w-3xl">
        <EventForm
          submitLabel="Create Event"
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/events')}
        />
      </div>
    </AdminLayout>
  );
}
