import { useState } from 'react';
import { calculateRouteComparison } from '../utils/carbonCalculations';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet markers not showing in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Top 10 countries with their carbon intensity data
const INTENSITY_DATA = [
  { lat: 20.5937, lng: 78.9629, country: 'India', intensity: 'High (714g/kWh)' },
  { lat: 37.0902, lng: -95.7129, country: 'USA', intensity: 'Medium (386g/kWh)' },
  { lat: 35.8617, lng: 104.1954, country: 'China', intensity: 'High (544g/kWh)' },
  { lat: 60.1282, lng: 18.6435, country: 'Sweden', intensity: 'Very Low (13g/kWh)' },
  { lat: 46.2276, lng: 2.2137, country: 'France', intensity: 'Low (56g/kWh)' },
  { lat: 51.1657, lng: 10.4515, country: 'Germany', intensity: 'Medium (385g/kWh)' },
  { lat: -25.2744, lng: 133.7751, country: 'Australia', intensity: 'High (656g/kWh)' },
  { lat: 56.1304, lng: -106.3468, country: 'Canada', intensity: 'Low (120g/kWh)' },
  { lat: -14.2350, lng: -51.9253, country: 'Brazil', intensity: 'Low (82g/kWh)' },
  { lat: 36.2048, lng: 138.2529, country: 'Japan', intensity: 'Medium (463g/kWh)' },
];

export default function MapExplorer() {
  const [distanceInput, setDistanceInput] = useState('');
  const [routeResult, setRouteResult] = useState<{distanceText: string, car: number, train: number, flight: number} | null>(null);

  const calculateRoute = () => {
    const distanceKm = parseFloat(distanceInput);
    if (isNaN(distanceKm) || distanceKm <= 0) return;
    
    const emissions = calculateRouteComparison(distanceKm);
    setRouteResult({
      distanceText: `${distanceKm.toFixed(1)} km`,
      ...emissions
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Map Explorer</h1>
        <p className="text-gray-500 mt-1">
          Explore global carbon intensity and compare transport emissions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Controls */}
        <div className="card lg:col-span-1 flex flex-col gap-6">
          <div>
            <h2 className="text-xl font-bold mb-4 text-gray-900">Route Calculator</h2>
            <label className="block text-sm font-bold mb-2 text-gray-700">Distance (in km)</label>
            <input 
              type="number" 
              min="1"
              value={distanceInput} 
              onChange={(e) => setDistanceInput(e.target.value)} 
              className="input-field" 
              placeholder="e.g. 500"
            />
          </div>

          <button 
            onClick={calculateRoute} 
            disabled={!distanceInput || parseFloat(distanceInput) <= 0}
            className="btn-primary w-full"
          >
            Compare Options
          </button>

          {/* Results */}
          {routeResult && (
            <div className="mt-2 space-y-4">
              <div className="text-center pb-4 border-b border-gray-100">
                <span className="text-2xl font-black text-gray-900">{routeResult.distanceText}</span>
                <span className="block text-sm text-gray-500">Travel Distance</span>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 rounded-xl border border-red-200 bg-red-50">
                  <div className="flex items-center gap-2 font-medium">
                    <span className="text-xl">✈️</span> Flight
                  </div>
                  <div className="font-bold text-red-600">{routeResult.flight.toFixed(1)} kg</div>
                </div>
                
                <div className="flex justify-between items-center p-3 rounded-xl border border-amber-200 bg-amber-50">
                  <div className="flex items-center gap-2 font-medium">
                    <span className="text-xl">🚗</span> Car (Solo)
                  </div>
                  <div className="font-bold text-amber-600">{routeResult.car.toFixed(1)} kg</div>
                </div>

                <div className="flex justify-between items-center p-3 rounded-xl border-2 border-primary bg-[#ecfdf5] shadow-sm relative overflow-hidden">
                  <div className="absolute right-0 top-0 text-[9px] font-bold bg-primary text-white px-2 py-1 rounded-bl-xl tracking-wider uppercase">Winner</div>
                  <div className="flex items-center gap-2 font-medium">
                    <span className="text-xl">🚂</span> Train
                  </div>
                  <div className="font-bold text-primary">{routeResult.train.toFixed(1)} kg</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Map */}
        <div className="card lg:col-span-2 p-2 overflow-hidden h-[600px] flex flex-col relative z-0">
          <MapContainer 
            center={[20, 0]} 
            zoom={2} 
            scrollWheelZoom={false}
            className="w-full h-full rounded-xl z-0"
            style={{ minHeight: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {INTENSITY_DATA.map((data, idx) => (
              <Marker key={idx} position={[data.lat, data.lng]}>
                <Popup>
                  <div className="font-sans">
                    <div className="font-bold text-gray-900">{data.country}</div>
                    <div className="text-sm text-gray-600 mt-1">Carbon Intensity:</div>
                    <div className={`text-sm font-bold mt-1 ${
                      data.intensity.includes('High') ? 'text-red-500' : 
                      data.intensity.includes('Low') ? 'text-primary' : 'text-amber-500'
                    }`}>
                      {data.intensity}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

      </div>
    </div>
  );
}
