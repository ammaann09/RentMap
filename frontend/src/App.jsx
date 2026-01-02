import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom house icon
const houseIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/609/609803.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

function App() {
  const [houses] = useState([
    {
      id: 1,
      title: 'Spacious 2BHK in Bangalore',
      position: [12.9716, 77.5946],
      rent: 25000,
      rating: 4.2,
      reviews: 15,
      address: 'MG Road, Bangalore, Karnataka',
      restrictions: ['No entry after 10 PM', 'No overnight guests'],
      amenities: ['Water', 'Electricity', 'WiFi', 'Parking'],
      pros: ['Great location', '24/7 water supply'],
      cons: ['Strict owner', 'Small kitchen']
    },
    {
      id: 2,
      title: '1BHK near Delhi Metro',
      position: [28.6139, 77.2090],
      rent: 18000,
      rating: 3.8,
      reviews: 8,
      address: 'Connaught Place, Delhi',
      restrictions: ['No pets allowed'],
      amenities: ['AC', 'Water', 'Electricity'],
      pros: ['Metro connectivity', 'Power backup'],
      cons: ['Noisy area', 'High electricity bill']
    },
    {
      id: 3,
      title: '3BHK Sea View Mumbai',
      position: [19.0760, 72.8777],
      rent: 45000,
      rating: 4.5,
      reviews: 23,
      address: 'Marine Drive, Mumbai, Maharashtra',
      restrictions: ['No cooking non-veg', 'No loud music'],
      amenities: ['Sea View', 'Gym', 'Pool', 'Security'],
      pros: ['Amazing view', 'Premium amenities'],
      cons: ['Expensive', 'Traffic noise']
    },
    {
      id: 4,
      title: 'Studio Apartment Chennai',
      position: [13.0827, 80.2707],
      rent: 15000,
      rating: 4.0,
      reviews: 12,
      address: 'T Nagar, Chennai, Tamil Nadu',
      restrictions: ['No guests after 9 PM'],
      amenities: ['Furnished', 'WiFi', 'Water'],
      pros: ['Fully furnished', 'Central location'],
      cons: ['Small space', 'No parking']
    },
    {
      id: 5,
      title: '2BHK Pune',
      position: [18.5204, 73.8567],
      rent: 22000,
      rating: 4.3,
      reviews: 18,
      address: 'Koregaon Park, Pune, Maharashtra',
      restrictions: ['Vegetarians only', 'No alcohol'],
      amenities: ['Garden', 'Security', 'Water', 'Electricity'],
      pros: ['Green area', 'Safe neighborhood'],
      cons: ['Too many rules', 'Far from city']
    },
    {
      id: 6,
      title: '1BHK Hyderabad',
      position: [17.3850, 78.4867],
      rent: 16000,
      rating: 4.1,
      reviews: 9,
      address: 'Banjara Hills, Hyderabad, Telangana',
      restrictions: ['No smoking'],
      amenities: ['WiFi', 'Water', 'Parking'],
      pros: ['IT hub nearby', 'Good food options'],
      cons: ['Traffic congestion', 'Limited space']
    },
    {
      id: 7,
      title: '2BHK Kolkata',
      position: [22.5726, 88.3639],
      rent: 20000,
      rating: 4.0,
      reviews: 11,
      address: 'Salt Lake City, Kolkata, West Bengal',
      restrictions: ['No parties', 'Maintenance fee extra'],
      amenities: ['24/7 Security', 'Lift', 'Water', 'Electricity'],
      pros: ['Peaceful area', 'Good connectivity'],
      cons: ['Humid weather', 'Mosquitoes']
    }
  ]);

  const [selectedHouse, setSelectedHouse] = useState(null);
  const [filters, setFilters] = useState({
    maxPrice: 40000,
    minRating: 4.0
  });

  const filteredHouses = houses.filter(house => 
    house.rent <= filters.maxPrice && house.rating >= filters.minRating
  );

  // Proper India boundaries
  const indiaBounds = [
    [6.0, 68.0],  // Southwest (Kanyakumari, Gujarat)
    [37.0, 98.0]  // Northeast (Kashmir, Arunachal)
  ];

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
        color: 'white',
        padding: '1rem 2rem',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '28px' }}>🇮🇳</span> Indian Rental Review Platform
        </h1>
        <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>Find rental properties across India with verified resident reviews</p>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <div style={{
          width: '350px',
          background: '#f8fafc',
          padding: '20px',
          borderRight: '1px solid #e2e8f0',
          overflowY: 'auto'
        }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#1e3a8a' }}>
            <span style={{ fontSize: '20px' }}>🏠</span> Properties in India ({filteredHouses.length})
          </h2>
          
          {/* Filters */}
          <div style={{ 
            marginBottom: '20px', 
            background: 'white', 
            padding: '15px', 
            borderRadius: '10px', 
            boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
            border: '1px solid #e5e7eb'
          }}>
            <h3 style={{ marginTop: 0, color: '#1e3a8a' }}>⚙️ Filters</h3>
            
            <div style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <label style={{ fontWeight: '500', color: '#1e3a8a' }}>Max Price: ₹{filters.maxPrice.toLocaleString()}</label>
                <span style={{ color: '#059669', fontWeight: 'bold' }}>₹{filters.maxPrice.toLocaleString()}</span>
              </div>
              <input 
                type="range" 
                min="5000" 
                max="50000" 
                step="5000" 
                value={filters.maxPrice}
                onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
                style={{ width: '100%', height: '6px', borderRadius: '3px', background: '#e5e7eb' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                <span>₹5k</span>
                <span>₹50k</span>
              </div>
            </div>
            
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <label style={{ fontWeight: '500', color: '#1e3a8a' }}>Min Rating: {filters.minRating}⭐</label>
                <span style={{ color: '#d97706', fontWeight: 'bold' }}>{filters.minRating}⭐</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="5" 
                step="0.5" 
                value={filters.minRating}
                onChange={(e) => setFilters({...filters, minRating: parseFloat(e.target.value)})}
                style={{ width: '100%', height: '6px', borderRadius: '3px', background: '#e5e7eb' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                <span>1⭐</span>
                <span>5⭐</span>
              </div>
            </div>
          </div>

          {/* House Listings */}
          {filteredHouses.map(house => (
            <div 
              key={house.id} 
              onClick={() => setSelectedHouse(house)}
              style={{
                background: selectedHouse?.id === house.id ? '#dbeafe' : 'white',
                padding: '15px',
                marginBottom: '15px',
                borderRadius: '10px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                borderLeft: '4px solid #1e40af',
                cursor: 'pointer',
                transition: 'all 0.2s',
                border: selectedHouse?.id === house.id ? '2px solid #1e3a8a' : '1px solid #e5e7eb'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  background: '#1e3a8a', 
                  color: 'white',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold'
                }}>
                  {house.address.split(',')[1]?.trim().charAt(0) || 'I'}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0, color: '#1e293b', fontSize: '16px' }}>{house.title}</h3>
                  <p style={{ margin: '3px 0 0 0', color: '#6b7280', fontSize: '13px' }}>
                    {house.address.split(',')[1]?.trim() || 'India'}
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#059669', fontWeight: 'bold' }}>
                  <span style={{ fontSize: '18px' }}>₹</span>
                  <span style={{ fontSize: '20px' }}>{house.rent.toLocaleString()}</span>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>/month</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#fef3c7', padding: '4px 8px', borderRadius: '20px' }}>
                  <span style={{ color: '#d97706', fontSize: '18px' }}>★</span>
                  <span style={{ fontWeight: 'bold' }}>{house.rating}</span>
                  <span style={{ color: '#6b7280', fontSize: '14px' }}>({house.reviews})</span>
                </div>
              </div>
              
              <div style={{ fontSize: '13px', color: '#dc2626', marginTop: '8px', padding: '5px', background: '#fee2e2', borderRadius: '5px' }}>
                <strong>⚠️ Rules:</strong> {house.restrictions.join(', ')}
              </div>
              
              <div style={{ display: 'flex', gap: '5px', marginTop: '10px', flexWrap: 'wrap' }}>
                {house.amenities.slice(0, 3).map((amenity, idx) => (
                  <span key={idx} style={{
                    background: '#dbeafe',
                    color: '#1e40af',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Map Area */}
        <div style={{ flex: 1, position: 'relative' }}>
          <MapContainer
            center={[23.5, 80]}  // Center of India
            zoom={4.5}
            minZoom={3.5}
            maxZoom={10}
            style={{ height: '100%', width: '100%' }}
            maxBounds={indiaBounds}
            maxBoundsViscosity={1.0}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {filteredHouses.map(house => (
              <Marker
                key={house.id}
                position={house.position}
                icon={houseIcon}
                eventHandlers={{
                  click: () => setSelectedHouse(house),
                }}
              >
                <Popup>
                  <div style={{ minWidth: '280px', maxWidth: '350px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      <div style={{ 
                        width: '50px', 
                        height: '50px', 
                        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)', 
                        color: 'white',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '20px'
                      }}>
                        {house.address.split(',')[1]?.trim().charAt(0) || 'I'}
                      </div>
                      <div>
                        <h3 style={{ margin: 0, color: '#1e293b' }}>{house.title}</h3>
                        <p style={{ margin: '3px 0 0 0', color: '#6b7280', fontSize: '14px' }}>
                          {house.address}
                        </p>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                      <div style={{ color: '#059669', fontWeight: 'bold', fontSize: '22px' }}>
                        ₹{house.rent.toLocaleString()}<span style={{ fontSize: '14px', color: '#6b7280' }}>/month</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#fef3c7', padding: '6px 12px', borderRadius: '15px' }}>
                        <span style={{ color: '#d97706', fontSize: '20px' }}>★</span>
                        <span style={{ fontWeight: 'bold', fontSize: '18px' }}>{house.rating}</span>
                        <span style={{ color: '#6b7280', fontSize: '14px' }}>({house.reviews} reviews)</span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                      <div>
                        <div style={{ color: '#059669', fontWeight: 'bold', marginBottom: '5px' }}>✅ Pros</div>
                        <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '14px' }}>
                          {house.pros.map((pro, i) => (
                            <li key={i} style={{ color: '#065f46' }}>{pro}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div style={{ color: '#dc2626', fontWeight: 'bold', marginBottom: '5px' }}>❌ Cons</div>
                        <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '14px' }}>
                          {house.cons.map((con, i) => (
                            <li key={i} style={{ color: '#b91c1c' }}>{con}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    <div style={{ background: '#fef3c7', padding: '10px', borderRadius: '8px', marginBottom: '10px' }}>
                      <div style={{ color: '#92400e', fontWeight: 'bold', marginBottom: '5px' }}>🏠 Amenities</div>
                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        {house.amenities.map((amenity, idx) => (
                          <span key={idx} style={{
                            background: '#1e3a8a',
                            color: 'white',
                            padding: '4px 10px',
                            borderRadius: '15px',
                            fontSize: '12px',
                            fontWeight: '500'
                          }}>
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div style={{ background: '#fee2e2', padding: '10px', borderRadius: '8px' }}>
                      <div style={{ color: '#dc2626', fontWeight: 'bold', marginBottom: '5px' }}>⚠️ Restrictions</div>
                      <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '14px' }}>
                        {house.restrictions.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
          
          {/* Stats Card */}
          <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            minWidth: '240px',
            border: '2px solid #1e3a8a',
            background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)'
          }}>
            <h4 style={{ marginTop: 0, color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #1e3a8a', paddingBottom: '8px' }}>
              <span style={{ fontSize: '24px' }}>📊</span> India Rentals Stats
            </h4>
            <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                background: '#1e3a8a', 
                color: 'white',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '20px'
              }}>
                🇮🇳
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Properties in</div>
                <div style={{ fontWeight: 'bold', color: '#1e3a8a', fontSize: '18px' }}>{houses.length} Cities</div>
              </div>
            </div>
            <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                background: '#d97706', 
                color: 'white',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '20px'
              }}>
                ⭐
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Avg Rating</div>
                <div style={{ fontWeight: 'bold', color: '#d97706', fontSize: '18px' }}>4.2 / 5.0</div>
              </div>
            </div>
            <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                background: '#059669', 
                color: 'white',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '20px'
              }}>
                ₹
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Avg Monthly Rent</div>
                <div style={{ fontWeight: 'bold', color: '#059669', fontSize: '18px' }}>₹25,857</div>
              </div>
            </div>
            <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                background: '#7c3aed', 
                color: 'white',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '20px'
              }}>
                💬
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Verified Reviews</div>
                <div style={{ fontWeight: 'bold', color: '#7c3aed', fontSize: '18px' }}>96 Reviews</div>
              </div>
            </div>
          </div>

          {/* Selected House Details */}
          {selectedHouse && (
            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '20px',
              right: '20px',
              background: 'white',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
              maxHeight: '300px',
              overflowY: 'auto',
              border: '3px solid #1e3a8a',
              background: 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div style={{ 
                    width: '60px', 
                    height: '60px', 
                    background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)', 
                    color: 'white',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '24px'
                  }}>
                    {selectedHouse.address.split(',')[1]?.trim().charAt(0) || 'I'}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, color: '#1e293b' }}>{selectedHouse.title}</h3>
                    <p style={{ margin: '5px 0 0 0', color: '#6b7280', fontSize: '15px' }}>
                      <span style={{ fontWeight: 'bold', color: '#1e3a8a' }}>📍</span> {selectedHouse.address}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedHouse(null)}
                  style={{
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    fontSize: '20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  ✕
                </button>
              </div>
              
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '20px', 
                marginTop: '20px',
                borderTop: '2px solid #e5e7eb',
                paddingTop: '20px'
              }}>
                <div>
                  <h4 style={{ color: '#059669', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>✅</span> What Residents Liked
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {selectedHouse.pros.map((pro, i) => (
                      <li key={i} style={{ marginBottom: '5px', color: '#065f46' }}>{pro}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 style={{ color: '#dc2626', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>❌</span> Areas for Improvement
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {selectedHouse.cons.map((con, i) => (
                      <li key={i} style={{ marginBottom: '5px', color: '#b91c1c' }}>{con}</li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div style={{ 
                marginTop: '20px',
                padding: '15px',
                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                borderRadius: '10px',
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '15px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#92400e' }}>Monthly Rent</div>
                  <div style={{ color: '#059669', fontWeight: 'bold', fontSize: '24px' }}>₹{selectedHouse.rent.toLocaleString()}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#92400e' }}>Resident Rating</div>
                  <div style={{ color: '#d97706', fontWeight: 'bold', fontSize: '24px' }}>
                    {selectedHouse.rating} <span style={{ fontSize: '16px', color: '#6b7280' }}>/ 5.0</span>
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#92400e' }}>Verified Reviews</div>
                  <div style={{ color: '#7c3aed', fontWeight: 'bold', fontSize: '24px' }}>{selectedHouse.reviews}</div>
                </div>
                <button style={{
                  background: '#1e3a8a',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}>
                  🏠 View Full Details
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: 'white',
        padding: '1rem',
        textAlign: 'center',
        fontSize: '14px',
        borderTop: '3px solid #1e40af'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
          <span style={{ fontSize: '20px' }}>🇮🇳</span>
          <p style={{ margin: 0, fontWeight: 'bold' }}>
            Indian Rental Review Platform • Verified Reviews from Actual Residents Only
          </p>
        </div>
        <p style={{ margin: '5px 0 0 0', fontSize: '12px', opacity: 0.7 }}>
          ⚠️ All reviews are submitted by verified previous residents • 📞 Contact: support@indianrentals.com
        </p>
      </footer>
    </div>
  );
}

export default App;