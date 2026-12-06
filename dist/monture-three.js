(() => {
  "use strict";

  const palettes = [
    { name: "Acétate écaille ambrée", base: 0xb76532, veining: 0x32170e, metal: 0xb89c6d, pattern: 1 },
    { name: "Acétate vert sauge", base: 0x658571, veining: 0x39594c, metal: 0xc3b795, pattern: .26 },
    { name: "Acétate bleu cobalt", base: 0x264478, veining: 0x142853, metal: 0xc0c8ce, pattern: .32 }
  ];

  const profiles = [
    { width: .99, height: .77, power: .88, lift: .07, opening: .90, depth: .145 },
    { width: 1.01, height: .65, power: .60, lift: .025, opening: .91, depth: .12 },
    { width: 1.04, height: .68, power: .69, lift: .17, opening: .89, depth: .135 }
  ];

  const circle = Math.PI * 2;
  const samples = 112;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const signedPower = (value, exponent) => Math.sign(value) * Math.pow(Math.abs(value), exponent);

  function lensPoint(profile, side, t, scale) {
    const x = Math.cos(t);
    const y = Math.sin(t);
    const width = profile.width * (1 + y * .065);
    return [
      side * 1.13 + signedPower(x, profile.power) * width * scale,
      signedPower(y, profile.power) * profile.height * scale + side * x * profile.lift * scale
    ];
  }

  function frontCurve(x) {
    return .94 - .066 * x * x;
  }

  function indexedGeometry(positions, indices, colorForPoint) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    if (colorForPoint) {
      const colors = [];
      for (let i = 0; i < positions.length; i += 3) {
        const color = colorForPoint(positions[i], positions[i + 1], positions[i + 2]);
        colors.push(color.r, color.g, color.b);
      }
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    }
    return geometry;
  }

  function connectRings(indices, first, second, count, reverse) {
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      const a = first + i, b = first + next, c = second + next, d = second + i;
      if (reverse) indices.push(a, c, b, a, d, c);
      else indices.push(a, b, c, a, c, d);
    }
  }

  function acetateColors(palette) {
    const warm = new THREE.Color(palette.base);
    const dark = new THREE.Color(palette.veining);
    return (x, y, z) => {
      const wave = Math.sin(x * 7.3 + Math.sin(y * 8.6 - z * 5) * 1.9)
        + .61 * Math.sin(x * 12.6 - y * 9.5 + z * 12.5)
        + .40 * Math.sin(x * 24 + y * 18 + z * 14);
      const mix = clamp((wave + .35) * .72, 0, 1) * palette.pattern;
      return warm.clone().lerp(dark, mix);
    };
  }

  function rimGeometry(profile, side, colorForPoint) {
    const inner = profile.opening;
    const thickness = profile.depth;
    const bands = [
      [1, -.020], [1.01, thickness * .13], [1.0, thickness * .48],
      [.980, thickness * .79], [.950, thickness * .88],
      [inner + .026, thickness * .83], [inner + .007, thickness * .63],
      [inner - .003, thickness * .26], [inner - .004, -thickness * .35],
      [inner + .014, -thickness * .62], [inner + .035, -thickness * .71],
      [.975, -thickness * .66], [.997, -thickness * .40]
    ];
    const positions = [], indices = [];
    for (const [radius, depth] of bands) {
      for (let i = 0; i < samples; i++) {
        const [x, y] = lensPoint(profile, side, i * circle / samples, radius);
        positions.push(x, y, frontCurve(x) + depth);
      }
    }
    for (let i = 0; i < bands.length; i++) {
      connectRings(indices, i * samples, ((i + 1) % bands.length) * samples, samples, false);
    }
    return indexedGeometry(positions, indices, colorForPoint);
  }

  function lensGeometry(profile, side) {
    const steps = 12;
    const positions = [];
    const indices = [];
    for (const front of [true, false]) {
      const start = positions.length / 3;
      const center = side * 1.13;
      positions.push(center, 0, frontCurve(center) + (front ? .104 : .028));
      for (let radial = 1; radial <= steps; radial++) {
        const ratio = radial / steps;
        for (let i = 0; i < samples; i++) {
          const [x, y] = lensPoint(profile, side, i * circle / samples, (profile.opening + .004) * ratio);
          const dome = (1 - ratio * ratio) * .052;
          positions.push(x, y, frontCurve(x) + dome + (front ? .052 : -.024));
        }
      }
      for (let i = 0; i < samples; i++) {
        const a = start + 1 + i, b = start + 1 + (i + 1) % samples;
        if (front) indices.push(start, a, b);
        else indices.push(start, b, a);
      }
      for (let radial = 1; radial < steps; radial++) {
        connectRings(indices, start + radial * samples + 1, start + (radial - 1) * samples + 1, samples, !front);
      }
    }
    const edge = (steps - 1) * samples + 1;
    connectRings(indices, edge, edge + steps * samples + 1, samples, true);
    return indexedGeometry(positions, indices);
  }

  function acetatePart(knots, material, colorForPoint) {
    const path = new THREE.CatmullRomCurve3(knots.map(knot => new THREE.Vector3(...knot.slice(0, 3))));
    const positions = [], indices = [];
    const slices = 42, sides = 20;
    const up = new THREE.Vector3(0, 1, 0);
    for (let slice = 0; slice <= slices; slice++) {
      const t = slice / slices;
      const position = path.getPoint(t);
      const tangent = path.getTangent(t).normalize();
      const across = new THREE.Vector3().crossVectors(up, tangent).normalize();
      const vertical = new THREE.Vector3().crossVectors(tangent, across).normalize();
      const rawIndex = t * (knots.length - 1);
      const index = Math.min(Math.floor(rawIndex), knots.length - 2);
      const progress = rawIndex - index;
      const radii = [3, 4].map(axis => knots[index][axis] * (1 - progress) + knots[index + 1][axis] * progress);
      for (let side = 0; side < sides; side++) {
        const theta = side * circle / sides;
        const point = position.clone()
          .addScaledVector(across, signedPower(Math.cos(theta), .75) * radii[0])
          .addScaledVector(vertical, signedPower(Math.sin(theta), .75) * radii[1]);
        positions.push(point.x, point.y, point.z);
      }
      if (slice > 0) connectRings(indices, (slice - 1) * sides, slice * sides, sides, false);
    }
    for (let side = 1; side < sides - 1; side++) {
      const end = slices * sides;
      indices.push(0, side + 1, side, end, end + side, end + side + 1);
    }
    const mesh = new THREE.Mesh(indexedGeometry(positions, indices, colorForPoint), material);
    mesh.castShadow = true;
    return mesh;
  }

  function makeMonture(profile, palette) {
    const group = new THREE.Group();
    const colorForPoint = acetateColors(palette);
    const acetate = new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: .27, metalness: 0,
      clearcoat: .84, clearcoatRoughness: .17, envMapIntensity: .82
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xfcfeff, transmission: .98, thickness: .072, roughness: .045, ior: 1.50,
      clearcoat: .38, clearcoatRoughness: .10, envMapIntensity: .54
    });
    const metal = new THREE.MeshStandardMaterial({ color: palette.metal, metalness: .86, roughness: .29 });
    const screwSlot = new THREE.MeshStandardMaterial({ color: 0x3f454b, metalness: .7, roughness: .42 });
    const cap = new THREE.SphereGeometry(.027, 18, 12);
    const barrel = new THREE.CylinderGeometry(.062, .062, .052, 20);
    const slot = new THREE.BoxGeometry(.046, .003, .010);

    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(rimGeometry(profile, side, colorForPoint), acetate);
      rim.castShadow = true;
      group.add(rim, new THREE.Mesh(lensGeometry(profile, side), glass));

      const hingeX = (1.13 + profile.width) * side;
      const hingeY = .255 + profile.lift * .8;
      const hingeZ = frontCurve(hingeX) - .10;

      group.add(acetatePart([
        [hingeX - side * .17, hingeY, hingeZ + .09, .069, .11],
        [hingeX + side * .025, hingeY, hingeZ + .03, .080, .115],
        [hingeX + side * .10, hingeY, hingeZ - .11, .069, .102]
      ], acetate, colorForPoint));

      const armPath = [
        [hingeX + side * .105, hingeY, hingeZ - .14, .061, .104],
        [hingeX + side * .139, hingeY - .025, -.23, .065, .082],
        [hingeX + side * .154, hingeY - .039, -1.32, .055, .061],
        [hingeX + side * .112, hingeY - .152, -2.02, .059, .082],
        [hingeX + side * .027, hingeY - .454, -2.48, .064, .071],
        [hingeX - side * .123, hingeY - .533, -2.74, .049, .045],
        [hingeX - side * .159, hingeY - .537, -2.77, .014, .014]
      ];
      group.add(acetatePart(armPath, acetate, colorForPoint));

      for (const delta of [-.055, 0, .055]) {
        const pin = new THREE.Mesh(barrel, metal);
        pin.position.set(hingeX + side * .045, hingeY + delta, hingeZ - .103);
        pin.castShadow = true;
        group.add(pin);
      }
      const groove = new THREE.Mesh(slot, screwSlot);
      groove.position.set(hingeX + side * .045, hingeY + .083, hingeZ - .103);
      groove.rotation.y = side * .45;
      group.add(groove);

      for (const [x, y] of [[hingeX - side * .165, hingeY + .025], [hingeX - side * .16, hingeY - .045]]) {
        const rivet = new THREE.Mesh(cap, metal);
        rivet.scale.z = .46;
        rivet.position.set(x, y, frontCurve(x) + profile.depth * .84);
        group.add(rivet);
      }

      group.add(acetatePart([
        [.29 * side, -.12, frontCurve(.29) - .073, .045, .045],
        [.26 * side, -.24, frontCurve(.26) - .097, .082, .048],
        [.33 * side, -.36, frontCurve(.33) - .100, .041, .026]
      ], acetate, colorForPoint));
    }

    group.add(acetatePart([
      [-.28, .15, .95, .045, .075], [-.15, .26, .99, .057, .082],
      [0, .293, 1.01, .061, .075], [.15, .26, .99, .057, .082], [.28, .15, .95, .045, .075]
    ], acetate, colorForPoint));
    return group;
  }

  function studioLighting(renderer) {
    const room = new THREE.Scene();
    room.background = new THREE.Color(0x666d78);
    const panels = [
      { size: [8, 3.2], location: [-4, 5, 3], brightness: 3.2 },
      { size: [2.4, 6], location: [5, 1.5, 1], brightness: 2.2 },
      { size: [6, 2], location: [1, 4, -5], brightness: 1.8 }
    ];
    for (const panel of panels) {
      const light = new THREE.Mesh(
        new THREE.PlaneGeometry(...panel.size),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfffaf3).multiplyScalar(panel.brightness) })
      );
      light.position.set(...panel.location);
      light.lookAt(0, 0, 0);
      room.add(light);
    }
    const generator = new THREE.PMREMGenerator(renderer);
    const reflection = generator.fromScene(room, .04);
    generator.dispose();
    for (const light of room.children) {
      light.geometry.dispose();
      light.material.dispose();
    }
    return reflection.texture;
  }

  function softContactShadow() {
    const atlas = document.createElement("canvas");
    atlas.width = atlas.height = 128;
    const context = atlas.getContext("2d");
    const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 63);
    gradient.addColorStop(0, "rgba(54,47,37,.22)");
    gradient.addColorStop(.52, "rgba(54,47,37,.095)");
    gradient.addColorStop(1, "rgba(54,47,37,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.7, 4.65),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(atlas), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(.03, -.846, -.76);
    return shadow;
  }

  function displayTray() {
    function perimeter(width, depth, radius, level) {
      const corners = [[1,1],[-1,1],[-1,-1],[1,-1]];
      const ring = [];
      for (let i=0; i<corners.length; i++) {
        const [cx, cy] = corners[i];
        for (let j=0; j<=8; j++) {
          const t = (i + j / 8) * Math.PI / 2;
          ring.push([cx * (width / 2 - radius) + radius * Math.cos(t),
                     cy * (depth / 2 - radius) + radius * Math.sin(t), level]);
        }
      }
      return ring;
    }

    const tray = new THREE.Group();
    const rings = [
      perimeter(6,5.15,.32,-.1), perimeter(6.05,5.2,.34,-.07),
      perimeter(6.05,5.2,.34,.06), perimeter(6.01,5.16,.33,.08),
      perimeter(5.83,4.98,.25,.08), perimeter(5.8,4.95,.24,.055),
      perimeter(5.8,4.95,.24,-.02)
    ];
    const count = rings[0].length, sides = [];
    for (let i=1; i<rings.length; i++) connectRings(sides,(i-1)*count,i*count,count,false);
    const rim = new THREE.Mesh(indexedGeometry(rings.flat(2),sides),
      new THREE.MeshStandardMaterial({ color: 0x7e6752, roughness: .5 }));
    const feltPoints = [[0,0,0], ...perimeter(5.84,5,.25,0)], faces = [];
    for (let i=0; i<count; i++) faces.push(0, i+1, 1+(i+1)%count);
    const felt = new THREE.Mesh(indexedGeometry(feltPoints.flat(),faces),
      new THREE.MeshStandardMaterial({ color: 0xabaca4, roughness: 1 }));
    rim.castShadow = true;
    rim.receiveShadow = felt.receiveShadow = true;
    tray.add(felt, rim);
    tray.rotation.x = -Math.PI / 2;
    tray.position.set(0, -.85, -.84);
    return tray;
  }

  window.creerMontureThree = function (canvas) {
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) return null;
    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.transmissionResolutionScale = .66;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0ef);
    scene.environment = studioLighting(renderer);
    scene.add(new THREE.HemisphereLight(0xfffaf3, 0xa2abc1, .9));
    const key = new THREE.DirectionalLight(0xffe6cc, 1.85);
    key.position.set(-2.8, 8, 3.2);
    key.castShadow = true;
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 22 });
    key.shadow.mapSize.set(512, 512);
    key.shadow.normalBias = .018;
    key.shadow.radius = 5;
    scene.add(key);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.ShadowMaterial({ color: 0x423e47, opacity: .155 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -.985;
    ground.receiveShadow = true;
    scene.add(ground, displayTray(), softContactShadow());

    const models = [
      makeMonture(profiles[0], palettes[0]),
      makeMonture(profiles[1], palettes[1]),
      makeMonture(profiles[2], palettes[2]),
      makeMonture(profiles[0], palettes[2])
    ];
    for (const model of models) {
      model.visible = false;
      scene.add(model);
    }
    const camera = new THREE.PerspectiveCamera(33, 1, .1, 60);
    let activeModel = null;
    let lastSize = "";
    let lost = false;

    canvas.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      lost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      lost = false;
      renderer.shadowMap.needsUpdate = true;
    });

    return ({ angle, elevation, zoom, boutique, coloris, width, height }) => {
      if (lost || !width || !height) return null;
      const index = boutique === 0 && coloris ? 3 : boutique;
      if (models[index] !== activeModel) {
        if (activeModel) activeModel.visible = false;
        activeModel = models[index];
        activeModel.visible = true;
        renderer.shadowMap.needsUpdate = true;
      }
      const density = Math.min(window.devicePixelRatio || 1, 1.6);
      const size = [width, height, density].join("/");
      if (lastSize !== size) {
        lastSize = size;
        renderer.setPixelRatio(density);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      const pitch = clamp(elevation, -1.56, 1.56);
      const topView = Math.pow(Math.abs(Math.sin(pitch)), 2);
      const targetDepth = -.15 - .68 * topView;
      const distance = (Math.max(7.65, 10.85 / camera.aspect) + 1.15 * topView) / zoom;
      const span = distance * Math.cos(pitch);
      camera.position.set(-Math.sin(angle) * span, Math.sin(pitch) * distance - .12, Math.cos(angle) * span + targetDepth);
      camera.lookAt(0, -.12, targetDepth);
      renderer.shadowMap.autoUpdate = false;
      renderer.render(scene, camera);
      return palettes[index === 3 ? 2 : index].name;
    };
  };
})();
