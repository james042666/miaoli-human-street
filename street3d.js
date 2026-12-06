/**
 * 苗栗市恭敬路 × 東海街（恭敬路192號／聯大淑女坡出入口）
 * 互動式 3D 人本街道改善引擎 (Before / After + Day / Night + Sightline Overlay)
 * 基於 Three.js r128 離線運行（零 CORS，雙擊 HTML 即可全螢幕簡報）
 */
(function (global) {
  'use strict';

  function makeTextCanvas(width, height, drawFn) {
    var c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    var ctx = c.getContext('2d');
    drawFn(ctx, width, height);
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  function createSignTexture(bg, border, lines, textColor) {
    return makeTextCanvas(256, 128, function (ctx, w, h) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = border;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = textColor || '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (lines.length === 1) {
        ctx.font = 'bold 46px "Microsoft JhengHei", sans-serif';
        ctx.fillText(lines[0], w / 2, h / 2 + 2);
      } else {
        ctx.font = 'bold 34px "Microsoft JhengHei", sans-serif';
        ctx.fillText(lines[0], w / 2, h * 0.34);
        ctx.font = 'bold 28px "Microsoft JhengHei", sans-serif';
        ctx.fillText(lines[1], w / 2, h * 0.72);
      }
    });
  }

  function createOctagonStopTexture() {
    return makeTextCanvas(256, 256, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      var r = 114, cx = 128, cy = 128;
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = (Math.PI / 8) + i * (Math.PI / 4);
        var x = cx + r * Math.cos(a);
        var y = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = '#d91e2a';
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 118px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('停', cx, cy + 8);
    });
  }

  function createPedWarningTexture() {
    return makeTextCanvas(256, 256, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.moveTo(128, 16);
      ctx.lineTo(240, 224);
      ctx.lineTo(16, 224);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.lineWidth = 18;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(128, 92, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#111827';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(128, 110); ctx.lineTo(124, 158);
      ctx.moveTo(124, 158); ctx.lineTo(104, 198);
      ctx.moveTo(124, 158); ctx.lineTo(148, 196);
      ctx.moveTo(127, 126); ctx.lineTo(102, 152);
      ctx.moveTo(127, 126); ctx.lineTo(152, 146);
      ctx.stroke();
    });
  }

  function createSpeed30Texture() {
    return makeTextCanvas(256, 256, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.arc(128, 128, 110, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 24;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 108px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('30', 128, 134);
    });
  }

  function createRoadTextTexture(text, color) {
    return makeTextCanvas(256, 256, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color || '#f8fafc';
      ctx.font = 'bold 170px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 136);
    });
  }

  function createPedIconTexture() {
    return makeTextCanvas(128, 256, function (ctx) {
      ctx.clearRect(0, 0, 128, 256);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      // Adult figure
      ctx.beginPath(); ctx.arc(54, 62, 14, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(54, 78); ctx.lineTo(54, 134);
      ctx.moveTo(54, 134); ctx.lineTo(36, 182);
      ctx.moveTo(54, 134); ctx.lineTo(72, 182);
      ctx.moveTo(54, 96); ctx.lineTo(32, 126);
      ctx.moveTo(54, 96); ctx.lineTo(80, 122);
      ctx.stroke();
      // Child figure
      ctx.beginPath(); ctx.arc(92, 102, 10, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(92, 114); ctx.lineTo(92, 150);
      ctx.moveTo(92, 150); ctx.lineTo(82, 182);
      ctx.moveTo(92, 150); ctx.lineTo(104, 182);
      ctx.moveTo(92, 124); ctx.lineTo(78, 124);
      ctx.stroke();
      ctx.font = 'bold 26px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('人行道', 64, 224);
    });
  }

  function createYellowBoxTexture() {
    return makeTextCanvas(512, 512, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.lineWidth = 10;
      var step = 96;
      ctx.beginPath();
      for (var i = -h; i <= w + h; i += step) {
        ctx.moveTo(i, 10);
        ctx.lineTo(i + h, h - 10);
        ctx.moveTo(i, h - 10);
        ctx.lineTo(i + h, 10);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(10, 10, w - 20, h - 20);
      ctx.clip();
      ctx.beginPath();
      for (var j = -h; j <= w + h; j += step) {
        ctx.moveTo(j, 0); ctx.lineTo(j + h, h);
        ctx.moveTo(j, h); ctx.lineTo(j + h, 0);
      }
      ctx.stroke();
      ctx.restore();
    });
  }

  function createHazardStripesTexture() {
    return makeTextCanvas(128, 256, function (ctx, w, h) {
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#18181b';
      for (var y = -128; y < h + 128; y += 44) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + 36);
        ctx.lineTo(w, y + 58);
        ctx.lineTo(0, y + 22);
        ctx.closePath();
        ctx.fill();
      }
    });
  }

  function createLabelSprite(text, bgColor, borderColor) {
    var tmp = document.createElement('canvas').getContext('2d');
    tmp.font = 'bold 26px "Microsoft JhengHei", sans-serif';
    var textW = Math.ceil(tmp.measureText(text).width);
    var cw = Math.max(240, textW + 48);
    var ch = 64;
    var tex = makeTextCanvas(cw, ch, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      var r = 14;
      ctx.beginPath();
      ctx.moveTo(r, 4); ctx.lineTo(w - r, 4);
      ctx.quadraticCurveTo(w - 4, 4, w - 4, r);
      ctx.lineTo(w - 4, h - r);
      ctx.quadraticCurveTo(w - 4, h - 4, w - r, h - 4);
      ctx.lineTo(r, h - 4);
      ctx.quadraticCurveTo(4, h - 4, 4, h - r);
      ctx.lineTo(4, r);
      ctx.quadraticCurveTo(4, 4, r, 4);
      ctx.closePath();
      ctx.fillStyle = bgColor || 'rgba(15, 23, 42, 0.90)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = borderColor || '#f87171';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, h / 2 + 1);
    });
    var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    var sp = new THREE.Sprite(mat);
    sp.scale.set(cw / 78, ch / 78, 1);
    sp.renderOrder = 20;
    return sp;
  }

  function buildVehicle(type, bodyColor) {
    var g = new THREE.Group();
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.15, metalness: 0.5 });
    var wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16);
    wheelGeo.rotateZ(Math.PI / 2);

    if (type === 'van') {
      // 恭敬路192號實拍：銀白色「卓越服務」廂型車
      var vanMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35, metalness: 0.3 });
      var stripeMat = new THREE.MeshStandardMaterial({ color: 0x4b7b6a, roughness: 0.5 });
      var body = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.55, 4.15), vanMat);
      body.position.y = 1.05; body.castShadow = true; body.receiveShadow = true; g.add(body);
      var stripe = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 2.2), stripeMat);
      stripe.position.set(0, 0.9, 0.2); g.add(stripe);
      var windshield = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.58, 0.1), glassMat);
      windshield.position.set(0, 1.42, 2.06); windshield.rotation.x = -0.18; g.add(windshield);
      var sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.5, 2.9), glassMat);
      sideWin.position.set(0, 1.45, -0.1); g.add(sideWin);
      [[-0.82, 0.32, 1.25], [0.82, 0.32, 1.25], [-0.82, 0.32, -1.25], [0.82, 0.32, -1.25]].forEach(function (p) {
        var w = new THREE.Mesh(wheelGeo, darkMat); w.position.set(p[0], p[1], p[2]); g.add(w);
      });
    } else if (type === 'scooter') {
      var sMat = new THREE.MeshStandardMaterial({ color: bodyColor || 0x1d4ed8, roughness: 0.35, metalness: 0.2 });
      var base = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 1.65), sMat);
      base.position.y = 0.55; base.castShadow = true; g.add(base);
      var front = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.85, 0.35), sMat);
      front.position.set(0, 0.85, 0.62); front.rotation.x = -0.18; g.add(front);
      var seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.78), darkMat);
      seat.position.set(0, 0.8, -0.25); g.add(seat);
      var sWheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 14);
      sWheelGeo.rotateZ(Math.PI / 2);
      var fw = new THREE.Mesh(sWheelGeo, darkMat); fw.position.set(0, 0.22, 0.6); g.add(fw);
      var rw = new THREE.Mesh(sWheelGeo, darkMat); rw.position.set(0, 0.22, -0.58); g.add(rw);
    } else {
      // Sedan / Hatchback
      var cMat = new THREE.MeshStandardMaterial({ color: bodyColor || 0xf1f5f9, roughness: 0.3, metalness: 0.35 });
      var lower = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.68, 4.1), cMat);
      lower.position.y = 0.64; lower.castShadow = true; lower.receiveShadow = true; g.add(lower);
      var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 2.2), cMat);
      cabin.position.set(0, 1.22, -0.15); cabin.castShadow = true; g.add(cabin);
      var win = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.44, 1.95), glassMat);
      win.position.set(0, 1.22, -0.15); g.add(win);
      [[-0.84, 0.32, 1.25], [0.84, 0.32, 1.25], [-0.84, 0.32, -1.25], [0.84, 0.32, -1.25]].forEach(function (p) {
        var w = new THREE.Mesh(wheelGeo, darkMat); w.position.set(p[0], p[1], p[2]); g.add(w);
      });
      // Headlights & Taillights
      var hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      var tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      [-0.6, 0.6].forEach(function (x) {
        var hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), hlMat);
        hl.position.set(x, 0.7, 2.06); g.add(hl);
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), tlMat);
        tl.position.set(x, 0.72, -2.06); g.add(tl);
      });
    }
    return g;
  }

  function buildPedestrian(shirtColor, hasBackpack) {
    var g = new THREE.Group();
    var skin = new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.7 });
    var shirt = new THREE.MeshStandardMaterial({ color: shirtColor || 0x3b82f6, roughness: 0.7 });
    var pants = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), skin);
    head.position.y = 1.56; head.castShadow = true; g.add(head);
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.58, 12), shirt);
    torso.position.y = 1.12; torso.castShadow = true; g.add(torso);
    var legL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.78, 10), pants);
    legL.position.set(-0.08, 0.42, 0); g.add(legL);
    var legR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.78, 10), pants);
    legR.position.set(0.08, 0.42, 0); g.add(legR);
    if (hasBackpack) {
      var bag = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.16), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      bag.position.set(0, 1.14, -0.18); g.add(bag);
    }
    return g;
  }

  function buildTree(scale) {
    var s = scale || 1;
    var g = new THREE.Group();
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 2.2 * s, 10),
      new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.9 })
    );
    trunk.position.y = 1.1 * s; trunk.castShadow = true; g.add(trunk);
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.85 });
    var leafMat2 = new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.85 });
    var c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * s, 1), leafMat);
    c1.position.set(0, 2.7 * s, 0); c1.castShadow = true; g.add(c1);
    var c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * s, 1), leafMat2);
    c2.position.set(0.55 * s, 2.35 * s, 0.35 * s); g.add(c2);
    return g;
  }

  function buildConvexMirror(angleY) {
    var g = new THREE.Group();
    var pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 3.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.4 })
    );
    pole.position.y = 1.55; pole.castShadow = true; g.add(pole);

    var head = new THREE.Group();
    head.position.set(0, 2.85, 0);
    head.rotation.order = 'YXZ';
    head.rotation.y = angleY || 0;
    head.rotation.x = 0.1; // 微微向下傾角對準駕駛與行人視線高度
    var hood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
    );
    hood.rotation.x = Math.PI / 2; head.add(hood);
    var mirror = new THREE.Mesh(
      new THREE.SphereGeometry(0.41, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.42),
      new THREE.MeshStandardMaterial({ color: 0xf0f9ff, emissive: 0x38bdf8, emissiveIntensity: 0.15, metalness: 0.9, roughness: 0.08 })
    );
    mirror.rotation.x = Math.PI / 2;
    mirror.position.z = 0.03;
    head.add(mirror);
    g.add(head);
    return g;
  }

  function buildFlashingSignal(colorHex, phaseOffset, rotY) {
    var g = new THREE.Group();
    var poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 });
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.8, 12), poleMat);
    pole.position.y = 2.4; pole.castShadow = true; g.add(pole);
    var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.3, 10), poleMat);
    arm.rotation.z = Math.PI / 2; arm.position.set(1.1, 4.5, 0); g.add(arm);
    // Solar panel on top
    var solar = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.05, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.5, roughness: 0.25 })
    );
    solar.position.set(0, 4.92, 0); solar.rotation.x = 0.25; g.add(solar);
    // Housing
    var box = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.52, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 })
    );
    box.position.set(2.05, 4.45, 0); g.add(box);
    var lampMat = new THREE.MeshBasicMaterial({ color: colorHex });
    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), lampMat);
    lamp.position.set(2.05, 4.45, 0.15); g.add(lamp);
    var lampBack = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), lampMat);
    lampBack.position.set(2.05, 4.45, -0.15); g.add(lampBack);

    var glow = new THREE.PointLight(colorHex, 0, 10);
    glow.position.set(2.05, 4.45, 0.25);
    g.add(glow);

    g.rotation.y = rotY || 0;
    return { group: g, lampMat: lampMat, glow: glow, baseColor: colorHex, phase: phaseOffset || 0 };
  }

  function buildStreetLight(rotY, isCrosswalkSpot) {
    var g = new THREE.Group();
    var poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.4 });
    var h = isCrosswalkSpot ? 5.6 : 5.2;
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, h, 10), poleMat);
    pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
    var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.8, 8), poleMat);
    arm.rotation.z = Math.PI / 2; arm.position.set(0.85, h - 0.25, 0); g.add(arm);
    var headMat = new THREE.MeshBasicMaterial({ color: isCrosswalkSpot ? 0xe0f2fe : 0xfef3c7 });
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.26), headMat);
    head.position.set(1.65, h - 0.32, 0); g.add(head);

    var spot = new THREE.PointLight(isCrosswalkSpot ? 0xe0f2fe : 0xffedd5, 0, isCrosswalkSpot ? 18 : 13, 1.5);
    spot.position.set(1.65, h - 0.55, 0);
    g.add(spot);

    g.rotation.y = rotY || 0;
    return { group: g, light: spot, maxIntensity: isCrosswalkSpot ? 2.4 : 0.85 };
  }

  function buildBollard(x, z, color) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.08, 0.82, 10),
      new THREE.MeshStandardMaterial({ color: color || 0xf97316, roughness: 0.4 })
    );
    body.position.y = 0.41; body.castShadow = true; g.add(body);
    var band1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.069, 0.071, 0.12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    band1.position.y = 0.66; g.add(band1);
    var band2 = band1.clone(); band2.position.y = 0.48; g.add(band2);
    g.position.set(x, 0, z);
    return g;
  }

  function buildSignPost(tex, x, z, rotY, size) {
    var s = size || 0.72;
    var g = new THREE.Group();
    var pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.045, 2.7, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 })
    );
    pole.position.y = 1.35; g.add(pole);
    var plate = new THREE.Mesh(
      new THREE.PlaneGeometry(s, s),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    plate.position.set(0, 2.55, 0.06);
    g.add(plate);
    g.position.set(x, 0, z);
    g.rotation.y = rotY || 0;
    return g;
  }

  // Camera presets tailored to Miaoli Gongjing Rd x Donghai St (100% unobstructed!)
  var CAMERA_PRESETS = {
    overview: { pos: [5.5, 16.5, 20.5],  target: [-0.5, 0.6, -0.5] },
    top:      { pos: [0.0, 35.0, 0.01],  target: [0, 0, 0] },
    driver:   { pos: [13.5, 1.85, -1.6], target: [-5.5, 1.1, 0.8] },
    ped:      { pos: [-7.6, 2.0, 0.25],  target: [4.2, 1.0, 0.4] },
    corner:   { pos: [2.2, 3.2, 12.2],   target: [-3.2, 1.2, -2.0] }
  };

  function IntersectionViewer(container, options) {
    this.container = container;
    this.options = options || {};
    this.mode = this.options.initialMode || 'before';
    this.isNight = !!this.options.initialNight;
    this.showOverlay = this.options.initialOverlay !== false;
    this.active = false;
    this.animId = null;
    this.clock = new THREE.Clock();
    this.signals = [];
    this.beforeLights = [];
    this.afterLights = [];
    this.animEntities = {};
    this.targetCamPos = null;
    this.targetCamLook = null;

    this._initScene();
    this._buildContext();
    this._buildBeforeLayer();
    this._buildAfterLayer();
    this.setMode(this.mode);
    this.setNight(this.isNight);
    this.setOverlay(this.showOverlay);
    this.setCamera(this.options.initialCamera || 'overview', true);
    this._bindResize();
  }

  IntersectionViewer.prototype._initScene = function () {
    var w = Math.max(this.container.clientWidth || 800, 300);
    var h = Math.max(this.container.clientHeight || 500, 240);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcce4f7);
    this.scene.fog = new THREE.Fog(0xcce4f7, 45, 95);

    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.2, 160);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 48;

    this.hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x64748b, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    this.sunLight.position.set(18, 28, 16);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 75;
    this.sunLight.shadow.camera.left = -28;
    this.sunLight.shadow.camera.right = 28;
    this.sunLight.shadow.camera.top = 28;
    this.sunLight.shadow.camera.bottom = -28;
    this.scene.add(this.sunLight);
  };

  IntersectionViewer.prototype._buildContext = function () {
    var ctxGroup = new THREE.Group();
    this.scene.add(ctxGroup);

    // Base ground
    var ground = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    ctxGroup.add(ground);

    // Road Asphalt Surface (Gongjing Rd N-S: width 9.6m, Donghai St E: width 8.0m)
    var asphaltMat = new THREE.MeshStandardMaterial({ color: 0x3f444d, roughness: 0.88 });
    var nsRoad = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.08, 68), asphaltMat);
    nsRoad.position.set(0, -0.04, 0); nsRoad.receiveShadow = true; ctxGroup.add(nsRoad);

    var eRoad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.08, 8.0), asphaltMat);
    eRoad.position.set(17, -0.04, 0); eRoad.receiveShadow = true; ctxGroup.add(eRoad);

    // 西側：恭敬路 196 巷「淑女坡」通學斜坡（直接銜接路口西側，x = -4.8 向西爬升）
    var rampMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
    var ramp = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 3.1), rampMat);
    ramp.position.set(-12.8, 0.92, 0.25);
    ramp.rotation.z = -0.135; // 上坡往聯大二坪校區
    ramp.receiveShadow = true; ramp.castShadow = true;
    ctxGroup.add(ramp);

    // 淑女坡側邊鐵欄杆（實拍照4清楚可見）
    var railMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 });
    [-1.15, 1.65].forEach(function (zPos) {
      var railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 13.5, 8), railMat);
      railBar.rotation.z = Math.PI / 2 - 0.135;
      railBar.position.set(-12.5, 1.75, zPos);
      ctxGroup.add(railBar);
      for (var px = -6.5; px >= -18; px -= 2.3) {
        var yBase = (-px - 4.8) * Math.tan(0.135);
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), railMat);
        post.position.set(px, yBase + 0.45, zPos);
        ctxGroup.add(post);
      }
    });

    // Helper for adding simple realistic windows
    function addFacadeWindows(parent, w, h, d, face, rows, cols) {
      var winMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.2, metalness: 0.4 });
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var wx = -w / 2 + (c + 0.5) * (w / cols);
          var wy = 3.6 + r * 2.9;
          if (wy + 1.0 > h) continue;
          var win = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.08), winMat);
          if (face === 'frontZ') {
            win.position.set(wx, wy, d / 2 + 0.04);
          } else if (face === 'backZ') {
            win.position.set(wx, wy, -d / 2 - 0.04);
          } else if (face === 'leftX') {
            win.rotation.y = Math.PI / 2;
            win.position.set(-w / 2 - 0.04, wy, -d / 2 + (c + 0.5) * (d / cols));
          } else if (face === 'rightX') {
            win.rotation.y = Math.PI / 2;
            win.position.set(w / 2 + 0.04, wy, -d / 2 + (c + 0.5) * (d / cols));
          }
          parent.add(win);
        }
      }
    }

    // 1. 東北角 (NE): 粉米色磁磚建築（三扇銀色鐵捲門＋「套房出租」看板，見圖1,5,6）
    var neBldg = new THREE.Group();
    neBldg.position.set(11.8, 0, -11.4);
    var neMain = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 8.6, 13.6),
      new THREE.MeshStandardMaterial({ color: 0xd8bfb5, roughness: 0.85 })
    );
    neMain.position.y = 4.3; neMain.castShadow = true; neMain.receiveShadow = true; neBldg.add(neMain);
    // 三扇銀色鐵捲門面向東海街
    var shutterMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.45, roughness: 0.5 });
    [-4.2, -1.5, 1.2].forEach(function (sx) {
      var sh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.7, 0.12), shutterMat);
      sh.position.set(sx, 1.45, 6.82); neBldg.add(sh);
    });
    // 套房出租招牌
    var rentSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.3, 2.0),
      new THREE.MeshBasicMaterial({ map: createSignTexture('#f8fafc', '#94a3b8', ['套房出租', '0928-622'], '#b91c1c') })
    );
    rentSign.position.set(-6.8, 5.2, 6.4); neBldg.add(rentSign);
    addFacadeWindows(neBldg, 13.2, 8.6, 13.6, 'frontZ', 2, 4);
    addFacadeWindows(neBldg, 13.2, 8.6, 13.6, 'leftX', 2, 3);
    ctxGroup.add(neBldg);

    // 2. 東南角 (SE): 灰白圓弧陽台建築（一樓騎樓，見圖1,3）
    var seBldg = new THREE.Group();
    seBldg.position.set(11.8, 0, 11.8);
    var seMain = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 8.2, 14.0),
      new THREE.MeshStandardMaterial({ color: 0xa1a8b0, roughness: 0.85 })
    );
    seMain.position.y = 4.1; seMain.castShadow = true; seMain.receiveShadow = true; seBldg.add(seMain);
    // 建築深灰飾帶
    var seBand = new THREE.Mesh(
      new THREE.BoxGeometry(13.4, 0.45, 14.2),
      new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.7 })
    );
    seBand.position.y = 3.5; seBldg.add(seBand);
    var seBand2 = seBand.clone(); seBand2.position.y = 6.2; seBldg.add(seBand2);
    // 一樓騎樓暗部
    var seRecess = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 3.0, 6.5),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
    );
    seRecess.position.set(-3.4, 1.5, -3.8); seBldg.add(seRecess);
    addFacadeWindows(seBldg, 13.2, 8.2, 14.0, 'backZ', 2, 4);
    addFacadeWindows(seBldg, 13.2, 8.2, 14.0, 'leftX', 2, 3);
    ctxGroup.add(seBldg);

    // 3. 西北角 (NW): 恭敬路 192 號 & 190 號淺米白透天厝（紅底「售」看板＋屋簷，見圖2,4,5）
    var nwBldg = new THREE.Group();
    nwBldg.position.set(-11.4, 0, -9.2);
    var nwMain = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 8.8, 14.4),
      new THREE.MeshStandardMaterial({ color: 0xe2ddd5, roughness: 0.85 })
    );
    nwMain.position.y = 4.4; nwMain.castShadow = true; nwMain.receiveShadow = true; nwBldg.add(nwMain);
    // 屋簷
    var eave = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.22, 14.4),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    );
    eave.position.set(6.4, 3.25, 0); nwBldg.add(eave);
    // 192號「售」紅看板
    var saleSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.5, 1.4),
      new THREE.MeshBasicMaterial({ map: createSignTexture('#dc2626', '#ffffff', ['售', '192號'], '#ffffff') })
    );
    saleSign.position.set(6.18, 4.9, 5.2); nwBldg.add(saleSign);
    addFacadeWindows(nwBldg, 12.2, 8.8, 14.4, 'rightX', 2, 4);
    ctxGroup.add(nwBldg);

    // 4. 西南角 (SW): 米黃石材拱門大樓（見圖2,3,4）
    var swBldg = new THREE.Group();
    swBldg.position.set(-11.4, 0, 10.6);
    var swMain = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 9.4, 16.2),
      new THREE.MeshStandardMaterial({ color: 0xcab8a3, roughness: 0.85 })
    );
    swMain.position.y = 4.7; swMain.castShadow = true; swMain.receiveShadow = true; swBldg.add(swMain);
    // 一樓深色騎樓開口
    var swArcade = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 3.1, 12.5),
      new THREE.MeshStandardMaterial({ color: 0x3b352f })
    );
    swArcade.position.set(6.0, 1.55, 0.5); swBldg.add(swArcade);
    addFacadeWindows(swBldg, 12.2, 9.4, 16.2, 'rightX', 2, 4);
    ctxGroup.add(swBldg);

    // 北側延伸山坡綠樹（對應實拍照4,5恭敬路北側樹叢）
    [[-7.5, -19.5, 1.2], [-8.8, -24.0, 1.4], [-7.2, -28.0, 1.1], [7.5, -23.0, 1.0]].forEach(function (t) {
      var tr = buildTree(t[2]);
      tr.position.set(t[0], 0, t[1]);
      ctxGroup.add(tr);
    });
    // 東海街遠景透天排屋（背景量體）
    var farE1 = new THREE.Mesh(new THREE.BoxGeometry(12, 9, 10), new THREE.MeshStandardMaterial({ color: 0xd6cfc7 }));
    farE1.position.set(26, 4.5, -10.5); ctxGroup.add(farE1);
    var farE2 = new THREE.Mesh(new THREE.BoxGeometry(12, 9.5, 10), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
    farE2.position.set(26, 4.75, 10.5); ctxGroup.add(farE2);

    // 既有路名牌（西南角：恭敬路196巷 / 東海街）
    var signPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 3.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
    );
    signPole.position.set(-5.15, 1.8, 2.35);
    ctxGroup.add(signPole);
    var streetNamePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.42, 1.15),
      new THREE.MeshBasicMaterial({ map: createSignTexture('#047857', '#ffffff', ['恭敬路196巷', '淑女坡通學口'], '#ffffff') })
    );
    streetNamePlate.position.set(-5.15, 3.35, 2.35);
    ctxGroup.add(streetNamePlate);
  };

  IntersectionViewer.prototype._buildBeforeLayer = function () {
    var g = new THREE.Group();
    this.beforeGroup = g;
    this.scene.add(g);

    var y = 0.025;
    var yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    var whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    var redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    // 雙黃線 (恭敬路南北段 & 東海街)
    [-0.12, 0.12].forEach(function (ox) {
      var lN = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 27), yellowMat);
      lN.rotation.x = -Math.PI / 2; lN.position.set(ox, y, -18.5); g.add(lN);
      var lS = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 27), yellowMat);
      lS.rotation.x = -Math.PI / 2; lS.position.set(ox, y, 18.5); g.add(lS);
      var lE = new THREE.Mesh(new THREE.PlaneGeometry(25, 0.11), yellowMat);
      lE.rotation.x = -Math.PI / 2; lE.position.set(17.8, y, ox); g.add(lE);
    });

    // 大面積黃色網狀線（忠實還原6張實拍照：整個路口只有網狀線、完全沒有行穿線！）
    var boxMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 8.2),
      new THREE.MeshBasicMaterial({ map: createYellowBoxTexture(), transparent: true })
    );
    boxMesh.rotation.x = -Math.PI / 2;
    boxMesh.position.set(0, y + 0.005, 0);
    g.add(boxMesh);

    // 邊線（西側白邊線，東北/東南紅線）
    var wLineN = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 26), whiteMat);
    wLineN.rotation.x = -Math.PI / 2; wLineN.position.set(-4.5, y, -17.5); g.add(wLineN);
    var wLineS = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 26), whiteMat);
    wLineS.rotation.x = -Math.PI / 2; wLineS.position.set(-4.5, y, 17.5); g.add(wLineS);
    var rLineNE = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 18), redMat);
    rLineNE.rotation.x = -Math.PI / 2; rLineNE.position.set(4.6, y, -13); g.add(rLineNE);
    var rLineNE2 = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.14), redMat);
    rLineNE2.rotation.x = -Math.PI / 2; rLineNE2.position.set(13.6, y, -3.9); g.add(rLineNE2);
    var rLineSE = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 18), redMat);
    rLineSE.rotation.x = -Math.PI / 2; rLineSE.position.set(4.6, y, 13); g.add(rLineSE);
    var rLineSE2 = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.14), redMat);
    rLineSE2.rotation.x = -Math.PI / 2; rLineSE2.position.set(13.6, y, 3.9); g.add(rLineSE2);

    // 東海街白色讓路線（虛線＋倒三角，見實拍照1,6）
    for (var dz = -3.4; dz <= -0.4; dz += 0.72) {
      var dash = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), whiteMat);
      dash.rotation.x = -Math.PI / 2; dash.position.set(5.4, y, dz); g.add(dash);
      var dash2 = dash.clone(); dash2.position.set(6.0, y, dz); g.add(dash2);
    }
    var triShape = new THREE.Shape();
    triShape.moveTo(0, 0); triShape.lineTo(1.5, 0.65); triShape.lineTo(1.5, -0.65); triShape.closePath();
    var yieldTri = new THREE.Mesh(new THREE.ShapeGeometry(triShape), whiteMat);
    yieldTri.rotation.x = -Math.PI / 2; yieldTri.position.set(6.8, y + 0.005, -1.9); g.add(yieldTri);

    // 恭敬路路面「慢」字標線（見實拍照3,4）
    var slowTex = createRoadTextTexture('慢', '#f1f5f9');
    var slowN = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.4), new THREE.MeshBasicMaterial({ map: slowTex, transparent: true }));
    slowN.rotation.x = -Math.PI / 2; slowN.position.set(-2.3, y + 0.005, -8.5); g.add(slowN);
    var slowS = slowN.clone(); slowS.rotation.z = Math.PI; slowS.position.set(2.3, y + 0.005, 8.5); g.add(slowS);

    // 實拍障礙物 1：東南角雙根黑黃條紋水泥電線桿（圖1,6）
    var hazardTex = createHazardStripesTexture();
    var poleTopMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });
    var poleBotMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.6 });
    [0, 0.42].forEach(function (off) {
      var pBot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 2.2, 12), poleBotMat);
      pBot.position.set(5.05 + off, 1.1, 4.35); pBot.castShadow = true; g.add(pBot);
      var pTop = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 6.2, 12), poleTopMat);
      pTop.position.set(5.05 + off, 5.3, 4.35); pTop.castShadow = true; g.add(pTop);
    });

    // 實拍障礙物 2：西南角既有 2 面偏小反光鏡（被違停車遮蔽，圖2,4）
    var oldMirror = buildConvexMirror(Math.PI * 0.65);
    oldMirror.scale.set(0.75, 0.85, 0.75);
    oldMirror.position.set(-4.75, 0, 2.35);
    g.add(oldMirror);

    // 實拍障礙物 3：恭敬路 192 號前違停銀色「卓越服務」廂型車（緊貼網狀線與淑女坡口！圖2,4,5）
    var parkedVan = buildVehicle('van');
    parkedVan.position.set(-4.35, 0, -2.55);
    g.add(parkedVan);

    // 實拍障礙物 4：西南角違停白車（BUZ-2890，圖2,3）＋ 違停機車 ＋ 東北角紅線黑機車（圖1,6）
    var swWhiteCar = buildVehicle('sedan', 0xf8fafc);
    swWhiteCar.position.set(-4.3, 0, 6.2);
    g.add(swWhiteCar);

    var neBlackScooter = buildVehicle('scooter', 0x18181b);
    neBlackScooter.position.set(4.95, 0, -4.35);
    neBlackScooter.rotation.y = -Math.PI * 0.35;
    g.add(neBlackScooter);

    var nwScooter = buildVehicle('scooter', 0x2563eb);
    nwScooter.position.set(-4.0, 0, -5.2);
    nwScooter.rotation.y = Math.PI * 0.45;
    g.add(nwScooter);

    // 東海街南側路邊違停車列（圖1）與恭敬路北側違停 SUV（圖4,5）
    var ePark1 = buildVehicle('sedan', 0xe2e8f0);
    ePark1.rotation.y = Math.PI / 2; ePark1.position.set(11.5, 0, 3.1); g.add(ePark1);
    var ePark2 = buildVehicle('sedan', 0x94a3b8);
    ePark2.rotation.y = Math.PI / 2; ePark2.position.set(16.8, 0, 3.1); g.add(ePark2);
    var nPark1 = buildVehicle('sedan', 0xf1f5f9);
    nPark1.position.set(-4.1, 0, -14.5); g.add(nPark1);

    // 東南角盆栽與三角錐佔用路緣（圖1,3）
    var coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316 });
    [4.6, 5.4, 6.2].forEach(function (zC) {
      var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0x0f766e }));
      pot.position.set(5.1, 0.2, zC); g.add(pot);
      var bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshStandardMaterial({ color: 0x15803d }));
      bush.position.set(5.1, 0.55, zC); g.add(bush);
    });
    var cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 10), coneMat);
    cone.position.set(4.8, 0.32, 7.2); g.add(cone);

    // 動態示範：東海街轉出深色轎車（如圖1特斯拉）、切角機車（如圖5）、走出淑女坡閃躲車流的學生
    var movingCar = buildVehicle('sedan', 0x1e293b);
    g.add(movingCar);
    var movingScooter = buildVehicle('scooter', 0x1d4ed8);
    g.add(movingScooter);
    var beforeStudent = buildPedestrian(0xef4444, true);
    g.add(beforeStudent);

    this.animEntities.beforeCar = movingCar;
    this.animEntities.beforeScooter = movingScooter;
    this.animEntities.beforeStudent = beforeStudent;

    // 物理真實轉彎路徑（弧長參數化曲線，切線對齊車頭、零飄移）
    this.animEntities.beforeCarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(19.5, 0, -1.8),
      new THREE.Vector3(11.0, 0, -1.8),
      new THREE.Vector3(4.6, 0, -1.75),
      new THREE.Vector3(0.9, 0, -0.9),
      new THREE.Vector3(-1.3, 0, 1.4),
      new THREE.Vector3(-1.85, 0, 5.5),
      new THREE.Vector3(-1.9, 0, 13.0),
      new THREE.Vector3(-1.9, 0, 22.5)
    ]);
    this.animEntities.beforeScooterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(18.0, 0, -2.0),
      new THREE.Vector3(10.0, 0, -2.05),
      new THREE.Vector3(4.5, 0, -2.45),
      new THREE.Vector3(2.6, 0, -4.3),
      new THREE.Vector3(2.15, 0, -8.5),
      new THREE.Vector3(2.1, 0, -16.0),
      new THREE.Vector3(2.1, 0, -23.0)
    ]);

    // 既有路燈（忠實還原街景圖：淑女坡口「恭敬路196巷／東海街」路名牌桿頂原有 1 盞單側舊式路燈，外加北側遠端路燈）
    // 單燈照度有限且被 192 號違停廂型車遮蔽陰影，對側東北／東南角依然昏暗
    var existingSlopeLamp = buildStreetLight(0.38, false);
    existingSlopeLamp.group.position.set(-5.15, 0, 2.35);
    existingSlopeLamp.maxIntensity = 1.05;
    g.add(existingSlopeLamp.group);
    this.beforeLights.push(existingSlopeLamp);

    var dimLamp = buildStreetLight(0, false);
    dimLamp.group.position.set(-5.2, 0, -14.5);
    g.add(dimLamp.group);
    this.beforeLights.push(dimLamp);

    // ── Before 專屬：紅色視距死角扇形與 7 大問題標註 Overlay ──
    var ov = new THREE.Group();
    this.beforeOverlay = ov;
    g.add(ov);

    // 紅色視距遮蔽死角扇形（從東海街轉出／恭敬路南下視線被廂型車與轉角車阻斷）
    var blindShape = new THREE.Shape();
    blindShape.moveTo(0, 0);
    blindShape.lineTo(-10.5, 4.2);
    blindShape.lineTo(-10.5, -2.5);
    blindShape.closePath();
    var blindMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.34, side: THREE.DoubleSide });
    var blindZone = new THREE.Mesh(new THREE.ShapeGeometry(blindShape), blindMat);
    blindZone.rotation.x = -Math.PI / 2;
    blindZone.position.set(5.5, 0.14, -1.2);
    ov.add(blindZone);

    var blindZone2 = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 4.0),
      new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    blindZone2.rotation.x = -Math.PI / 2;
    blindZone2.position.set(-4.3, 0.14, 0.1);
    ov.add(blindZone2);

    // 紅色問題浮動標籤（完整不截斷、錯開位置）
    var beforeTags = [
      { text: '⚠ 違停廂型車擋視距', pos: [-3.8, 3.4, -3.5] },
      { text: '⚠ 淑女坡直衝車道', pos: [-9.2, 3.0, 0.4] },
      { text: '⚠ 零行穿線(僅網狀線)', pos: [0.0, 2.2, 0.2] },
      { text: '⚠ 全線零人行道', pos: [-3.8, 2.8, 8.8] },
      { text: '⚠ 雙電桿佔角・缺號誌', pos: [5.8, 3.6, 4.8] },
      { text: '⚠ 轉角紅線違停', pos: [6.2, 2.8, -4.5] }
    ];
    beforeTags.forEach(function (t) {
      var sp = createLabelSprite(t.text, 'rgba(127, 29, 29, 0.9)', '#f87171');
      sp.position.set(t.pos[0], t.pos[1], t.pos[2]);
      ov.add(sp);
    });
  };

  IntersectionViewer.prototype._buildAfterLayer = function () {
    var g = new THREE.Group();
    this.afterGroup = g;
    this.scene.add(g);

    var y = 0.025;
    var SW_H = 0.30; // 建築視覺化強調之實體人行道抬升高度（清楚呈現路緣石高差與陰影）
    var TB_H = 0.26; // 抬升式路口減速平台高度（與人行道近乎齊平無障礙銜接）
    var RAMP_LEN = 2.2; // 1:12 減速斜坡長度

    var yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    var whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    var greenSidewalkMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
    var curbTopMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
    var curbSideMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
    var gutterMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
    var tableMat = new THREE.MeshStandardMaterial({ color: 0xb4533c, roughness: 0.82 }); // 暖陶紅磚色減速平台
    var rampMat = new THREE.MeshStandardMaterial({ color: 0x9a3f2c, roughness: 0.85 }); // 斜坡稍深紅磚以凸顯坡度折角

    // 1. 雙黃線（瘦身後車道：恭敬路 2.9m×2、東海街 2.8m×2，符合設計標準第11條）
    [-0.1, 0.1].forEach(function (ox) {
      var lN = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 20), yellowMat);
      lN.rotation.x = -Math.PI / 2; lN.position.set(ox, y, -18.5); g.add(lN);
      var lS = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 20), yellowMat);
      lS.rotation.x = -Math.PI / 2; lS.position.set(ox, y, 18.5); g.add(lS);
      var lE = new THREE.Mesh(new THREE.PlaneGeometry(19, 0.1), yellowMat);
      lE.rotation.x = -Math.PI / 2; lE.position.set(17.5, y, ox); g.add(lE);
    });

    // 2. 實體抬升綠色人行道（含立體花崗岩緣石側壁、投射陰影、路緣排水溝暗縫，3D 高差一目了然！）
    function addSidewalkStrip(x, z, w, d) {
      // 路緣底部暗色水溝陰影帶（強烈凸顯人行道與柏油馬路的立體分界）
      var gutter = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.02, d + 0.36), gutterMat);
      gutter.position.set(x, 0.01, z);
      g.add(gutter);

      // 立體混凝土緣石基座（受光有明暗立體感，並投射陰影至路面）
      var curbMats = [curbSideMat, curbSideMat, curbTopMat, curbSideMat, curbSideMat, curbSideMat];
      var curbBase = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, SW_H, d + 0.18), curbMats);
      curbBase.position.set(x, SW_H / 2, z);
      curbBase.castShadow = true;
      curbBase.receiveShadow = true;
      g.add(curbBase);

      // 內嵌綠色高防滑人行鋪面（留出四周 9cm 灰白混凝土緣石邊框！）
      var topGreen = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.4, w - 0.06), 0.025, Math.max(0.4, d - 0.06)), greenSidewalkMat);
      topGreen.position.set(x, SW_H + 0.012, z);
      topGreen.receiveShadow = true;
      g.add(topGreen);
    }

    // 恭敬路西側南北段人行道（緊貼西側建築牆面 x=-5.3，寬 1.15m，不壓縮車道！南段於 z=15.2 截斷留合法停車彎）
    addSidewalkStrip(-4.60, -18.5, 1.15, 25);
    addSidewalkStrip(-4.60, 10.6, 1.15, 9.2);
    addSidewalkStrip(-4.60, 25.5, 1.15, 11.0);
    // 恭敬路東側南北段人行道（緊貼東側建築牆面 x=+5.2，寬 1.15m）
    addSidewalkStrip(4.55, -18.5, 1.15, 25);
    addSidewalkStrip(4.55, 18.5, 1.15, 25);
    // 東海街南北側人行道（緊貼建築牆面 z=-4.6/+4.8，寬 1.05m，保留近 7m 寬敞雙向車道！）
    addSidewalkStrip(18.5, -4.05, 24, 1.05);
    addSidewalkStrip(10.4, 4.15, 8.6, 1.05);
    addSidewalkStrip(25.5, 4.15, 9.0, 1.05);

    // 3. 四角「轉角外推 (Curb Extensions)」＋ 淑女坡無障礙緩衝停等廣場（與人行道同高 0.30m，收斂比例不吃車道）
    addSidewalkStrip(4.55, -4.15, 1.45, 1.35);
    addSidewalkStrip(4.55, 4.20, 1.45, 1.35);
    // 淑女坡口「無障礙通學緩衝廣場」（貼西牆 x=-5.3，寬 1.35m，平整銜接斜坡且保留寬敞車道）
    addSidewalkStrip(-4.60, 0.0, 1.35, 12.0);

    // 導盲警示黃磚帶（北、南、東三向退縮行穿線銜接處，《設計標準》第20條）
    var tactileMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
    [
      [-4.05, -4.5, 0.36, 2.5],
      [-4.05, 4.5, 0.36, 2.5],
      [4.00, -4.5, 0.36, 2.5],
      [4.00, 4.5, 0.36, 2.5],
      [4.4, -3.72, 2.2, 0.36],
      [4.4, 3.82, 2.2, 0.36]
    ].forEach(function (t) {
      var tb = new THREE.Mesh(new THREE.BoxGeometry(t[2], 0.03, t[3]), tactileMat);
      tb.position.set(t[0], SW_H + 0.025, t[1]); g.add(tb);
    });

    // 4. 路口「抬升式減速平台 (Raised Speed Table)」（配合寬敞車道拓寬至 8.8m）
    var tableBase = new THREE.Mesh(new THREE.BoxGeometry(8.8, TB_H, 11.2), [curbSideMat, curbSideMat, tableMat, curbSideMat, curbSideMat, curbSideMat]);
    tableBase.position.set(0.6, TB_H / 2, 0);
    tableBase.castShadow = true;
    tableBase.receiveShadow = true;
    g.add(tableBase);

    // 建立真實 3D 楔形斜坡（ExtrudeGeometry）＋ 台灣經典「白色三角形減速斜坡標線」
    function buildWedgeRamp(width, length, height) {
      var shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(length, 0);
      shape.lineTo(length, height);
      shape.closePath();
      var geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
      geo.translate(-length / 2, 0, -width / 2);
      var mesh = new THREE.Mesh(geo, rampMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      var rg = new THREE.Group();
      rg.add(mesh);

      // 斜面上的白色三角形減速標線（沿斜坡表面精準貼合，一眼看出有爬坡！）
      var slopeAngle = Math.atan2(height, length);
      var slopeHyp = Math.sqrt(length * length + height * height);
      var count = Math.max(4, Math.floor(width / 0.85));
      var triShape = new THREE.Shape();
      triShape.moveTo(-slopeHyp * 0.42, -0.22);
      triShape.lineTo(-slopeHyp * 0.42, 0.22);
      triShape.lineTo(slopeHyp * 0.42, 0);
      triShape.closePath();
      var triGeo = new THREE.ShapeGeometry(triShape);
      for (var i = 0; i < count; i++) {
        var zOff = -width / 2 + (i + 0.5) * (width / count);
        var tri = new THREE.Mesh(triGeo, whiteMat);
        tri.rotation.order = 'ZXY';
        tri.rotation.x = -Math.PI / 2;
        tri.rotation.z = slopeAngle;
        tri.position.set(0, height / 2 + 0.02, zOff);
        rg.add(tri);
      }
      return rg;
    }

    // 北向斜坡 (z = -7.8 爬升至 -5.6，全寬 7.5m 覆蓋寬敞雙向車道)
    var rampN = buildWedgeRamp(7.5, RAMP_LEN, TB_H);
    rampN.rotation.y = -Math.PI / 2;
    rampN.position.set(-0.02, 0, -5.6 - RAMP_LEN / 2);
    g.add(rampN);

    // 南向斜坡 (z = +7.8 爬升至 +5.6，全寬 7.5m)
    var rampS = buildWedgeRamp(7.5, RAMP_LEN, TB_H);
    rampS.rotation.y = Math.PI / 2;
    rampS.position.set(-0.02, 0, 5.6 + RAMP_LEN / 2);
    g.add(rampS);

    // 東向東海街斜坡 (x = +7.2 爬升至 +5.0，全寬 6.8m)
    var rampE = buildWedgeRamp(6.8, RAMP_LEN, TB_H);
    rampE.rotation.y = Math.PI;
    rampE.position.set(5.0 + RAMP_LEN / 2, 0, 0.05);
    g.add(rampE);

    // 5. 三向「退縮式白色枕木紋行穿線」（僅設於北、南、東外圍退縮區，配合寬敞車道拓寬）
    var cwY = TB_H + 0.012;
    function addCrosswalkX(zPos, xStart, xEnd, width) {
      for (var x = xStart; x <= xEnd; x += 0.85) {
        var bar = new THREE.Mesh(new THREE.PlaneGeometry(0.45, width), whiteMat);
        bar.rotation.x = -Math.PI / 2;
        bar.position.set(x, cwY, zPos);
        g.add(bar);
      }
    }
    function addCrosswalkZ(xPos, zStart, zEnd, width) {
      for (var z = zStart; z <= zEnd; z += 0.85) {
        var bar = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.45), whiteMat);
        bar.rotation.x = -Math.PI / 2;
        bar.position.set(xPos, cwY, z);
        g.add(bar);
      }
    }
    // 北向行穿線、南向行穿線（橫跨恭敬路左右兩側，退縮至 z = ±4.5）
    addCrosswalkX(-4.5, -3.3, 3.35, 2.4);
    addCrosswalkX(4.5, -3.3, 3.35, 2.4);
    // 東向行穿線（橫跨東海街，退縮至 x = +4.4）
    addCrosswalkZ(4.4, -2.9, 3.0, 2.2);

    // 停止線（退離斜坡外緣，對齊寬敞車道中心）＋ 路面「30」交通寧靜區標字
    var stopN = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.35), whiteMat);
    stopN.rotation.x = -Math.PI / 2; stopN.position.set(-1.85, y + 0.01, -9.0); g.add(stopN);
    var stopS = stopN.clone(); stopS.position.set(1.85, y + 0.01, 9.0); g.add(stopS);
    var stopE = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 3.1), whiteMat);
    stopE.rotation.x = -Math.PI / 2; stopE.position.set(8.3, y + 0.01, -1.7); g.add(stopE);

    var s30Tex = createRoadTextTexture('30', '#fef08a');
    var s30N = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: s30Tex, transparent: true }));
    s30N.rotation.x = -Math.PI / 2; s30N.position.set(-1.85, y + 0.01, -11.6); g.add(s30N);
    var s30S = s30N.clone(); s30S.rotation.z = Math.PI; s30S.position.set(1.85, y + 0.01, 11.6); g.add(s30S);

    // 綠色人行道上的白色行人專用圖示（居中對齊靠牆人行道）
    var pedIconTex = createPedIconTexture();
    var pedIconMat = new THREE.MeshBasicMaterial({ map: pedIconTex, transparent: true });
    [[-4.60, -11.5, 0], [4.55, -11.5, 0], [-4.60, 11.5, 0], [4.55, 11.5, 0], [11.5, -4.05, Math.PI / 2], [11.5, 4.15, Math.PI / 2]].forEach(function (p) {
      var ic = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.55), pedIconMat);
      ic.rotation.x = -Math.PI / 2; ic.rotation.z = p[2];
      ic.position.set(p[0], SW_H + 0.028, p[1]);
      g.add(ic);
    });

    // 6. 防撞軟桿／低矮護柱 (Bollards) — 立於抬升人行道緣石外緣，絕不吃車道空間
    var bollardCoords = [
      [-3.96, -5.8], [-3.96, -2.8], [-3.96, -1.2], [-3.96, 0.3], [-3.96, 1.8], [-3.96, 3.0], [-3.96, 5.8],
      [-3.96, -8.8], [-3.96, 8.8],
      [3.92, -5.8], [3.92, -3.1], [3.92, 3.1], [3.92, 5.8], [3.92, -8.8], [3.92, 8.8],
      [6.0, -3.50], [8.8, -3.50], [6.0, 3.60], [8.8, 3.60]
    ];
    bollardCoords.forEach(function (c) {
      var b = buildBollard(c[0], c[1], 0x0f766e);
      b.position.y = SW_H;
      g.add(b);
    });

    // 7. 增設太陽能閃光號誌（恭敬路閃黃燈、東海街閃紅燈！）
    var sigYellowN = buildFlashingSignal(0xfacc15, 0, Math.PI);
    sigYellowN.group.position.set(4.45, 0, -5.9);
    g.add(sigYellowN.group);
    this.signals.push(sigYellowN);

    var sigYellowS = buildFlashingSignal(0xfacc15, 0, 0);
    sigYellowS.group.position.set(-4.45, 0, 5.9);
    g.add(sigYellowS.group);
    this.signals.push(sigYellowS);

    var sigRedE = buildFlashingSignal(0xef4444, Math.PI, -Math.PI / 2);
    sigRedE.group.position.set(6.4, 0, -4.15);
    g.add(sigRedE.group);
    this.signals.push(sigRedE);

    // 8. 增設標準立面標誌（八角「停」標誌、「當心行人」標誌、「速限30」標誌）
    g.add(buildSignPost(createOctagonStopTexture(), 7.0, -3.9, Math.PI / 2, 0.8));
    g.add(buildSignPost(createPedWarningTexture(), -4.35, -7.8, Math.PI, 0.78));
    g.add(buildSignPost(createPedWarningTexture(), 4.35, 7.8, 0, 0.78));
    g.add(buildSignPost(createSpeed30Texture(), -4.35, -12.5, Math.PI, 0.7));

    // 9. 三處高位置全向廣角凸面反光鏡（設於外推人行道外緣、遠離建物牆面且不佔車道，鏡面正對路口中心！）
    var mSW = buildConvexMirror(Math.atan2(4.0 - (-4.15), -1.5 - 2.85));
    mSW.position.set(-4.15, SW_H, 2.85); g.add(mSW);

    var mNE = buildConvexMirror(Math.atan2(-2.0 - 4.15, 1.5 - (-3.75)));
    mNE.position.set(4.15, SW_H, -3.75); g.add(mNE);

    var mSE = buildConvexMirror(Math.atan2(-2.0 - 4.15, -1.5 - 3.85));
    mSE.position.set(4.15, SW_H, 3.85); g.add(mSE);

    // 10. 行穿線專用 LED 夜間投光照明路燈（升級淑女坡口既有燈具＋補強三向行穿線投光）
    var l1 = buildStreetLight(0, true); l1.group.position.set(-4.9, 0, -4.4); g.add(l1.group);
    var l2 = buildStreetLight(Math.PI, true); l2.group.position.set(4.9, 0, 4.6); g.add(l2.group);
    var l3 = buildStreetLight(Math.PI / 2, true); l3.group.position.set(-4.9, 0, 1.8); g.add(l3.group);
    this.afterLights.push(l1, l2, l3);

    // 合法停車彎（移至距離路口 > 15m 處之內縮停車格，不佔人行道、不影響 10m 視距！）
    var legalCar = buildVehicle('sedan', 0xf8fafc);
    legalCar.position.set(-4.35, 0, 17.6); g.add(legalCar);
    var legalCar2 = buildVehicle('sedan', 0xe2e8f0);
    legalCar2.rotation.y = Math.PI / 2; legalCar2.position.set(17.8, 0, 3.75); g.add(legalCar2);

    // 動態示範：減速停讓的轎車＋由左右（南北）兩側人行道與退縮行穿線安全通過的學生們
    var afterCar = buildVehicle('sedan', 0x3b82f6);
    g.add(afterCar);
    var afterStudent1 = buildPedestrian(0x10b981, true); // 走北側人行道與北側行穿線
    g.add(afterStudent1);
    var afterStudent2 = buildPedestrian(0xf59e0b, true); // 走南側人行道與南側行穿線
    g.add(afterStudent2);
    var afterStudent3 = buildPedestrian(0x6366f1, false);
    afterStudent3.position.set(4.55, SW_H + 0.02, -9.8);
    g.add(afterStudent3);

    this.animEntities.afterCar = afterCar;
    this.animEntities.afterStudent1 = afterStudent1;
    this.animEntities.afterStudent2 = afterStudent2;

    // 北側動線：淑女坡緩衝廣場 -> 西側人行道往北 -> 北側行穿線(z=-4.5) -> 東海街北側人行道
    this.animEntities.pedPathNorth = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.65, 0.31, 0.2),
      new THREE.Vector3(-4.60, 0.31, -2.6),
      new THREE.Vector3(-4.35, 0.31, -4.4),
      new THREE.Vector3(-1.8, 0.27, -4.5),
      new THREE.Vector3(1.8, 0.27, -4.5),
      new THREE.Vector3(4.45, 0.31, -4.4),
      new THREE.Vector3(6.8, 0.31, -4.05),
      new THREE.Vector3(12.5, 0.31, -4.05)
    ]);
    // 南側動線：淑女坡緩衝廣場 -> 西側人行道往南 -> 南側行穿線(z=+4.5) -> 東海街南側人行道
    this.animEntities.pedPathSouth = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.65, 0.31, 0.5),
      new THREE.Vector3(-4.60, 0.31, 2.8),
      new THREE.Vector3(-4.35, 0.31, 4.4),
      new THREE.Vector3(-1.8, 0.27, 4.5),
      new THREE.Vector3(1.8, 0.27, 4.5),
      new THREE.Vector3(4.45, 0.31, 4.4),
      new THREE.Vector3(6.8, 0.31, 4.15),
      new THREE.Vector3(12.5, 0.31, 4.15)
    ]);

    // ── After 專屬：綠色暢通視距三角形與改善亮點標註 Overlay ──
    var ov = new THREE.Group();
    this.afterOverlay = ov;
    g.add(ov);

    var clearShape = new THREE.Shape();
    clearShape.moveTo(0, 0);
    clearShape.lineTo(-11.0, 7.5);
    clearShape.lineTo(-11.0, -7.5);
    clearShape.closePath();
    var clearZone = new THREE.Mesh(
      new THREE.ShapeGeometry(clearShape),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
    );
    clearZone.rotation.x = -Math.PI / 2;
    clearZone.position.set(6.5, TB_H + 0.03, -1.4);
    ov.add(clearZone);

    var afterTags = [
      { text: '✓ 路口10m視距淨空', pos: [-3.8, 3.4, -4.8] },
      { text: '✓ 淑女坡無障礙緩衝廣場', pos: [-9.0, 3.0, 0.4] },
      { text: '✓ 抬升減速平台＋三向退縮行穿線', pos: [0.2, 2.4, 0.2] },
      { text: '✓ 綠色人行道＋防撞護柱', pos: [-3.8, 2.8, 9.8] },
      { text: '✓ 閃光號誌＋廣角反光鏡', pos: [6.4, 4.8, -3.8] },
      { text: '✓ 行穿線夜間LED投光燈', pos: [5.8, 4.2, 5.2] }
    ];
    afterTags.forEach(function (t) {
      var sp = createLabelSprite(t.text, 'rgba(6, 78, 59, 0.92)', '#34d399');
      sp.position.set(t.pos[0], t.pos[1], t.pos[2]);
      ov.add(sp);
    });
  };

  IntersectionViewer.prototype.setMode = function (mode) {
    this.mode = mode;
    var isBefore = mode === 'before';
    this.beforeGroup.visible = isBefore;
    this.afterGroup.visible = !isBefore;
    this._syncLighting();
  };

  IntersectionViewer.prototype.setNight = function (isNight) {
    this.isNight = !!isNight;
    this._syncLighting();
  };

  IntersectionViewer.prototype._syncLighting = function () {
    var night = this.isNight;
    if (night) {
      this.scene.background.setHex(0x0b132b);
      this.scene.fog.color.setHex(0x0b132b);
      this.hemiLight.intensity = 0.22;
      this.sunLight.intensity = 0.12;
      this.sunLight.color.setHex(0x93c5fd);
    } else {
      this.scene.background.setHex(0xcce4f7);
      this.scene.fog.color.setHex(0xcce4f7);
      this.hemiLight.intensity = 0.88;
      this.sunLight.intensity = 1.15;
      this.sunLight.color.setHex(0xfffbeb);
    }
    var isBefore = this.mode === 'before';
    this.beforeLights.forEach(function (l) { l.light.intensity = (night && isBefore) ? l.maxIntensity : 0; });
    this.afterLights.forEach(function (l) { l.light.intensity = (night && !isBefore) ? l.maxIntensity : 0; });
  };

  IntersectionViewer.prototype.setOverlay = function (show) {
    this.showOverlay = !!show;
    this.beforeOverlay.visible = this.showOverlay;
    this.afterOverlay.visible = this.showOverlay;
  };

  IntersectionViewer.prototype.setCamera = function (presetKey, instant) {
    var p = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.overview;
    if (instant) {
      this.camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
      this.controls.target.set(p.target[0], p.target[1], p.target[2]);
      this.controls.update();
      this.targetCamPos = null;
      this.targetCamLook = null;
    } else {
      this.targetCamPos = new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]);
      this.targetCamLook = new THREE.Vector3(p.target[0], p.target[1], p.target[2]);
    }
  };

  IntersectionViewer.prototype.getCameraState = function () {
    return {
      pos: this.camera.position.clone(),
      target: this.controls.target.clone()
    };
  };

  IntersectionViewer.prototype.applyCameraState = function (st) {
    this.camera.position.copy(st.pos);
    this.controls.target.copy(st.target);
    this.controls.update();
  };

  IntersectionViewer.prototype.capturePNG = function (filename) {
    this.renderer.render(this.scene, this.camera);
    var url = this.renderer.domElement.toDataURL('image/png');
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || ('恭敬路東海街_3D_' + this.mode + '_' + (this.isNight ? 'night' : 'day') + '.png');
    a.click();
  };

  IntersectionViewer.prototype.exportGLB = function () {
    if (!THREE.GLTFExporter) {
      alert('GLTFExporter 未載入');
      return;
    }
    var prevOv = this.showOverlay;
    this.setOverlay(false); // 匯出乾淨 3D 幾何模型（不含 2D 文字精靈）
    var exporter = new THREE.GLTFExporter();
    var self = this;
    exporter.parse(this.scene, function (result) {
      self.setOverlay(prevOv);
      var blob = new Blob([result], { type: 'model/gltf-binary' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '苗栗恭敬路東海街_' + (self.mode === 'before' ? '改善前' : '改善後') + '.glb';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    }, { binary: true, onlyVisible: true });
  };

  IntersectionViewer.prototype.resize = function () {
    var w = this.container.clientWidth;
    var h = this.container.clientHeight;
    if (w < 10 || h < 10) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  IntersectionViewer.prototype._bindResize = function () {
    var self = this;
    window.addEventListener('resize', function () { self.resize(); });
  };

  IntersectionViewer.prototype.start = function () {
    if (this.active) return;
    this.active = true;
    this.resize();
    var self = this;
    function loop() {
      if (!self.active) return;
      self.animId = requestAnimationFrame(loop);
      var t = self.clock.getElapsedTime();

      // Smooth camera transition
      if (self.targetCamPos && self.targetCamLook) {
        self.camera.position.lerp(self.targetCamPos, 0.1);
        self.controls.target.lerp(self.targetCamLook, 0.1);
        if (self.camera.position.distanceTo(self.targetCamPos) < 0.08) {
          self.targetCamPos = null;
          self.targetCamLook = null;
        }
      }

      // Animate Before traffic (真實切線轉彎軌跡：東海街左轉車＋切角右轉機車＋淑女坡警戒過街學生)
      if (self.beforeGroup.visible) {
        // 1. 東海街左轉進入恭敬路南下（轉彎處微幅減速，車頭嚴格貼合曲線切線）
        var cRaw = (t * 0.14) % 1;
        // 進彎稍減速、出彎加速的平順時間映射
        var cU = cRaw - 0.03 * Math.sin(cRaw * Math.PI * 2);
        cU = Math.max(0.001, Math.min(0.999, cU));
        var car = self.animEntities.beforeCar;
        var carPt = self.animEntities.beforeCarCurve.getPointAt(cU);
        var carTan = self.animEntities.beforeCarCurve.getTangentAt(cU);
        car.position.copy(carPt);
        car.rotation.y = Math.atan2(carTan.x, carTan.z);

        // 2. 東海街右轉緊貼東北角切西瓜機車（真實過彎壓車傾角）
        var scU = ((t * 0.19) + 0.35) % 1;
        scU = Math.max(0.001, Math.min(0.999, scU));
        var sc = self.animEntities.beforeScooter;
        sc.rotation.order = 'YXZ';
        var scPt = self.animEntities.beforeScooterCurve.getPointAt(scU);
        var scTan = self.animEntities.beforeScooterCurve.getTangentAt(scU);
        sc.position.copy(scPt);
        sc.rotation.y = Math.atan2(scTan.x, scTan.z);
        var turnLean = (scU > 0.28 && scU < 0.56) ? Math.sin(((scU - 0.28) / 0.28) * Math.PI) * 0.14 : 0;
        sc.rotation.z = turnLean;

        // 3. 走出淑女坡在廂型車死角邊猶豫張望再過街的學生
        var stU = (t * 0.14) % 1;
        var st = self.animEntities.beforeStudent;
        var stX, stRotY = Math.PI / 2, bob = 0;
        if (stU < 0.32) {
          var sp = stU / 0.32;
          stX = -9.5 + sp * 4.5; // 走下淑女坡至路口邊緣 (-5.0)
          bob = Math.abs(Math.sin(t * 7.5)) * 0.045;
        } else if (stU < 0.56) {
          stX = -5.0; // 在違停廂型車旁停步左右張望來車
          stRotY = Math.PI / 2 + Math.sin((stU - 0.32) * 26) * 0.48;
        } else {
          var sp2 = (stU - 0.56) / 0.44;
          stX = -5.0 + sp2 * 8.6; // 趁空檔快步穿越無斑馬線路口
          bob = Math.abs(Math.sin(t * 9.5)) * 0.05;
        }
        var rampH = Math.max(0, (-stX - 4.8) * 0.135);
        st.position.set(stX, rampH + bob, 0.35);
        st.rotation.y = stRotY;
      }

      // Animate After traffic (閃光號誌閃爍＋車輛平順煞停禮讓＋平順上下減速平台＋安全過街學生)
      if (self.afterGroup.visible) {
        self.signals.forEach(function (sig) {
          var on = Math.sin(t * 5.0 + sig.phase) > 0;
          sig.lampMat.color.setHex(on ? sig.baseColor : 0x27272a);
          sig.glow.intensity = on ? (self.isNight ? 2.8 : 0.8) : 0;
        });

        var cycle = (t * 0.11) % 1; // 約 9 秒完整禮讓週期（確保南北兩側行人都完全通過後車輛才起步！）

        // 1A. 綠衣學生：自淑女坡廣場走西側人行道 -> 北側退縮行穿線 (z=-4.5，約 cycle 0.22~0.60 穿越車道) -> 東海街北側人行道
        var aSt1 = self.animEntities.afterStudent1;
        var pU1 = Math.max(0.001, Math.min(0.999, cycle));
        var pt1 = self.animEntities.pedPathNorth.getPointAt(pU1);
        var tan1 = self.animEntities.pedPathNorth.getTangentAt(pU1);
        var bob1 = Math.abs(Math.sin(t * 7.5)) * 0.045;
        aSt1.position.set(pt1.x, pt1.y + bob1, pt1.z);
        aSt1.rotation.y = Math.atan2(tan1.x, tan1.z);

        // 1B. 黃衣學生：自淑女坡廣場走西側人行道 -> 南側退縮行穿線 (z=+4.5，約 cycle 0.14~0.52 穿越車道，在藍車起步前即完全登上東側人行道！)
        var aSt2 = self.animEntities.afterStudent2;
        var pU2 = Math.max(0.001, Math.min(0.999, (cycle + 0.08) % 1));
        var pt2 = self.animEntities.pedPathSouth.getPointAt(pU2);
        var tan2 = self.animEntities.pedPathSouth.getTangentAt(pU2);
        var bob2 = Math.abs(Math.sin(t * 7.5 + 1.5)) * 0.045;
        aSt2.position.set(pt2.x, pt2.y + bob2, pt2.z);
        aSt2.rotation.y = Math.atan2(tan2.x, tan2.z);

        // 2. 恭敬路南下藍車：於北側停止線前平順煞停 -> 禮讓「綠衣與黃衣兩位行人」皆完全清空車道後（cycle >= 0.65）再平順起步通過！
        var aCar = self.animEntities.afterCar;
        var carZ;
        if (cycle < 0.24) {
          var bp = cycle / 0.24;
          var brakeEase = 1 - Math.pow(1 - bp, 2.2); // 平順減速煞停
          carZ = -24.0 + brakeEase * 12.6; // -24.0 -> -11.4 (停在停止線 -9.0 前方)
        } else if (cycle < 0.65) {
          carZ = -11.4; // 停止線前平穩停讓，直到南北行穿線兩位行人皆安全走上東側人行道
        } else {
          var ap = (cycle - 0.65) / 0.35;
          var accelEase = Math.pow(ap, 1.4); // 確認淨空後平順起步通過減速平台
          carZ = -11.4 + accelEase * 35.8; // -11.4 -> +24.4
        }

        // 依 2.2m 減速斜坡計算車身高度與俯仰角 (北坡 -7.8..-5.6，平台 -5.6..+5.6，南坡 +5.6..+7.8)
        var carY = 0, pitchX = 0;
        if (carZ > -7.8 && carZ < -5.6) {
          var rp = (carZ + 7.8) / 2.2;
          carY = rp * 0.26;
          pitchX = -0.115;
        } else if (carZ >= -5.6 && carZ <= 5.6) {
          carY = 0.26;
          pitchX = 0;
        } else if (carZ > 5.6 && carZ < 7.8) {
          var rp2 = (7.8 - carZ) / 2.2;
          carY = rp2 * 0.26;
          pitchX = 0.115;
        }
        aCar.position.set(-1.85, carY, carZ);
        aCar.rotation.set(pitchX, 0, 0);
      }

      self.controls.update();
      self.renderer.render(self.scene, self.camera);
    }
    loop();
  };

  IntersectionViewer.prototype.stop = function () {
    this.active = false;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  };

  global.IntersectionViewer = IntersectionViewer;
})(window);
