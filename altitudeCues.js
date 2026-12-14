import {Vector3} from 'three'
import {level} from './layout.js'
import {tr} from './locale.js'

export function altitudeCues(layer) {
  const point = new Vector3()
  const markers = Array.from({length: 6}, () => {
    const marker = document.createElement('div')
    marker.className = 'altitude-marker'
    const line = document.createElement('i')
    const label = document.createElement('span')
    marker.append(line)
    marker.append(label)
    layer.append(marker)
    return {marker, line, label}
  })
  function project(x, y, z, camera) {
    point.set(x, y, z).project(camera)
    return {x:(point.x + 1) * innerWidth / 2, y:(1 - point.y) * innerHeight / 2}
  }
  return (camera, player, entities, airborneOffset, hidden) => {
    layer.hidden = hidden
    if (hidden) return
    const playerHeight = level(player) + airborneOffset
    const nearby = []
    for (const entity of entities) {
      if (!entity.g?.visible) continue
      const falling = entity.dropping || entity.rampDrop?.velocity < -.5 ||
        (entity.toss && !entity.toss.grounded && entity.toss.vy < -.5)
      const descending = !falling && entity.canFly && entity.climb < -.8
      if (entity === player && !falling && !descending) continue
      const height = level(entity)
      const difference = height - playerHeight
      if (!falling && !descending && (!entity.type || Math.abs(difference) < 1.3)) continue
      const distance = Math.hypot(entity.x - player.x, entity.z - player.z)
      if (distance > 42) continue
      const top = project(entity.x, entity.g.position.y + (entity.type ? 2.4 : 1), entity.z, camera)
      if (top.x < 45 || top.x > innerWidth - 45 || top.y < 35 || top.y > innerHeight - 40) continue
      nearby.push({entity, falling, descending, difference, distance, top})
    }
    nearby.sort((a,b) => Number(b.falling) - Number(a.falling) || a.distance - b.distance)
    for (const [index, {marker,line,label}] of markers.entries()) {
      const cue = nearby[index]
      marker.hidden = !cue
      if (!cue) continue
      const {entity, top, difference, falling, descending} = cue
      const lower = difference < -1.3
      marker.className = 'altitude-marker' + (lower ? ' below' : '') + (falling ? ' falling' : '')
      marker.style.left = Math.round(top.x) + 'px'
      marker.style.top = Math.round(top.y) + 'px'
      const base = project(entity.x, entity.g.position.y, entity.z, camera)
      const reference = project(entity.x, playerHeight, entity.z, camera)
      line.style.height = Math.round(Math.min(96,Math.max(8,Math.abs(reference.y-base.y)))) + 'px'
      const meters = (difference >= 0 ? '+' : '−') + Math.round(Math.abs(difference)) + ' m'
      const direction = lower ? '▼ ' + tr('BELOW') : '▲ ' + tr('ABOVE')
      label.textContent = falling ? '↓ ' + tr('FALLING') : descending
        ? '↓ ' + tr('DESCENDING') + (entity === player ? '' : ' · ' + meters)
        : direction + ' ' + meters
    }
  }
}
