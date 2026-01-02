import React, { useState } from 'react';
import { Star, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewApi } from '../../services/api';
import toast from 'react-hot-toast';

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(5).max(100),
  content: z.string().min(10).max(2000),
  pros: z.array(z.string()).optional(),
  cons: z.array(z.string()).optional(),
  issues: z.array(z.enum(['deposit', 'owner_behavior', 'utilities', 'neighbors', 'maintenance', 'security'])).optional(),
  residencyPeriod: z.object({
    from: z.string(),
    to: z.string()
  })
});

function AddReviewForm({ houseId }) {
  const [hoveredRating, setHoveredRating] = useState(0);
  const queryClient = useQueryClient();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      pros: [],
      cons: [],
      issues: []
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => reviewApi.createReview(houseId, data),
    onSuccess: () => {
      toast.success('Review submitted successfully!');
      queryClient.invalidateQueries(['reviews', houseId]);
      queryClient.invalidateQueries(['house', houseId]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to submit review');
    }
  });

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  const addItem = (field, value) => {
    const current = watch(field) || [];
    if (value && !current.includes(value)) {
      setValue(field, [...current, value]);
    }
  };

  const removeItem = (field, index) => {
    const current = watch(field);
    setValue(field, current.filter((_, i) => i !== index));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6 bg-white rounded-lg shadow">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Overall Rating
        </label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setValue('rating', star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="p-1"
            >
              <Star
                className={`w-8 h-8 ${
                  star <= (hoveredRating || watch('rating'))
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
        {errors.rating && (
          <p className="mt-1 text-sm text-red-600">{errors.rating.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Review Title
        </label>
        <input
          type="text"
          {...register('title')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Summarize your experience"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Detailed Review
        </label>
        <textarea
          {...register('content')}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Share your experience living here..."
        />
        {errors.content && (
          <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
        )}
      </div>

      {/* Issues Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Issues Faced (Select all that apply)
        </label>
        <div className="flex flex-wrap gap-2 mb-4">
          {['deposit', 'owner_behavior', 'utilities', 'neighbors', 'maintenance', 'security'].map((issue) => (
            <button
              key={issue}
              type="button"
              onClick={() => addItem('issues', issue)}
              className={`px-3 py-1 rounded-full text-sm ${
                (watch('issues') || []).includes(issue)
                  ? 'bg-red-100 text-red-800 border border-red-300'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              {issue.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {(watch('issues') || []).map((issue, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
            >
              {issue.replace('_', ' ')}
              <button
                type="button"
                onClick={() => removeItem('issues', index)}
                className="ml-1 text-red-600 hover:text-red-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Residency Period */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Moved In
          </label>
          <input
            type="date"
            {...register('residencyPeriod.from')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Moved Out
          </label>
          <input
            type="date"
            {...register('residencyPeriod.to')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
      </div>

      {/* Verification Notice */}
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="text-sm text-yellow-800">
              <strong>Verification Required:</strong> Only verified previous residents can leave reviews.
              Your review will be marked as "Verified Resident" once we confirm your residency.
            </p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={mutation.isLoading}
        className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {mutation.isLoading ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}

export default AddReviewForm;