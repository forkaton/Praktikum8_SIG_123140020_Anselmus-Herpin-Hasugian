import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet'
import L from 'leaflet'
import api from '../config/api'

// Memperbaiki bug default icon Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapView() {
    const [geojsonData, setGeojsonData] = useState(null)

    // 1. Fetch data GeoJSON dari FastAPI
    useEffect(() => {
        const fetchGeoJSON = async () => {
            try {
                const response = await api.get('/geojson/fasilitas');
                setGeojsonData(response.data);
            } catch (error) {
                console.error("Gagal mengambil data:", error);
            }
        };
        fetchGeoJSON();
    }, []);

    // 2. Fungsi Styling Dinamis
    const getStyle = (feature) => {
        const nama = feature.properties.nama.toLowerCase();
        let pointColor = '#666666'; 

        if (nama.includes('rs') || nama.includes('rumah sakit') || nama.includes('klinik')) {
            pointColor = '#FF0000'; // Merah
        } else if (nama.includes('masjid') || nama.includes('musholla')) {
            pointColor = '#00FF00'; // Hijau
        } else if (nama.includes('sekolah') || nama.includes('sman')) {
            pointColor = '#0000FF'; // Biru
        }

        return { radius: 8, fillColor: pointColor, color: '#000', weight: 1, opacity: 1, fillOpacity: 0.8 };
    };

    // 3. Interaksi (Popup, Hover, Zoom)
    const onEachFeature = (feature, layer) => {
        const nama = feature.properties.nama;

        layer.bindPopup(`
            <div style="text-align:center;">
                <h3 style="margin: 0; color: #333;">${nama}</h3>
                <p style="margin: 5px 0 0 0; font-size: 12px;">ID Fasilitas: ${feature.properties.id}</p>
            </div>
        `);

        layer.on({
            mouseover: (e) => { e.target.setStyle({ weight: 3, color: '#FFD700', fillOpacity: 1 }); },
            mouseout: (e) => { e.target.setStyle(getStyle(feature)); },
            click: (e) => { const map = e.target._map; map.flyTo(e.latlng, 17, { duration: 1.5 }); }
        });
    };

    const pointToLayer = (feature, latlng) => {
        return L.circleMarker(latlng, getStyle(feature));
    };

    return (
        // Set Center ke ITERA / Lampung
        <MapContainer center={[-5.350, 105.310]} zoom={13} style={{ height: '85vh', width: '100%' }}>
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {geojsonData && (
                <GeoJSON data={geojsonData} pointToLayer={pointToLayer} onEachFeature={onEachFeature} />
            )}
        </MapContainer>
    )
}

export default MapView;