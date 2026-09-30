'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createEventSchema, CreateEventFormValues } from '@/lib/schemas/event';
import { apiFetch } from '@/lib/api';

export default function CreateEventPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventSchema),
  });

  async function onSubmit(data: CreateEventFormValues) {
    setServerError(null);
    try {
      await apiFetch('/api/events', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          startsAt: new Date(data.startsAt).toISOString(),
          endsAt: new Date(data.endsAt).toISOString(),
          registrationDeadline: new Date(data.registrationDeadline).toISOString(),
        }),
      });
      router.push('/organizer');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Failed to create event');
    }
  }

  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="mb-6 text-2xl font-semibold">Create Event</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            type="text"
            {...register('title')}
            className="mt-1 w-full rounded border px-3 py-2"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            {...register('description')}
            rows={4}
            className="mt-1 w-full rounded border px-3 py-2"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="startsAt" className="block text-sm font-medium">
              Starts At
            </label>
            <input
              id="startsAt"
              type="datetime-local"
              {...register('startsAt')}
              className="mt-1 w-full rounded border px-3 py-2"
            />
            {errors.startsAt && (
              <p className="mt-1 text-sm text-red-600">{errors.startsAt.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="endsAt" className="block text-sm font-medium">
              Ends At
            </label>
            <input
              id="endsAt"
              type="datetime-local"
              {...register('endsAt')}
              className="mt-1 w-full rounded border px-3 py-2"
            />
            {errors.endsAt && (
              <p className="mt-1 text-sm text-red-600">{errors.endsAt.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="registrationDeadline" className="block text-sm font-medium">
            Registration Deadline
          </label>
          <input
            id="registrationDeadline"
            type="datetime-local"
            {...register('registrationDeadline')}
            className="mt-1 w-full rounded border px-3 py-2"
          />
          {errors.registrationDeadline && (
            <p className="mt-1 text-sm text-red-600">
              {errors.registrationDeadline.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="capacity" className="block text-sm font-medium">
            Capacity
          </label>
          <input
            id="capacity"
            type="number"
            {...register('capacity')}
            className="mt-1 w-full rounded border px-3 py-2"
          />
          {errors.capacity && (
            <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input id="isTeamEvent" type="checkbox" {...register('isTeamEvent')} />
          <label htmlFor="isTeamEvent" className="text-sm font-medium">
            This is a team event
          </label>
        </div>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {isSubmitting ? 'Creating...' : 'Create Event'}
        </button>
      </form>
    </main>
  );
}