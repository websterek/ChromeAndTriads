// Named destinations sit on short spurs so the intercity lanes stay clear.
// Entry pairs share a cave ID. Save data uses names, independent of list order.
export const destinations = [
  ['Lantern Hollow', -243, -447, 'village', '#64f9b9', 'A forest village grown around a living power grid.'],
  ['Rootwell', -77, -469, 'cave', '#66ffd0', 'Descend between the glowing roots.', 0],
  ['Mirror Fen', 155, -445, 'cave', '#89dfff', 'A flooded sinkhole on the edge of the pines.', 0],
  ['Halo Ward', 353, -424, 'city', '#ff85e2', 'Ride either lift to the orbital gardens.'],
  ['Keelbreaker', 471, -229, 'cave', '#ffc059', 'A fallen freighter opened the old mine.', 1],
  ['Kiln Bazaar', 461, -58, 'village', '#ffad62', 'Salvagers trade in the shade of turbine blades.'],
  ['Rust Maw', 503, 187, 'cave', '#ff8c56', 'Follow the amber veins through the salt mine.', 1],
  ['Tide Vault', 171, 442, 'cave', '#84ffc4', 'The tide left a luminous trail in the rock.', 2],
  ['Delta Crown', -35, 482, 'city', '#78eaff', 'Two river towers share a high footbridge.'],
  ['Orchid Sink', -231, 439, 'cave', '#df98ff', 'Reach the vault under a field of giant flowers.', 2],
  ['Kite Anchorage', -457, -272, 'village', '#d2a4ff', 'Sailmakers live on the shattered western shelf.'],
].map(([name, x, z, kind, color, site, cave]) => ({ name, x, z, kind, color, site, cave }))

export const terraces = [
  { x: 316, z: -458, h: 22 },
  { x: 366, z: -458, h: 22 },
  { x: -63, z: 434, h: 15.2 },
  { x: -9, z: 434, h: 15.2 },
]

// Width in metres followed by the control points of each continuous spline.
export const arteries = [
  [
    14,
    [
      [-266, -291],
      [-296, -358],
      [-261, -407],
      [-197, -433],
      [-102, -449],
      [5, -422],
      [99, -411],
      [188, -418],
      [248, -465],
      [341, -400],
      [398, -357],
      [435, -269],
      [435, -172],
      [423, -97],
      [431, -14],
      [411, 66],
      [456, 167],
      [467, 237],
      [404, 330],
      [298, 389],
      [219, 413],
      [107, 428],
      [40, 491],
      [-49, 500],
      [-149, 464],
      [-215, 481],
      [-273, 417],
      [-285, 311],
    ],
  ],
  [
    9,
    [
      [-317, -194],
      [-380, -182],
      [-471, -225],
      [-489, -300],
      [-427, -381],
      [-332, -379],
      [-296, -358],
    ],
  ],
  [
    8,
    [
      [-471, -225],
      [-441, -246],
      [-444, -275],
    ],
  ],
  [
    10,
    [
      [0, -312],
      [-32, -369],
      [5, -422],
    ],
  ],
  [
    8,
    [
      [-261, -407],
      [-283, -455],
      [-246, -460],
      [-217, -481],
      [-193, -460],
      [-197, -433],
    ],
  ],
  [
    7,
    [
      [-102, -449],
      [-104, -477],
      [-80, -482],
    ],
  ],
  [
    7,
    [
      [99, -411],
      [121, -451],
      [142, -442],
    ],
  ],
  [
    11,
    [
      [282, -314],
      [336, -344],
      [341, -400],
      [340, -424],
      [341, -477],
      [295, -507],
      [248, -465],
    ],
  ],
  [
    8,
    [
      [341, -477],
      [393, -478],
      [407, -441],
      [394, -415],
      [341, -400],
    ],
  ],
  [
    8,
    [
      [341, -400],
      [303, -413],
      [283, -439],
      [295, -507],
    ],
  ],
  [
    11,
    [
      [319, -90],
      [358, -120],
      [423, -97],
    ],
  ],
  [
    8,
    [
      [435, -269],
      [465, -265],
      [468, -242],
    ],
  ],
  [
    8,
    [
      [431, -14],
      [464, -45],
      [490, -23],
      [497, 15],
      [459, 23],
      [431, -14],
    ],
  ],
  [
    7,
    [
      [456, 167],
      [475, 162],
      [490, 184],
    ],
  ],
  [
    12,
    [
      [355, 197],
      [392, 219],
      [421, 258],
      [467, 237],
    ],
  ],
  [
    9,
    [
      [208, 343],
      [225, 380],
      [219, 413],
      [197, 450],
      [174, 455],
    ],
  ],
  [
    10,
    [
      [0, 312],
      [-21, 356],
      [-37, 402],
      [-30, 470],
      [40, 491],
    ],
  ],
  [
    8,
    [
      [-37, 402],
      [5, 390],
      [26, 437],
      [10, 470],
      [-30, 470],
      [-95, 460],
      [-97, 423],
      [-37, 402],
    ],
  ],
  [
    7,
    [
      [-201, 295],
      [-169, 361],
      [-187, 405],
      [-218, 442],
      [-215, 481],
    ],
  ],
]
export function outerLand(x, z, ripple) {
  if (Math.max(Math.abs(x), Math.abs(z)) < 275) return false
  const ridge = (a, b, w, h) => ((x - a) / w) ** 2 + ((z - b) / h) ** 2
  const land = Math.min(
    ridge(-408, -275, 123, 136),
    ridge(-170, -420, 179, 103),
    ridge(42, -435, 188, 82),
    ridge(317, -415, 139, 112),
    ridge(432, -215, 91, 161),
    ridge(453, 5, 85, 164),
    ridge(457, 220, 72, 111),
    ridge(315, 364, 124, 80),
    ridge(164, 429, 122, 75),
    ridge(-19, 439, 132, 98),
    ridge(-192, 439, 119, 71),
  )
  return land < 1 + ripple * 0.022 + 0.08 * Math.sin(z * 0.09 - x * 0.03)
}
