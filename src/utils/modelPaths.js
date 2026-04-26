export function assetPath(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}

export function modelPath(fileName) {
  return assetPath(`models/${fileName}`)
}
