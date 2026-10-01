import { z } from 'zod';

export const createEventSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(1, 'Description is required'),
  startsAt: z.string().min(1, 'Start date is required'),
  endsAt: z.string().min(1, 'End date is required'),
  registrationDeadline: z.string().min(1, 'Registration deadline is required'),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1'),
  isTeamEvent: z.boolean().optional(),
  venueId: z.string().optional(),
  categoryId: z.string().optional(),
});

export type CreateEventFormValues = z.input<typeof createEventSchema>;