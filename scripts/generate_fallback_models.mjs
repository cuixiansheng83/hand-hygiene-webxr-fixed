import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outDir = path.join(root, 'public', 'models')
fs.mkdirSync(outDir, { recursive: true })

const materials = [
  ['ceramicWhite', [0.92, 0.98, 1, 1], 0.74, 0],
  ['medicalBlue', [0.04, 0.48, 0.72, 1], 0.65, 0],
  ['softBlue', [0.78, 0.92, 0.98, 1], 0.78, 0],
  ['floor', [0.72, 0.84, 0.88, 1], 0.8, 0],
  ['metal', [0.62, 0.72, 0.75, 1], 0.38, 0.35],
  ['darkSensor', [0.03, 0.06, 0.08, 1], 0.45, 0],
  ['teal', [0.04, 0.55, 0.52, 1], 0.62, 0],
  ['paper', [1, 0.99, 0.93, 1], 0.82, 0],
  ['skin', [0.93, 0.68, 0.54, 1], 0.76, 0],
  ['green', [0.16, 0.63, 0.32, 1], 0.7, 0],
]

const matIndex = Object.fromEntries(materials.map(([name], index) => [name, index]))

function addVec(array, value) {
  array.push(value[0], value[1], value[2])
}

function normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

function rotatePoint([x, y, z], [rx, ry, rz]) {
  let nx = x
  let ny = y * Math.cos(rx) - z * Math.sin(rx)
  let nz = y * Math.sin(rx) + z * Math.cos(rx)
  x = nx
  y = ny
  z = nz

  nx = x * Math.cos(ry) + z * Math.sin(ry)
  ny = y
  nz = -x * Math.sin(ry) + z * Math.cos(ry)
  x = nx
  y = ny
  z = nz

  nx = x * Math.cos(rz) - y * Math.sin(rz)
  ny = x * Math.sin(rz) + y * Math.cos(rz)
  nz = z
  return [nx, ny, nz]
}

function translate([x, y, z], [cx, cy, cz]) {
  return [x + cx, y + cy, z + cz]
}

function box(name, center, size, material) {
  const [sx, sy, sz] = size.map((v) => v / 2)
  const faces = [
    { n: [0, 0, 1], v: [[-sx, -sy, sz], [sx, -sy, sz], [sx, sy, sz], [-sx, sy, sz]] },
    { n: [0, 0, -1], v: [[sx, -sy, -sz], [-sx, -sy, -sz], [-sx, sy, -sz], [sx, sy, -sz]] },
    { n: [1, 0, 0], v: [[sx, -sy, sz], [sx, -sy, -sz], [sx, sy, -sz], [sx, sy, sz]] },
    { n: [-1, 0, 0], v: [[-sx, -sy, -sz], [-sx, -sy, sz], [-sx, sy, sz], [-sx, sy, -sz]] },
    { n: [0, 1, 0], v: [[-sx, sy, sz], [sx, sy, sz], [sx, sy, -sz], [-sx, sy, -sz]] },
    { n: [0, -1, 0], v: [[-sx, -sy, -sz], [sx, -sy, -sz], [sx, -sy, sz], [-sx, -sy, sz]] },
  ]

  const positions = []
  const normals = []
  const indices = []
  faces.forEach((face) => {
    const start = positions.length / 3
    face.v.forEach((vertex) => {
      addVec(positions, translate(vertex, center))
      addVec(normals, face.n)
    })
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
  })

  return { name, positions, normals, indices, material }
}

function cylinderY(name, center, radius, height, material, segments = 24) {
  const positions = []
  const normals = []
  const indices = []
  const half = height / 2

  for (let i = 0; i < segments; i += 1) {
    const a0 = (i / segments) * Math.PI * 2
    const a1 = ((i + 1) / segments) * Math.PI * 2
    const p0 = [Math.cos(a0) * radius, -half, Math.sin(a0) * radius]
    const p1 = [Math.cos(a1) * radius, -half, Math.sin(a1) * radius]
    const p2 = [Math.cos(a1) * radius, half, Math.sin(a1) * radius]
    const p3 = [Math.cos(a0) * radius, half, Math.sin(a0) * radius]
    const start = positions.length / 3
    ;[p0, p1, p2, p3].forEach((p) => addVec(positions, translate(p, center)))
    ;[p0, p1, p2, p3].forEach((p) => addVec(normals, normalize([p[0], 0, p[2]])))
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3)

    const top = positions.length / 3
    ;[[0, half, 0], p3, p2].forEach((p) => addVec(positions, translate(p, center)))
    ;[0, 1, 2].forEach(() => addVec(normals, [0, 1, 0]))
    indices.push(top, top + 1, top + 2)

    const bottom = positions.length / 3
    ;[[0, -half, 0], p1, p0].forEach((p) => addVec(positions, translate(p, center)))
    ;[0, 1, 2].forEach(() => addVec(normals, [0, -1, 0]))
    indices.push(bottom, bottom + 1, bottom + 2)
  }

  return { name, positions, normals, indices, material }
}

function ellipsoid(name, center, radii, material, rotation = [0, 0, 0], segments = 18, rings = 10) {
  const positions = []
  const normals = []
  const indices = []

  for (let y = 0; y <= rings; y += 1) {
    const v = y / rings
    const theta = v * Math.PI
    for (let x = 0; x <= segments; x += 1) {
      const u = x / segments
      const phi = u * Math.PI * 2
      const raw = [
        Math.sin(theta) * Math.cos(phi),
        Math.cos(theta),
        Math.sin(theta) * Math.sin(phi),
      ]
      const scaled = [raw[0] * radii[0], raw[1] * radii[1], raw[2] * radii[2]]
      addVec(positions, translate(rotatePoint(scaled, rotation), center))
      addVec(normals, normalize(rotatePoint(raw, rotation)))
    }
  }

  for (let y = 0; y < rings; y += 1) {
    for (let x = 0; x < segments; x += 1) {
      const a = y * (segments + 1) + x
      const b = a + segments + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }

  return { name, positions, normals, indices, material }
}

function makeGlb(fileName, primitives) {
  const buffers = []
  const bufferViews = []
  const accessors = []
  const meshes = []
  const nodes = []
  let byteOffset = 0

  function pushBuffer(typedArray, target) {
    const buffer = Buffer.from(typedArray.buffer)
    const padding = (4 - (byteOffset % 4)) % 4
    if (padding) {
      buffers.push(Buffer.alloc(padding))
      byteOffset += padding
    }
    const viewIndex = bufferViews.length
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: buffer.byteLength,
      target,
    })
    buffers.push(buffer)
    byteOffset += buffer.byteLength
    return viewIndex
  }

  primitives.forEach((primitive) => {
    const positions = new Float32Array(primitive.positions)
    const normals = new Float32Array(primitive.normals)
    const indices = new Uint16Array(primitive.indices)
    const posView = pushBuffer(positions, 34962)
    const normalView = pushBuffer(normals, 34962)
    const indexView = pushBuffer(indices, 34963)
    const posAccessor = accessors.length
    const min = [Infinity, Infinity, Infinity]
    const max = [-Infinity, -Infinity, -Infinity]
    for (let i = 0; i < primitive.positions.length; i += 3) {
      min[0] = Math.min(min[0], primitive.positions[i])
      min[1] = Math.min(min[1], primitive.positions[i + 1])
      min[2] = Math.min(min[2], primitive.positions[i + 2])
      max[0] = Math.max(max[0], primitive.positions[i])
      max[1] = Math.max(max[1], primitive.positions[i + 1])
      max[2] = Math.max(max[2], primitive.positions[i + 2])
    }
    accessors.push({ bufferView: posView, componentType: 5126, count: positions.length / 3, type: 'VEC3', min, max })
    const normalAccessor = accessors.length
    accessors.push({ bufferView: normalView, componentType: 5126, count: normals.length / 3, type: 'VEC3' })
    const indexAccessor = accessors.length
    accessors.push({ bufferView: indexView, componentType: 5123, count: indices.length, type: 'SCALAR' })

    const meshIndex = meshes.length
    meshes.push({
      name: primitive.name,
      primitives: [
        {
          attributes: { POSITION: posAccessor, NORMAL: normalAccessor },
          indices: indexAccessor,
          material: matIndex[primitive.material],
        },
      ],
    })
    nodes.push({ name: primitive.name, mesh: meshIndex })
  })

  const bin = Buffer.concat(buffers)
  const gltf = {
    asset: { version: '2.0', generator: 'Codex lightweight GLB generator' },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, index) => index) }],
    nodes,
    meshes,
    materials: materials.map(([name, color, roughness, metallic]) => ({
      name,
      pbrMetallicRoughness: {
        baseColorFactor: color,
        roughnessFactor: roughness,
        metallicFactor: metallic,
      },
      alphaMode: color[3] < 1 ? 'BLEND' : 'OPAQUE',
    })),
    buffers: [{ byteLength: bin.byteLength }],
    bufferViews,
    accessors,
  }

  const json = Buffer.from(JSON.stringify(gltf))
  const jsonPadding = (4 - (json.byteLength % 4)) % 4
  const binPadding = (4 - (bin.byteLength % 4)) % 4
  const jsonChunk = Buffer.concat([json, Buffer.alloc(jsonPadding, 0x20)])
  const binChunk = Buffer.concat([bin, Buffer.alloc(binPadding)])
  const totalLength = 12 + 8 + jsonChunk.byteLength + 8 + binChunk.byteLength
  const header = Buffer.alloc(12)
  header.writeUInt32LE(0x46546c67, 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(totalLength, 8)
  const jsonHeader = Buffer.alloc(8)
  jsonHeader.writeUInt32LE(jsonChunk.byteLength, 0)
  jsonHeader.writeUInt32LE(0x4e4f534a, 4)
  const binHeader = Buffer.alloc(8)
  binHeader.writeUInt32LE(binChunk.byteLength, 0)
  binHeader.writeUInt32LE(0x004e4942, 4)

  fs.writeFileSync(path.join(outDir, fileName), Buffer.concat([header, jsonHeader, jsonChunk, binHeader, binChunk]))
}

makeGlb('hand_hygiene_room.glb', [
  box('clean_floor', [0, -0.03, 0], [3.6, 0.06, 3.1], 'floor'),
  box('back_wall', [0, 1.35, -1.55], [3.6, 2.7, 0.06], 'ceramicWhite'),
  box('left_wall', [-1.8, 1.35, 0], [0.06, 2.7, 3.1], 'softBlue'),
  box('right_wall', [1.8, 1.35, 0], [0.06, 2.7, 3.1], 'softBlue'),
  box('medical_blue_band', [0, 1.2, -1.5], [3.46, 0.26, 0.07], 'medicalBlue'),
  box('coved_baseboard', [0, 0.13, -1.49], [3.42, 0.12, 0.08], 'floor'),
])

makeGlb('hospital_sink.glb', [
  box('wall_mount_panel', [0, 0.38, -0.18], [1.32, 0.72, 0.16], 'ceramicWhite'),
  box('sink_counter', [0, 0.72, 0], [1.52, 0.14, 0.62], 'ceramicWhite'),
  box('basin', [0, 0.8, 0.02], [0.82, 0.11, 0.42], 'softBlue'),
  box('basin_shadow', [0, 0.87, 0.04], [0.58, 0.03, 0.28], 'floor'),
  cylinderY('faucet_stem', [0, 1.04, -0.12], 0.04, 0.32, 'metal', 24),
  box('faucet_neck', [0, 1.2, 0.05], [0.11, 0.08, 0.34], 'metal'),
  box('infrared_sensor', [0, 1.03, 0.1], [0.16, 0.06, 0.03], 'darkSensor'),
  cylinderY('drain', [0, 0.91, 0.04], 0.055, 0.015, 'metal', 24),
])

makeGlb('soap_dispenser.glb', [
  box('soap_dispenser_body', [0, 0.2, 0], [0.28, 0.42, 0.16], 'ceramicWhite'),
  box('soap_window', [0, 0.18, 0.083], [0.16, 0.26, 0.012], 'softBlue'),
  box('soap_pump_head', [0, 0.46, 0.02], [0.22, 0.06, 0.11], 'medicalBlue'),
  box('soap_nozzle', [0.11, 0.45, 0.11], [0.16, 0.035, 0.04], 'medicalBlue'),
])

makeGlb('sanitizer_bottle.glb', [
  cylinderY('sanitizer_bottle_body', [0, 0.22, 0], 0.12, 0.42, 'softBlue', 28),
  cylinderY('sanitizer_cap', [0, 0.46, 0], 0.085, 0.08, 'teal', 24),
  box('sanitizer_pump', [0.08, 0.54, 0], [0.22, 0.05, 0.06], 'ceramicWhite'),
  cylinderY('pump_tube', [0, 0.51, 0], 0.025, 0.13, 'ceramicWhite', 18),
  box('front_label', [0, 0.22, 0.121], [0.15, 0.18, 0.012], 'medicalBlue'),
])

makeGlb('paper_towel_box.glb', [
  box('paper_towel_box', [0, 0.16, 0], [0.58, 0.32, 0.18], 'ceramicWhite'),
  box('paper_exit_slot', [0, 0.16, 0.095], [0.42, 0.04, 0.012], 'darkSensor'),
  box('visible_folded_paper', [0.03, 0.1, 0.13], [0.38, 0.08, 0.035], 'paper'),
])

const handPrimitives = []
for (const side of [-1, 1]) {
  handPrimitives.push(ellipsoid(side < 0 ? 'left_palm' : 'right_palm', [side * 0.2, 0, 0], [0.18, 0.06, 0.24], 'skin', [0.16, side * -0.28, side * -0.12]))
  handPrimitives.push(ellipsoid(side < 0 ? 'left_wrist' : 'right_wrist', [side * 0.2, -0.08, -0.25], [0.08, 0.08, 0.16], 'skin', [0.2, 0, 0]))
  ;[-0.11, -0.04, 0.04, 0.11].forEach((offset, index) => {
    handPrimitives.push(
      ellipsoid(
        `${side < 0 ? 'left' : 'right'}_finger_${index + 1}`,
        [side * 0.2 + side * offset, 0.12, 0.2],
        [0.035, 0.12 - Math.abs(offset) * 0.12, 0.035],
        'skin',
        [0.2, 0, side * 0.08],
        14,
        8,
      ),
    )
  })
  handPrimitives.push(ellipsoid(side < 0 ? 'left_thumb' : 'right_thumb', [side * 0.38, 0.06, -0.02], [0.04, 0.13, 0.04], 'skin', [0.45, 0, side * 0.8], 14, 8))
  handPrimitives.push(ellipsoid(side < 0 ? 'left_motion_marker' : 'right_motion_marker', [side * 0.13, 0.08, 0.06], [0.025, 0.025, 0.025], 'green', [0, 0, 0], 12, 6))
}
makeGlb('hand_washing_hands.glb', handPrimitives)
