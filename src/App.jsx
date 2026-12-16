import { useState, useEffect } from 'react'
import './styles/App.css'
import WheelOfFortune from './components/Wheel'
import SettingsMenu from './components/SettingsMenu';
import { generateUniqueID } from './utils';
import { DEFAULT_WHEEL_BACKGROUND } from './utils/const';
import { setMuted } from './utils/sound';

function App() {

  const [showSettings, setShowSettings] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try { return localStorage.getItem('soundEnabled') !== 'false' } catch { return true }
  })
  const [sectors, setSectors] = useState([
    {id: generateUniqueID(), label: '', color: DEFAULT_WHEEL_BACKGROUND},
    {id: generateUniqueID(), label: '', color: DEFAULT_WHEEL_BACKGROUND},
  ])

  useEffect(() => {
    setMuted(!soundEnabled)
    try { localStorage.setItem('soundEnabled', String(soundEnabled)) } catch { /* ignore */ }
  }, [soundEnabled])

  return (
    <>
      <div id='root' className='container'>
        <div className='content-page'>

          <div className='headline-container'>
            <h1>Viiniruletti</h1>
            <button 
              id='settings-button' 
              className={`settings-button ${showSettings ? 'active': ''}`}
              onClick={() => setShowSettings(!showSettings)}>⚙</button>
          </div>


          <div id='wheel-container' className='container'>
            <div id='knob-container' className='container'>
              <div id='knob' className='triangle-down'></div>
            </div>
            <WheelOfFortune
              sectors={sectors}
              size={800}
              onSelect={(sector, index) => console.log(`Selected ${sector.label} (index ${index})`)}
            />
          </div>
        </div>
        <SettingsMenu
          sectors={sectors}
          setSectors={setSectors}
          showMenu={showSettings}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled} />
      </div>
    </>
  );
};

export default App
