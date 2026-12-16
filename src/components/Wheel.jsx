import { useState, useRef, useEffect } from "react";
import '../styles/wheel.css'
import { playTick, playWin, unlockAudio } from "../utils/sound";
import { polar, calculateRotations, calculateLuminanceHex, wrapText, calculateSectorFontSize } from "../utils";

export default function WheelOfFortune({ sectors = [], size = 800, onSelect }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef(null);
  const rafRef = useRef(null);

  const sizeUnits = 100;
  const cx = sizeUnits / 2;
  const cy = sizeUnits / 2;
  const r = sizeUnits / 2 - 1;
  
  // basically this results into central angle of sector (when all sectors are the same size)
  const sweep = 360 / sectors.length; 
  const MAX_LABEL_LENGTH = 20

  // Start drawing from top of the circle (-90 deg)
  let startAngle = -90;

  // Poll the wheel's live (CSS-transitioned) rotation and tick whenever a sector boundary passes the knob
  function startTicking() {
    let lastIndex = null
    const loop = () => {
      const el = wheelRef.current
      if (!el) return
      const deg = parseFloat(getComputedStyle(el).rotate) || 0
      const index = Math.floor(((360 - (deg % 360)) % 360) / sweep)
      if (lastIndex !== null && index !== lastIndex) playTick()
      lastIndex = index
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
  }

  function stopTicking() { cancelAnimationFrame(rafRef.current) }

  useEffect(() => stopTicking, [])

  function onSpinClick(e) {
    unlockAudio()
    stopTicking()

    let [spinRotation, offset, theoreticalMax] = calculateRotations(3, 7, true)
    while( spinRotation === rotation) {
      [spinRotation, offset, theoreticalMax] = calculateRotations(3, 7, true)
    }
    
    setRotation(prev => {
      const newRotation = prev + spinRotation
      setSelectedIndex(null)
      return newRotation % (5 * theoreticalMax)
    })

    startTicking()
  }

  function calculateTextRotation(midAngle, offset) {
    let textRotation = midAngle + offset
    if( textRotation > 90 && textRotation < 270) {textRotation += 180}
    return textRotation
  }

  const paths = sectors.map((sector, i) => {
    const endAngle = startAngle + sweep;
    const starting_coordinates = polar(cx, cy, r, startAngle);
    const ending_coordinates = polar(cx, cy, r, endAngle);

    // SVG variable determines how overlapping arcs are drawn
    // See SVG documentation for more detail
    const largeArc = sweep > 180 ? 1 : 0

    // Again svg attributes 
    const d = [
      `M ${cx} ${cy}`, // Move to (cx, cy)
      `L ${starting_coordinates.x} ${starting_coordinates.y}`, // Draw line to (x, y)
      `A ${r} ${r} 0 ${largeArc} 1 ${ending_coordinates.x} ${ending_coordinates.y}`, // Elliptical arc more info in svg documentation
      'Z'
    ].join(' ');

    const lengthLimitedLabel = sector.label.length > MAX_LABEL_LENGTH
                          ? sector.label.slice(0, MAX_LABEL_LENGTH) + '...'
                          : sector.label
    
    // Ensure that text is centered inside the sector properly
    const midAngle = startAngle + sweep / 2;
    const labelPos = {
      x: cx + (r * 0.5) * Math.cos((midAngle * Math.PI) / 180),
      y: cy + (r * 0.5) * Math.sin((midAngle * Math.PI) / 180),
      fontSize: calculateSectorFontSize(5, sectors.length, lengthLimitedLabel)
    }

    // Make sure that text is never upside down when writing text to wheel
    let textRotation = calculateTextRotation(midAngle, 0) 
    startAngle = endAngle;

    return (
      <>
        <path
          key={i}
          d={d}
          fill={sector.color}
          className={`sector ${selectedIndex === i ? 'selected' : ''}`}
          onClick={() => {
            //setSelectedIndex(i);
            //if (onSelect) onSelect(sector, i);
          }}
        />
        <text 
          x={labelPos.x} 
          y={labelPos.y}
          textAnchor="middle"
          fill={calculateLuminanceHex(sector.color) < 96 ? 'white': 'black'}
          transform={`rotate(${textRotation} ${labelPos.x} ${labelPos.y})`}
          style={ {'--sector-font-size': `${labelPos.fontSize}px`} } 
          className="sector-label">
            {wrapText(lengthLimitedLabel, 15).map((line, j) => (
              <tspan key={j} x={labelPos.x} dy={j === 0 ? 0: "1.2em"}>
                {line}
              </tspan>
            ))}
        </text>
      </>
    );
  });

  return (
    <>
      <div className="wheel" 
        ref={wheelRef}
        style={{ 'rotate': `${rotation}deg`, '--wheel-size': `${size}px` }}
        onTransitionEnd={(e) => {
          
          if( e.propertyName !== "rotate") return

          stopTicking()
          playWin()

          const effectiveOffset = rotation % 360
          const selected = Math.floor(((360 - effectiveOffset) % 360) / sweep)
          setSelectedIndex(selected)

          if(onSelect) onSelect(sectors[selected], selected)
        }}>
        <svg viewBox={`0 0 ${sizeUnits} ${sizeUnits}`}>{paths}</svg>
      </div>

      <div className="button-container container">
        <button onClick={onSpinClick}>Pyöräytä</button>
      </div>
    </>
  )
}   