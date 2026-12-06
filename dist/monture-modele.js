(() => {
  const finishes = [
    { light: "#ffba74", base: "#9e4b28", dark: "#622c1b", label: "Acétate ambre", tint: "#edc59d" },
    { light: "#acd5bb", base: "#47765c", dark: "#274f40", label: "Acétate sauge", tint: "#b7d2c3" },
    { light: "#a6bafa", base: "#4264c2", dark: "#223c87", label: "Acétate cobalt", tint: "#b4c5ec" }
  ];
  const rings = 80;
  const tau = Math.PI * 2;

  function rim(side, index, mode, size, z) {
    const t = index * tau / rings;
    const power = mode === 1 ? .72 : .85;
    const x = Math.cos(t);
    const y = Math.sin(t);
    return [
      side * 1.19 + Math.sign(x) * Math.pow(Math.abs(x), power) * .99 * size,
      Math.sign(y) * Math.pow(Math.abs(y), power) * (.66 + .07 * side * x) * size,
      z
    ];
  }

  window.dessinerMonture = function (canvas, { angle, elevation, zoom, boutique, coloris, brouillon }) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const density = Math.min(devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * density);
    const pixelsHigh = Math.round(height * density);
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
    if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.fillStyle = brouillon ? "#edf0f7" : "#eeeee9";
    ctx.fillRect(0, 0, width, height);
    const scale = Math.min(width / 5.85, height / 3.8) * (brouillon ? 1 : zoom);
    const finish = finishes[coloris && boutique === 0 ? 2 : boutique];
    const c = brouillon ? 1 : Math.cos(angle);
    const s = brouillon ? 0 : Math.sin(angle);
    const tilt = brouillon ? 0 : Math.sin(elevation);
    const vertical = brouillon ? 1 : Math.cos(elevation);
    const project = ([x, y, z]) => {
      const depth = z * c - x * s;
      return [
        width * .5 + (x * c + z * s) * scale,
        height * .45 - (y * vertical - depth * tilt) * scale,
        depth * vertical + y * tilt
      ];
    };
    const pieces = [];
    function part(points, color, stroke = false, thickness = 1, offset = 0) {
      const vertices = points.map(project);
      const depth = vertices.reduce((sum, p) => sum + p[2], 0) / vertices.length + offset;
      pieces.push({ vertices, color, stroke, thickness, depth });
    }
    function tube(path, radius, sides) {
      const points = path.map(([x, y, z], i) => {
        const before = path[Math.max(0, i - 1)];
        const after = path[Math.min(path.length - 1, i + 1)];
        const horizontal = Math.atan2(after[2] - before[2], after[0] - before[0]);
        const height = Math.atan2(after[1] - before[1], Math.hypot(after[0] - before[0], after[2] - before[2]));
        return Array.from({ length: sides }, (_, j) => {
          const theta = j * tau / sides;
          const across = Math.cos(theta) * radius;
          const up = Math.sin(theta) * radius;
          return [
            x - Math.sin(horizontal) * across - Math.cos(horizontal) * Math.sin(height) * up,
            y + Math.cos(height) * up,
            z + Math.cos(horizontal) * across - Math.sin(horizontal) * Math.sin(height) * up
          ];
        });
      });
      part(points[0], finish.dark);
      part(points.at(-1), finish.base);
      for (let i = 1; i < points.length; i++) {
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides;
          const lighting = Math.sin((j + .5) * tau / sides);
          const color = lighting > .5 ? finish.light : lighting < -.3 ? finish.dark : finish.base;
          part([points[i - 1][j], points[i - 1][next], points[i][next], points[i][j]], color);
        }
      }
    }
    if (brouillon) {
      const grid = Math.max(19, scale * .25);
      ctx.strokeStyle = "#dbe3f1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = (width / 2) % grid; x < width; x += grid) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = (height * .47) % grid; y < height; y += grid) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
    } else {
      const outline = [[-2.85,-1.86],[2.85,-1.86],[2.85,1.49],[-2.85,1.49]];
      function surface(vertices, color) {
        ctx.beginPath();
        vertices.map(project).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }
      surface(outline.map(([x,z]) => [x,-.85,z]), "#796754");
      for (let i=0; i<outline.length; i++) {
        const [x,z] = outline[i], [u,v] = outline[(i+1)%outline.length];
        surface([[x,-.85,z],[u,-.85,v],[u,-.72,v],[x,-.72,z]], "#8b7967");
      }
      surface(outline.map(([x,z]) => [x,-.72,z]), "#b3a08b");
      surface(outline.map(([x,z]) => [x*.965,-.72,z*.965]), "#c4c4b8");
      ctx.save();
      ctx.translate(width * .5, height * .74);
      ctx.scale(1, .20);
      const radius = scale * 2.45;
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      shadow.addColorStop(0, "#21366135");
      shadow.addColorStop(1, "#21366100");
      ctx.fillStyle = shadow;
      ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
      ctx.restore();
    }
    for (const side of [-1, 1]) {
      if (!brouillon) {
        const temple = [[side*2.12,.36,.91], [side*2.30,.33,.79], [side*2.44,.31,-.85], [side*2.40,.17,-1.23], [side*2.34,-.03,-1.39]];
        tube(temple, .068, 8);
      }
      const curve = (i, factor, z) => rim(side,i,boutique,factor,z);
      if (!brouillon) part(Array.from({length:rings},(_,i)=>curve(i,.91,.89)), finish.tint+"88", false, 1, -.02);
      for (let i=0;i<rings;i++) {
        const j=(i+1)%rings;
        const edge = (factor,z) => [curve(i,factor,z),curve(j,factor,z)];
        if (brouillon) {
          part(edge(1,1),"#344b77",true,1.7);
          part(edge(.88,1),"#7e94b4",true,1);
          continue;
        }
        part([...edge(1,1),...edge(.86,1).reverse()], finish.base, false, 1, .002);
        part([...edge(1,.83),...edge(.86,.83).reverse()],finish.dark);
        part([...edge(1,1),...edge(1,.83).reverse()],i<rings*.5?finish.light:finish.dark);
        part([...edge(.86,1),...edge(.86,.83).reverse()],i<rings*.5?finish.dark:finish.light);
        if(i>4&&i<33)part(edge(.983,1.003),finish.light,true,Math.max(1,scale*.019),.009);
      }
      if (!brouillon) part([[side*2.08,.32,1.004],[side*2.18,.32,1.005]],"#f9d99a",true,scale*.041,.03);
    }
    const bridge=[[-.26,.20,1],[-.15,.29,1],[0,.32,1],[.15,.29,1],[.26,.20,1]];
    if (brouillon) part(bridge, "#344b77", true, 2, .01);
    else tube(bridge, .058, 8);
    ctx.lineJoin="round";
    ctx.lineCap="round";
    for (const piece of pieces.sort((a,b)=>a.depth-b.depth)) {
      ctx.beginPath();
      piece.vertices.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      if (piece.stroke) {
        ctx.lineWidth=piece.thickness;
        ctx.strokeStyle=piece.color;
        ctx.stroke();
      } else {
        ctx.closePath();
        ctx.fillStyle=piece.color;
        ctx.fill();
      }
    }
    ctx.font="600 12px DM, sans-serif";
    ctx.textAlign="center";
    ctx.fillStyle="#52627b";
    ctx.fillText(brouillon?"DESSIN DE FACE":finish.label,width*.5,height*.83);
  };
})();
