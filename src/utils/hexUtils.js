export function cubeToAxial(cube) {
  return { q: cube.x, r: cube.z };
}

export function axialToCube(hex) {
  return { x: hex.q, y: -hex.q - hex.r, z: hex.r };
}

export function hexToWorldPosition(hex, radius = 1) {
  // Flat-top hexagon layout for face-to-face adjacency
  const x = radius * (Math.sqrt(3) * hex.q + Math.sqrt(3)/2 * hex.r);
  const z = radius * (3/2 * hex.r);
  return { x, z };
}

export function worldToHex(worldPos, radius = 1) {
  // Flat-top hexagon layout inverse conversion
  const q = (Math.sqrt(3)/3 * worldPos.x - 1/3 * worldPos.z) / radius;
  const r = (2/3 * worldPos.z) / radius;
  return hexRound({ q, r });
}

export function hexRound(hex) {
  const cube = axialToCube(hex);
  let rx = Math.round(cube.x);
  let ry = Math.round(cube.y);
  let rz = Math.round(cube.z);

  const x_diff = Math.abs(rx - cube.x);
  const y_diff = Math.abs(ry - cube.y);
  const z_diff = Math.abs(rz - cube.z);

  if (x_diff > y_diff && x_diff > z_diff) {
    rx = -ry - rz;
  } else if (y_diff > z_diff) {
    ry = -rx - rz;
  } else {
    rz = -rx - ry;
  }

  return cubeToAxial({ x: rx, y: ry, z: rz });
}

export function getHexNeighbors(hex) {
  const directions = [
    { q: 1, r: 0 },
    { q: 1, r: -1 },
    { q: 0, r: -1 },
    { q: -1, r: 0 },
    { q: -1, r: 1 },
    { q: 0, r: 1 }
  ];

  return directions.map(dir => ({
    q: hex.q + dir.q,
    r: hex.r + dir.r
  }));
}

export function hexEquals(hex1, hex2) {
  return hex1.q === hex2.q && hex1.r === hex2.r;
}

export function hexKey(hex) {
  return `${hex.q},${hex.r}`;
}