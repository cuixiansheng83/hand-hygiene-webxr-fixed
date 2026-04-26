import { useState } from 'react'
import CanvasLabel from './CanvasLabel.jsx'

export default function ThreeButton({
  label,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 0.72,
  height = 0.22,
  color = '#0f8fcf',
  disabled = false,
  onClick,
}) {
  const [hovered, setHovered] = useState(false)
  const activeColor = disabled ? '#8aa4b3' : hovered ? '#0369a1' : color

  return (
    <group
      position={position}
      rotation={rotation}
      pointerEventsType={{ deny: 'grab' }}
      onClick={(event) => {
        event.stopPropagation()
        if (!disabled) onClick?.()
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh>
        <boxGeometry args={[width, height, 0.04]} />
        <meshStandardMaterial color={activeColor} roughness={0.55} metalness={0.05} />
      </mesh>
      <CanvasLabel
        title={label}
        body=""
        width={width * 0.92}
        height={height * 0.7}
        position={[0, 0, 0.026]}
        transparent
        titleColor="#ffffff"
        bodyColor="#ffffff"
      />
    </group>
  )
}
