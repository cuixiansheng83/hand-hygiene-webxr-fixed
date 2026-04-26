import { useEffect, useState } from 'react'

export function useXRSupport() {
  const [state, setState] = useState({
    checked: false,
    supported: false,
    message: '正在检测 WebXR 支持状态...',
  })

  useEffect(() => {
    let disposed = false

    async function checkSupport() {
      if (!('xr' in navigator)) {
        if (!disposed) {
          setState({
            checked: true,
            supported: false,
            message: '当前浏览器暂不支持 WebXR，请使用 Meta Quest 浏览器或支持 WebXR 的浏览器访问。',
          })
        }
        return
      }

      try {
        const supported = await navigator.xr.isSessionSupported('immersive-vr')
        if (!disposed) {
          setState({
            checked: true,
            supported,
            message: supported
              ? '当前浏览器支持 WebXR，可进入 VR 训练。'
              : '当前浏览器暂不支持 WebXR，请使用 Meta Quest 浏览器或支持 WebXR 的浏览器访问。',
          })
        }
      } catch {
        if (!disposed) {
          setState({
            checked: true,
            supported: false,
            message: '当前浏览器暂不支持 WebXR，请使用 Meta Quest 浏览器或支持 WebXR 的浏览器访问。',
          })
        }
      }
    }

    checkSupport()
    return () => {
      disposed = true
    }
  }, [])

  return state
}

export default function XRSupportNotice({ support }) {
  return (
    <p className={support.supported ? 'support support-ok' : 'support support-warn'}>
      {support.message}
    </p>
  )
}
