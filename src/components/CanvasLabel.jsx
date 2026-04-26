import { useEffect, useMemo } from 'react'
import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const paragraphs = String(text).split('\n')
  let cursorY = y

  paragraphs.forEach((paragraph) => {
    const units = Array.from(paragraph)
    let line = ''

    units.forEach((unit) => {
      const testLine = line + unit
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, cursorY)
        line = unit
        cursorY += lineHeight
      } else {
        line = testLine
      }
    })

    if (line) {
      ctx.fillText(line, x, cursorY)
      cursorY += lineHeight
    }

    cursorY += lineHeight * 0.35
  })

  return cursorY
}

function createTexture({
  title,
  body,
  width = 1024,
  height = 512,
  background = '#f8fcff',
  titleColor = '#075985',
  bodyColor = '#163447',
  accent = '#0ea5e9',
  transparent = false,
}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (!transparent) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)
    ctx.strokeStyle = '#b9dff3'
    ctx.lineWidth = 8
    ctx.strokeRect(4, 4, width - 8, height - 8)
    ctx.fillStyle = accent
    ctx.fillRect(0, 0, 16, height)
  }

  const padding = transparent ? 16 : 64
  ctx.textBaseline = 'top'
  ctx.fillStyle = titleColor
  ctx.font =
    '700 54px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif'
  const titleBottom = drawWrappedText(ctx, title, padding, transparent ? 8 : 42, width - padding * 2, 64)

  ctx.fillStyle = bodyColor
  ctx.font =
    '400 36px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif'
  drawWrappedText(
    ctx,
    Array.isArray(body) ? body.filter(Boolean).join('\n') : body,
    padding,
    titleBottom + 14,
    width - padding * 2,
    48,
  )

  const texture = new CanvasTexture(canvas)
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export default function CanvasLabel({
  title,
  body,
  width = 1.8,
  height = 0.9,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  background,
  titleColor,
  bodyColor,
  accent,
  transparent = false,
}) {
  const texture = useMemo(
    () =>
      createTexture({
        title,
        body,
        background,
        titleColor,
        bodyColor,
        accent,
        transparent,
      }),
    [accent, background, body, bodyColor, title, titleColor, transparent],
  )

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent={transparent} toneMapped={false} />
    </mesh>
  )
}
