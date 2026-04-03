import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useNavigate, Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const redIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-red.png',
  iconRetinaUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const singaporeCenter = [1.3521, 103.8198];

export default function CommunityClubsMap({ clubs = [], role, monthlyIncome, accountStatus }) {
  const navigate = useNavigate();

  return (
    <div style={{ height: '600px', width: '100%' }}>
      <MapContainer center={singaporeCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {clubs.map((club, index) => (
          <Marker
            key={index}
            position={[club.coordinates[1], club.coordinates[0]]}
            icon={club.lowFulfilment ? redIcon : new L.Icon.Default()}
          >
            <Popup>
              <div>
                <h3 style={{ margin: '0 0 8px 0' }}>{club.name}</h3>
                {club.address && <p style={{ margin: '4px 0' }}>{club.address}</p>}
                {club.postal && <p style={{ margin: '4px 0' }}>Postal: {club.postal}</p>}
                <p style={{ margin: '4px 0' }}>
                  Fulfilment: {club.fulfilmentRate != null ? `${Math.round(club.fulfilmentRate * 100)}%` : 'No data'}
                  {club.lowFulfilment && (
                    <span style={{ color: 'red', marginLeft: 6 }}>
                      (Below 50%) — <Link to={role === 'C' ? '/clientDashboard' : '/managerDashboard'}>View shortages</Link>
                    </span>
                  )}
                </p>
                {club.link && (
                  <a href={club.link} target="_blank" rel="noopener noreferrer">Visit Website</a>
                )}
                {role === 'C' && accountStatus === 'Confirmed' && (
                  <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                    <button onClick={() => navigate('/donationForm', { state: { cc: club.name } })}>
                      Donate
                    </button>
                    {monthlyIncome < 800 && (
                      <button onClick={() => navigate('/requestForm', { state: { cc: club.name } })}>
                        Request
                      </button>
                    )}
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
