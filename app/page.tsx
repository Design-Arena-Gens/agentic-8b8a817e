'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

const SolarTrackerScene = dynamic(() => import('./components/SolarTrackerScene'), {
  ssr: false,
  loading: () => <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>Chargement de la scène 3D...</div>
})

export default function Home() {
  const [latitude, setLatitude] = useState(48.8566)
  const [longitude, setLongitude] = useState(2.3522)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [time, setTime] = useState('12:00')
  const [azimuthAngle, setAzimuthAngle] = useState(0)
  const [elevationAngle, setElevationAngle] = useState(45)
  const [autoTracking, setAutoTracking] = useState(true)
  const [panelCount, setPanelCount] = useState(4)
  const [panelWidth, setPanelWidth] = useState(2)
  const [panelHeight, setPanelHeight] = useState(1)
  const [efficiency, setEfficiency] = useState(20)
  const [timezone, setTimezone] = useState(0)

  // Calculer la position du soleil
  useEffect(() => {
    if (autoTracking) {
      const calculateSunPosition = () => {
        const datetime = new Date(`${date}T${time}:00`)
        const utcTime = datetime.getTime() + (timezone * 3600000)
        const utcDate = new Date(utcTime)

        const dayOfYear = Math.floor((utcDate.getTime() - new Date(utcDate.getFullYear(), 0, 0).getTime()) / 86400000)
        const hour = utcDate.getHours() + utcDate.getMinutes() / 60

        const latRad = latitude * Math.PI / 180

        // Déclinaison solaire
        const declination = 23.45 * Math.sin((360 / 365) * (dayOfYear - 81) * Math.PI / 180)
        const declinationRad = declination * Math.PI / 180

        // Angle horaire
        const hourAngle = 15 * (hour - 12)
        const hourAngleRad = hourAngle * Math.PI / 180

        // Élévation solaire
        const sinElevation = Math.sin(latRad) * Math.sin(declinationRad) +
                            Math.cos(latRad) * Math.cos(declinationRad) * Math.cos(hourAngleRad)
        const elevation = Math.asin(sinElevation) * 180 / Math.PI

        // Azimuth solaire
        const cosAzimuth = (Math.sin(declinationRad) - Math.sin(latRad) * sinElevation) /
                          (Math.cos(latRad) * Math.cos(Math.asin(sinElevation)))
        let azimuth = Math.acos(Math.max(-1, Math.min(1, cosAzimuth))) * 180 / Math.PI

        if (hourAngle > 0) azimuth = 360 - azimuth
        azimuth = (azimuth + 180) % 360 - 180

        setElevationAngle(Math.max(0, Math.min(90, elevation)))
        setAzimuthAngle(azimuth)
      }

      calculateSunPosition()
    }
  }, [date, time, latitude, longitude, timezone, autoTracking])

  const calculatePower = () => {
    const sunIntensity = Math.max(0, Math.sin(elevationAngle * Math.PI / 180))
    const panelArea = panelWidth * panelHeight * panelCount
    const power = sunIntensity * 1000 * panelArea * (efficiency / 100)
    return power.toFixed(2)
  }

  const calculateEnergy = () => {
    const power = parseFloat(calculatePower())
    const hoursOfSun = Math.max(0, 8 * Math.sin(elevationAngle * Math.PI / 180))
    return (power * hoursOfSun / 1000).toFixed(2)
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🌞 Simulateur de Suivi Solaire Bi-Axial</h1>
        <p>Système de pilotage automatique de panneaux photovoltaïques</p>
      </div>

      <div className="main-content">
        <div className="control-panel">
          <div className="control-section">
            <h3>📍 Localisation</h3>
            <div className="control-group">
              <label>Latitude (°)</label>
              <input
                type="number"
                value={latitude}
                onChange={(e) => setLatitude(parseFloat(e.target.value))}
                min="-90"
                max="90"
                step="0.1"
              />
            </div>
            <div className="control-group">
              <label>Longitude (°)</label>
              <input
                type="number"
                value={longitude}
                onChange={(e) => setLongitude(parseFloat(e.target.value))}
                min="-180"
                max="180"
                step="0.1"
              />
            </div>
            <div className="control-group">
              <label>Fuseau horaire (UTC)</label>
              <input
                type="number"
                value={timezone}
                onChange={(e) => setTimezone(parseFloat(e.target.value))}
                min="-12"
                max="14"
                step="0.5"
              />
            </div>
          </div>

          <div className="control-section">
            <h3>⏰ Date et Heure</h3>
            <div className="control-group">
              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="control-group">
              <label>Heure</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="control-section">
            <h3>🎯 Angles de Suivi</h3>
            <div className="control-group">
              <label>
                Azimuth (°)
                <span className="value-display">{azimuthAngle.toFixed(1)}°</span>
              </label>
              <input
                type="range"
                value={azimuthAngle}
                onChange={(e) => {
                  setAutoTracking(false)
                  setAzimuthAngle(parseFloat(e.target.value))
                }}
                min="-180"
                max="180"
                step="1"
                disabled={autoTracking}
              />
            </div>
            <div className="control-group">
              <label>
                Élévation (°)
                <span className="value-display">{elevationAngle.toFixed(1)}°</span>
              </label>
              <input
                type="range"
                value={elevationAngle}
                onChange={(e) => {
                  setAutoTracking(false)
                  setElevationAngle(parseFloat(e.target.value))
                }}
                min="0"
                max="90"
                step="1"
                disabled={autoTracking}
              />
            </div>
            <button
              className="toggle-button"
              onClick={() => setAutoTracking(!autoTracking)}
            >
              {autoTracking ? '🤖 Suivi AUTO activé' : '👆 Contrôle MANUEL'}
            </button>
          </div>

          <div className="control-section">
            <h3>⚙️ Configuration Panneaux</h3>
            <div className="control-group">
              <label>Nombre de panneaux</label>
              <input
                type="number"
                value={panelCount}
                onChange={(e) => setPanelCount(parseInt(e.target.value))}
                min="1"
                max="12"
              />
            </div>
            <div className="control-group">
              <label>Largeur (m)</label>
              <input
                type="number"
                value={panelWidth}
                onChange={(e) => setPanelWidth(parseFloat(e.target.value))}
                min="0.5"
                max="5"
                step="0.1"
              />
            </div>
            <div className="control-group">
              <label>Hauteur (m)</label>
              <input
                type="number"
                value={panelHeight}
                onChange={(e) => setPanelHeight(parseFloat(e.target.value))}
                min="0.5"
                max="5"
                step="0.1"
              />
            </div>
            <div className="control-group">
              <label>Rendement (%)</label>
              <input
                type="number"
                value={efficiency}
                onChange={(e) => setEfficiency(parseFloat(e.target.value))}
                min="10"
                max="25"
                step="0.5"
              />
            </div>
          </div>

          <div className="info-panel">
            <h4>📊 Performance</h4>
            <div className="info-row">
              <span className="info-label">Puissance instantanée:</span>
              <span className="info-value">{calculatePower()} W</span>
            </div>
            <div className="info-row">
              <span className="info-label">Énergie quotidienne:</span>
              <span className="info-value">{calculateEnergy()} kWh</span>
            </div>
            <div className="info-row">
              <span className="info-label">Surface totale:</span>
              <span className="info-value">{(panelWidth * panelHeight * panelCount).toFixed(2)} m²</span>
            </div>
            <div className="info-row">
              <span className="info-label">Mode de suivi:</span>
              <span className="info-value">{autoTracking ? 'Automatique' : 'Manuel'}</span>
            </div>
          </div>
        </div>

        <div className="viewer-container">
          <SolarTrackerScene
            azimuthAngle={azimuthAngle}
            elevationAngle={elevationAngle}
            panelCount={panelCount}
            panelWidth={panelWidth}
            panelHeight={panelHeight}
          />
        </div>
      </div>
    </div>
  )
}
