import { useState } from 'react';
import { z } from 'zod';
import { EventCategory } from '../../types';

export const eventFormSchema = z.object({
  eventCode: z.string().trim().min(2, 'Event code is required'),
  name: z.string().trim().min(2, 'Event title is required'),
  venue: z.string().trim().min(2, 'Venue is required'),
  category: z.enum(['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']),
  dateTime: z.string().min(1, 'Date and time are required'),
  ticketPrice: z.coerce.number().min(0, 'Ticket price must be 0 or more'),
  seatsAvailable: z.coerce.number().int().min(0, 'Seats must be a whole number >= 0'),
  description: z.string().trim().optional(),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

interface EventFormProps {
  initialValues?: Partial<EventFormValues>;
  submitLabel: string;
  isEdit?: boolean;
  onSubmit: (values: EventFormValues) => Promise<void>;
  onCancel: () => void;
}

export function EventForm({
  initialValues,
  submitLabel,
  isEdit = false,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [values, setValues] = useState<EventFormValues>({
    eventCode: initialValues?.eventCode || '',
    name: initialValues?.name || '',
    venue: initialValues?.venue || '',
    category: (initialValues?.category as EventCategory) || 'CONCERT',
    dateTime: initialValues?.dateTime || '',
    ticketPrice: initialValues?.ticketPrice ?? 25,
    seatsAvailable: initialValues?.seatsAvailable ?? 100,
    description: initialValues?.description || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = eventFormSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit(parsed.data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#FAFAFA]">Basic Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Event Code
            </label>
            <input
              value={values.eventCode}
              onChange={(e) => setValues({ ...values, eventCode: e.target.value })}
              placeholder="CONC-2027-01"
              className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
            />
            {errors.eventCode && <p className="mt-1 text-xs text-red-400">{errors.eventCode}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Category
            </label>
            <select
              value={values.category}
              onChange={(e) =>
                setValues({ ...values, category: e.target.value as EventFormValues['category'] })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
            >
              <option value="CONCERT">CONCERT</option>
              <option value="CONFERENCE">CONFERENCE</option>
              <option value="SPORTS">SPORTS</option>
              <option value="THEATRE">THEATRE</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
            Event Title
          </label>
          <input
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            placeholder="Midnight Symphony Live"
            className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
          />
          {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
            placeholder="Describe the event, lineup, and highlights..."
            className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#FAFAFA]">Schedule & Location</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Venue
            </label>
            <input
              value={values.venue}
              onChange={(e) => setValues({ ...values, venue: e.target.value })}
              placeholder="Grand Opera Hall, Mumbai"
              className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
            />
            {errors.venue && <p className="mt-1 text-xs text-red-400">{errors.venue}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Date & Time
            </label>
            <input
              type="datetime-local"
              value={values.dateTime}
              onChange={(e) => setValues({ ...values, dateTime: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
            />
            {errors.dateTime && <p className="mt-1 text-xs text-red-400">{errors.dateTime}</p>}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#FAFAFA]">Tickets & Capacity</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Ticket Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={values.ticketPrice}
              onChange={(e) => setValues({ ...values, ticketPrice: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
            />
            {errors.ticketPrice && (
              <p className="mt-1 text-xs text-red-400">{errors.ticketPrice}</p>
            )}
          </div>

          {!isEdit && (
            <div>
              <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                Total Available Seats
              </label>
              <input
                type="number"
                min="0"
                value={values.seatsAvailable}
                onChange={(e) => setValues({ ...values, seatsAvailable: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
              />
              {errors.seatsAvailable && (
                <p className="mt-1 text-xs text-red-400">{errors.seatsAvailable}</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-[#27272A] text-sm font-medium text-[#A1A1AA] hover:text-white"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-sm font-semibold text-white transition-colors disabled:opacity-50"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
