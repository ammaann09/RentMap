import React from 'react';
import { Star, MapPin, DollarSign, Users, Clock, Wifi, Droplets, Zap } from 'lucide-react';
import { format } from 'date-fns';
import ReviewList from '../Review/ReviewList';
import AddReviewForm from '../Review/AddReviewForm';

function HouseDetail({ house }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{house.title}</h1>
        <div className="flex items-center gap-2 mt-2 text-gray-600">
          <MapPin className="w-4 h-4" />
          <span>{house.location.address?.street}, {house.location.address?.city}</span>
        </div>
      </div>

      {/* Price and Rating */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
        <div className="flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-green-600" />
          <span className="text-3xl font-bold text-gray-900">
            ₹{house.monthlyRent.toLocaleString()}
            <span className="text-sm font-normal text-gray-600">/month</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.floor(house.averageRating)
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-lg font-semibold">{house.averageRating.toFixed(1)}</span>
          <span className="text-gray-500">({house.totalReviews} reviews)</span>
        </div>
      </div>

      {/* Images */}
      {house.images?.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {house.images.slice(0, 2).map((image, index) => (
            <img
              key={index}
              src={image.url}
              alt={image.caption || `House image ${index + 1}`}
              className="w-full h-48 object-cover rounded-lg"
            />
          ))}
        </div>
      )}

      {/* Amenities */}
      {house.amenities?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Amenities</h3>
          <div className="flex flex-wrap gap-2">
            {house.amenities.map((amenity) => (
              <span
                key={amenity}
                className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {amenity === 'wifi' && <Wifi className="w-4 h-4" />}
                {amenity === 'water' && <Droplets className="w-4 h-4" />}
                {amenity === 'electricity' && <Zap className="w-4 h-4" />}
                {amenity}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Restrictions */}
      {house.restrictions?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-red-600">Restrictions</h3>
          <ul className="space-y-2">
            {house.restrictions.map((restriction, index) => (
              <li key={index} className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-1 text-red-500" />
                <span className="text-gray-700">{restriction.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pros & Cons */}
      <div className="grid grid-cols-2 gap-4">
        {house.pros?.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 text-green-600">Pros</h3>
            <ul className="space-y-1">
              {house.pros.map((pro, index) => (
                <li key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {house.cons?.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 text-red-600">Cons</h3>
            <ul className="space-y-1">
              {house.cons.map((con, index) => (
                <li key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span>{con}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Reviews Section */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Reviews</h3>
        <AddReviewForm houseId={house._id} />
        <ReviewList houseId={house._id} />
      </div>
    </div>
  );
}

export default HouseDetail;