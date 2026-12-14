import { unit } from './render-grid.js'

export const bargeCount = 5

// Shared by the canal, estuaries and open sea. Sample in world space so the
// stepped edges stay fixed to the scenery when the camera rotates.
export const waterShader = `
uniform vec4 wake[${bargeCount}];
vec3 pixelWater(vec2 pos, float bank, bool canal, float footprint) {
  float tick = floor(clock * 8.);
  float pitch = ${unit};
  vec2 q = pos;
  float t = tick * .125;
  vec2 drift = vec2(floor(t * 6.), floor(t * 2.)) * pitch;
  vec2 flow = q - drift;
  // Flat colour islands with an occasional narrow, lighter shelf.
  float swell = noise(flow * vec2(.36, 1.15)) * .64
              + noise((q + drift) * vec2(.78, 2.2)) * .36;
  vec3 deep = vec3(.003,.012,.055);
  vec3 blue = vec3(.004,.033,.098);
  vec3 teal = vec3(.005,.084,.162);
  vec3 crest = vec3(.018,.28,.39);
  vec3 foam = vec3(.185,.72,.81);
  vec3 col = swell < .34 ? deep : swell < .52 ? blue :
             swell < .68 ? vec3(.004,.056,.136) : teal;

  // Stagger the rows and vary each crest's length, phase and broken tip.
  float row = floor(flow.y / .72);
  vec2 tile = vec2(flow.x + 3.2 * hash(vec2(row,7.)), flow.y);
  vec2 id = floor(tile / vec2(3.2,.72));
  vec2 cell = floor(mod(tile,vec2(3.2,.72)) / pitch);
  float seed = hash(id);
  float phase = sin(t * 1.9 + seed * 31.);
  float x = cell.x - floor(15. + 48. * hash(id+3.));
  float width = floor(5. + 8. * seed + 3. * phase);
  float y = cell.y - floor(5. + 6. * hash(id+9.) + phase);
  y -= step(0.,x) + step(width*.62,x) - step(x,-width*.4);
  float high = seed > .62 ? 2. : 1.;
  if(abs(x) < width && y >= -2. && y <= high && seed > .21) {
    col = y < 0. ? deep : crest;
    if(y >= 1. && x > -width*.65 && x < width*.31 && phase > .24) col = foam;
    if(footprint > pitch*2.) col = y < 0. ? deep : teal;
  }
  if(footprint < pitch*2. && x > width+2. && x < width+6. && y == 0. && seed > .47) col = crest;

  // Follow the bank lights with short amber and cyan fragments.
  float broken = hash(vec2(floor(q.x * 2.), floor((q.y + drift.y)*7.)));
  if(canal) {
    float depth = 9.5 - abs(q.y - 100. - 3.2*sin(q.x*.044));
    float post = abs(mod(q.x+3.,6.)-3. + floor((broken-.5)*8.)*pitch);
    if(depth < 2.6 && post < .12 + depth*.15 && broken > .32+depth*.16)
      col = broken > .86 ? vec3(.94,.39,.042) : vec3(.38,.115,.076);
    for(int i=0;i<${bargeCount};i++){
      vec2 r = q-wake[i].xy;
      vec2 dir = wake[i].zw;
      float behind = -dot(r,dir);
      float side = abs(dot(r,vec2(-dir.y,dir.x)));
      float d = abs(side-1.42-max(0.,behind-3.)*.28);
      if(behind > -4. && behind < 10. && d < .26 && broken > .15+.065*behind)
        col = d < .11 ? foam : crest;
    }
  }
  if(bank > .15) {
    float surf = bank + (broken-.5)*.24 + (swell-.5)*.42;
    if(surf > .76) col = broken > .38 ? foam : crest;
    else if(surf > .47) col = broken > .62 ? crest : teal;
  }
  return col;
}
`
