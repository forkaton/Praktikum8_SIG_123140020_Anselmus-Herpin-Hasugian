import MapView from './components/MapView'
import './App.css'

function App() {
  return (
    <div className="app-container" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <header style={{ padding: '1rem', background: '#2c3e50', color: 'white', textAlign: 'center' }}>
        <h1 style={{ margin: 0 }}>WebGIS Fasilitas Publik - Anselmus (123140020)</h1>
      </header>
      <main style={{ flex: 1 }}>
        <MapView />
      </main>
    </div>
  )
}

export default App