import { clear } from './layout.js'

export const looks = [
  ['Vale', '#9a24ef', '#22edff', 'crest', 0],
  ['Pit crew', '#ff563b', '#ffdb50', 'cap', 180],
  ['Blue hour', '#355bff', '#72faff', 'phones', 260],
  ['Signal lime', '#94ed35', '#142c40', 'cap', 325],
  ['Milk tea', '#ffc19b', '#8e3966', 'beanie', 220],
  ['Glacier', '#deffff', '#438eff', 'hood', 340],
  ['Redline', '#b21b50', '#ff9364', 'hood', 410],
  ['Night shift', '#27214e', '#fc65fe', 'phones', 280],
  ['Forest', '#178276', '#affd67', 'beanie', 360],
  ['Sunburst', '#ffb21f', '#ff3181', 'crest', 480],
]
export const brands = [
  { kind: 'Armory', name: 'Arc Supply', gear: ['pulse', 'stasis', 'prism', 'pistol', 'baton', 'laser', 'coil'] },
  { kind: 'Armory', name: 'Static Works', gear: ['pulse', 'decoy', 'repulsor', 'blade', 'nova', 'carbine', 'rocket', 'flarecaster'] },
  { kind: 'Armory', name: 'Phase Vault', gear: ['prism', 'siphon', 'stasis', 'sniper', 'frost', 'blackout', 'katana'] },
  { kind: 'Mechanic', name: 'Redline Motors', branches: [0, 4], parts: ['tuned', 'stabilized', 'stride'] },
  { kind: 'Mechanic', name: 'Relay Lab', branches: [1, 3], parts: ['battery', 'echo'] },
  { kind: 'Mechanic', name: 'Iron Loop', branches: [2, 4], parts: ['reinforced', 'stabilized', 'battery'] },
  { kind: 'Clothing', name: 'Slipstream Supply', styles: [1, 2, 3] },
  { kind: 'Clothing', name: 'Soft Circuit', styles: [4, 5, 6] },
  { kind: 'Clothing', name: 'Afterglow', styles: [7, 8, 9] },
]
export const trades = {
  Armory: { color: '#ff6b52', icon: 'bolt', mark: 'W', id: 3 },
  Mechanic: { color: '#ffce47', icon: 'skills', mark: 'U', id: 1 },
  Clothing: { color: '#ff77dc', icon: 'shirt', mark: 'T', id: 7 },
}

// Use existing vacant side doors. Spread each trade over a 3x3 grid,
// keeping a clear approach and leaving the original addresses intact.
export function tenants(candidates, avoid, dist) {
  const pool = candidates.filter(
    (o) =>
      Math.max(Math.abs(o.x), Math.abs(o.z)) < 230 &&
      clear(o.x, o.z, 1.02) &&
      clear(o.x + o.dx * 1.6, o.z + o.dz * 1.6, 0.65) &&
      avoid.every((p) => dist(p, o) > 5),
  )
  const shops = []
  for (const [i, [col, row]] of [
    [0, 0],
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ].entries()) {
    for (let k = 0; k < 3; k++) {
      const brand = brands[k * 3 + ((i + k) % 3)]
      const target = { x: col * 152, z: row * 152 }
      // Favor an entrance visible from the fixed street camera while
      // keeping the trade near its intended district.
      const score=o=>dist(o,target)+(o.dx*.39+o.dz*.92<0?24:0)
      const door = pool
        .filter((o) => shops.every((s) => s.block !== o.block && dist(s, o) > 30))
        .sort((a, b) => score(a) - score(b))[0]
      if (!door) continue
      shops.push({ ...door, ...trades[brand.kind], name: brand.name, brand, front: door.dx > 0 })
    }
  }
  return shops
}

// Front view of the same colourway and headgear used by Vale's voxel rig.
export function fitting(index) {
  const [, cloth, edge, hat] = looks[index]
  const hats = {
    cap: '<path fill="currentColor" d="M5 2h10v2h2v2H3V4h2z"/><path fill="var(--edge)" d="M3 5h16v2H3z"/>',
    phones:
      '<path fill="var(--edge)" d="M4 3h12v2H4z"/><path fill="currentColor" d="M2 5h3v6H2zm13 0h3v6h-3z"/>',
    hood: '<path fill="currentColor" d="M5 1h10v2h2v9h-3V5H6v7H3V3h2z"/>',
    beanie:
      '<path fill="currentColor" d="M5 2h10v2h1v2H4V4h1z"/><path fill="var(--edge)" d="M4 5h12v2H4zM9 0h2v2H9z"/>',
    crest: '<path fill="var(--edge)" d="M6 4h2V2h1V0h2v2h1v2h2v1H6z"/>',
  }
  return (
    '<svg class="fitting" viewBox="0 0 20 24" shape-rendering="crispEdges" aria-hidden="true" style="color:' +
    cloth +
    ';--edge:' +
    edge +
    '">' +
    '<path fill="#485474" d="M5 4h10v8H5zM4 13h12v9H4z"/><path fill="#10152e" d="M5 6h10v4H5zM6 21h3v3H6zm5 0h3v3h-3z"/>' +
    '<path fill="currentColor" d="M4 12h12v2h2v6h-3v-4h-1v6H6v-6H5v4H2v-6h2z"/>' +
    '<path fill="var(--edge)" d="M6 7h3v2H6zm5 0h3v2h-3zM4 12h12v2H4zm5 2h2v8H9zM2 18h3v2H2zm13 0h3v2h-3z"/>' +
    hats[hat] +
    '</svg>'
  )
}
