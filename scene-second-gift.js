/**
 * Second Gift — 360° Rotating Cozy Christmas Room & Moving Train Diorama
 * Features:
 *   - Whole 3D scene rotating smoothly in 360° (plus drag-to-orbit inspection)
 *   - Big sculpted lush Christmas tree with glowing diamond star & twinkling lights
 *   - Hanging 3D ornaments on the tree branches with Pranjal Vishwakarma's name & wishes
 *   - Fluffy white circular rug, wooden circular railway track & animated 4-car toy train
 *   - Cozy fireplace with flickering flames, stockings, snowman, rocking chair, armchair & snowy windows
 */

(function () {
  "use strict";

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function createWoodFloorTexture() {
    var c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#9c4d1c";
    ctx.fillRect(0, 0, 512, 512);

    var plankH = 32;
    for (var y = 0; y < 512; y += plankH) {
      var shade = ((y / plankH) % 3) * 10 - 10;
      ctx.fillStyle = "rgb(" + (165 + shade) + "," + (82 + Math.round(shade * 0.5)) + "," + (28 + Math.round(shade * 0.2)) + ")";
      ctx.fillRect(0, y, 512, plankH - 2);

      // Subtle wood grain streaks
      ctx.strokeStyle = "rgba(85, 34, 8, 0.22)";
      ctx.lineWidth = 1.2;
      for (var g = 0; g < 4; g++) {
        ctx.beginPath();
        var gy = y + 5 + g * 7;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + (g % 2 === 0 ? 3 : -3), 340, gy + (g % 2 === 0 ? -2 : 2), 512, gy);
        ctx.stroke();
      }

      // Plank seams
      ctx.fillStyle = "rgba(58, 22, 6, 0.45)";
      ctx.fillRect(0, y + plankH - 2, 512, 2);
      var offset = ((y / plankH) % 2) * 128 + 64;
      ctx.fillRect(offset % 512, y, 2, plankH);
      ctx.fillRect((offset + 256) % 512, y, 2, plankH);
    }

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createFluffyRugTexture() {
    var c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 512);

    // Soft white circular base
    var rg = ctx.createRadialGradient(256, 256, 40, 256, 256, 248);
    rg.addColorStop(0, "#ffffff");
    rg.addColorStop(0.84, "#f1f4f9");
    rg.addColorStop(0.95, "#dde4ef");
    rg.addColorStop(1, "rgba(220,230,245,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(256, 256, 248, 0, Math.PI * 2);
    ctx.fill();

    // Fluffy fringe bristles around edge
    ctx.strokeStyle = "#f7f9fc";
    ctx.lineWidth = 3;
    for (var i = 0; i < 220; i++) {
      var ang = (i / 220) * Math.PI * 2;
      var r1 = 228 + (i % 5) * 2;
      var r2 = 248 + (i % 3) * 4;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(ang) * r1, 256 + Math.sin(ang) * r1);
      ctx.lineTo(256 + Math.cos(ang + 0.015) * r2, 256 + Math.sin(ang + 0.015) * r2);
      ctx.stroke();
    }

    var tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCandyWheelTexture() {
    var c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();

    for (var i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#d92638" : "#ffffff";
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.arc(64, 64, 60, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#f5c973";
    ctx.beginPath();
    ctx.arc(64, 64, 14, 0, Math.PI * 2);
    ctx.fill();

    var tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function createWishTagTexture(title, subtitle, accentHex, isHero) {
    var c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    var ctx = c.getContext("2d");

    // Rich festive plaque background
    var bg = ctx.createLinearGradient(0, 0, 512, 256);
    if (isHero) {
      bg.addColorStop(0, "#102147");
      bg.addColorStop(0.5, "#1b3670");
      bg.addColorStop(1, "#0b1836");
    } else {
      bg.addColorStop(0, "#5c1220");
      bg.addColorStop(0.5, "#821c2e");
      bg.addColorStop(1, "#4a0e19");
    }
    ctx.fillStyle = bg;
    drawRoundRect(ctx, 10, 10, 492, 236, 30);
    ctx.fill();

    // Champagne gold border
    ctx.strokeStyle = accentHex || "#f5c973";
    ctx.lineWidth = isHero ? 8 : 6;
    drawRoundRect(ctx, 16, 16, 480, 224, 24);
    ctx.stroke();

    // Inner hairline border
    ctx.strokeStyle = "rgba(255, 242, 204, 0.45)";
    ctx.lineWidth = 2;
    drawRoundRect(ctx, 26, 26, 460, 204, 18);
    ctx.stroke();

    // Gold top eyelet dot
    ctx.fillStyle = "#f5c973";
    ctx.beginPath();
    ctx.arc(256, 38, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (subtitle) {
      ctx.fillStyle = "#ffe6a8";
      ctx.font = "600 26px 'Plus Jakarta Sans', 'Segoe UI', sans-serif";
      ctx.fillText(subtitle, 256, 86);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = (isHero ? "700 40px " : "700 32px ") + "'Cinzel', Georgia, serif";
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 8;
    ctx.fillText(title, 256, subtitle ? 156 : 132);
    ctx.shadowBlur = 0;

    var tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWindowSnowTexture() {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 384;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, 384);
    g.addColorStop(0, "#102344");
    g.addColorStop(0.55, "#264775");
    g.addColorStop(1, "#6286b0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 384);

    // Distant snowy hills & silhouette pines
    ctx.fillStyle = "#8aa8cc";
    ctx.beginPath();
    ctx.ellipse(128, 360, 180, 72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#173545";
    [48, 102, 204].forEach(function (px, idx) {
      var h = 75 + idx * 14;
      ctx.beginPath();
      ctx.moveTo(px, 315 - h);
      ctx.lineTo(px - 22, 315);
      ctx.lineTo(px + 22, 315);
      ctx.closePath();
      ctx.fill();
    });

    // Soft snowflakes
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    for (var i = 0; i < 48; i++) {
      var sx = (i * 53) % 256;
      var sy = (i * 89) % 360;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    var tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createPaintingTexture(kind) {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 192;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 256, 192);
    if (kind === "cozy") {
      g.addColorStop(0, "#472414");
      g.addColorStop(0.5, "#a65928");
      g.addColorStop(1, "#f2b86d");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 192);
      ctx.font = "54px serif";
      ctx.textAlign = "center";
      ctx.fillText("🏡🎄", 128, 112);
    } else {
      g.addColorStop(0, "#3b1d12");
      g.addColorStop(1, "#c77d40");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 192);
      ctx.font = "54px serif";
      ctx.textAlign = "center";
      ctx.fillText("🐶💙", 128, 112);
    }
    var tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  var ChristmasSecondGift = {
    container: null,
    config: null,
    initialized: false,
    running: false,
    autoRotate: true,
    frameHandle: null,
    renderer: null,
    scene: null,
    camera: null,
    clock: null,
    worldGroup: null,
    elapsed: 0,
    trainAngle: 0,
    wheelMeshes: [],
    steamPuffs: [],
    trainCars: [],
    hangingOrnaments: [],
    fairyDots: [],
    flames: [],
    rockingChair: null,
    topperGroup: null,
    snowParticles: null,
    dragActive: false,
    lastPtrX: 0,
    lastPtrY: 0,
    userYawOffset: 0,
    userPitchOffset: 0,
    targetPitchOffset: 0,

    init: function (container, config) {
      if (this.initialized || !container || !window.THREE) return;
      this.container = container;
      this.config = config || window.CHRISTMAS_CONFIG || {};

      var w = container.clientWidth || window.innerWidth;
      var h = container.clientHeight || window.innerHeight;

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.setClearColor(0x160f0c, 1);

      container.innerHTML = "";
      container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x18100d, 0.018);

      var aspect = w / Math.max(h, 1);
      var isPortrait = aspect < 0.9;
      this.camera = new THREE.PerspectiveCamera(isPortrait ? 52 : 42, aspect, 0.2, 100);
      this.camera.position.set(0, isPortrait ? 6.4 : 5.6, isPortrait ? 15.8 : 13.4);
      this.camera.lookAt(0, 2.75, 0);

      this.worldGroup = new THREE.Group();
      this.scene.add(this.worldGroup);

      this.buildLights();
      this.buildCozyRoomDiorama();
      this.buildBigChristmasTree();
      this.buildHangingNameAndWishes();
      this.buildTrainTrackAndTrain();
      this.buildRoomDecorations();
      this.buildIndoorSparkles();

      this._onResize = this.handleResize.bind(this);
      window.addEventListener("resize", this._onResize, { passive: true });
      this.bindDragControls(this.renderer.domElement);

      this.clock = new THREE.Clock();
      this.initialized = true;
    },

    buildLights: function () {
      var hemi = new THREE.HemisphereLight(0xffe6c7, 0x3b2416, 0.92);
      this.scene.add(hemi);

      var keyLight = new THREE.DirectionalLight(0xfff0d4, 1.05);
      keyLight.position.set(6, 12, 8);
      this.scene.add(keyLight);

      var fillLight = new THREE.DirectionalLight(0x9fc2ff, 0.42);
      fillLight.position.set(-8, 7, -6);
      this.scene.add(fillLight);

      var treeGlow = new THREE.PointLight(0xffcb6b, 1.75, 16, 1.4);
      treeGlow.position.set(0, 3.6, 0);
      this.worldGroup.add(treeGlow);
    },

    buildCozyRoomDiorama: function () {
      // Warm polished hardwood circular diorama floor
      var floorGeo = new THREE.CylinderGeometry(8.4, 8.6, 0.35, 64);
      var floorMat = new THREE.MeshLambertMaterial({ map: createWoodFloorTexture() });
      var floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.y = -0.175;
      this.worldGroup.add(floor);

      // Gold rim trim around diorama stage
      var rimMat = new THREE.MeshStandardMaterial({
        color: 0xe6b963,
        metalness: 0.78,
        roughness: 0.28,
      });
      var stageRim = new THREE.Mesh(new THREE.TorusGeometry(8.45, 0.09, 10, 72), rimMat);
      stageRim.rotation.x = Math.PI / 2;
      stageRim.position.y = 0.02;
      this.worldGroup.add(stageRim);

      // Fluffy white circular Christmas rug under tree & train
      var rugGeo = new THREE.CircleGeometry(4.15, 64);
      var rugMat = new THREE.MeshLambertMaterial({
        map: createFluffyRugTexture(),
        transparent: true,
      });
      var rug = new THREE.Mesh(rugGeo, rugMat);
      rug.rotation.x = -Math.PI / 2;
      rug.position.y = 0.015;
      this.worldGroup.add(rug);

      // Two freestanding cozy room corner wall sections (open on other arcs so tree/train stay visible)
      var wallMat = new THREE.MeshLambertMaterial({ color: 0xf0c999 });
      var wainscotMat = new THREE.MeshLambertMaterial({ color: 0xe3d1b8 });
      var woodTrimMat = new THREE.MeshLambertMaterial({ color: 0x6b3a1b });
      var curtainMat = new THREE.MeshLambertMaterial({ color: 0x26632d });
      var winTex = createWindowSnowTexture();

      function createWindowPanel(angle, dist) {
        var panel = new THREE.Group();
        panel.position.set(Math.sin(angle) * dist, 0, Math.cos(angle) * dist);
        panel.rotation.y = angle + Math.PI;

        var wall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5.2, 0.22), wallMat);
        wall.position.y = 2.6;
        panel.add(wall);

        var lower = new THREE.Mesh(new THREE.BoxGeometry(3.84, 1.3, 0.26), wainscotMat);
        lower.position.y = 0.65;
        panel.add(lower);

        // Glowing snowy window pane
        var pane = new THREE.Mesh(
          new THREE.PlaneGeometry(1.75, 2.55),
          new THREE.MeshBasicMaterial({ map: winTex })
        );
        pane.position.set(0, 2.9, 0.12);
        panel.add(pane);

        // Window crossbars
        var barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.6, 0.08), woodTrimMat);
        barV.position.set(0, 2.9, 0.15);
        panel.add(barV);
        var barH = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), woodTrimMat);
        barH.position.set(0, 2.9, 0.15);
        panel.add(barH);

        // Green curtains
        [-0.95, 0.95].forEach(function (cx) {
          var curt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.0, 10), curtainMat);
          curt.position.set(cx, 2.95, 0.22);
          panel.add(curt);
        });
        var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.45, 8), woodTrimMat);
        rod.rotation.z = Math.PI / 2;
        rod.position.set(0, 4.52, 0.24);
        panel.add(rod);

        return panel;
      }

      this.worldGroup.add(createWindowPanel(-2.35, 6.9));
      this.worldGroup.add(createWindowPanel(1.35, 6.9));

      // Framed paintings on cozy accent wall segments
      function createArtStand(angle, dist, kind) {
        var g = new THREE.Group();
        g.position.set(Math.sin(angle) * dist, 0, Math.cos(angle) * dist);
        g.rotation.y = angle + Math.PI;

        var wall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.0, 0.2), wallMat);
        wall.position.y = 2.5;
        g.add(wall);
        var lower = new THREE.Mesh(new THREE.BoxGeometry(3.24, 1.3, 0.24), wainscotMat);
        lower.position.y = 0.65;
        g.add(lower);

        var frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.38, 0.08), woodTrimMat);
        frame.position.set(0, 3.25, 0.13);
        g.add(frame);

        var art = new THREE.Mesh(
          new THREE.PlaneGeometry(1.56, 1.14),
          new THREE.MeshBasicMaterial({ map: createPaintingTexture(kind) })
        );
        art.position.set(0, 3.25, 0.18);
        g.add(art);
        return g;
      }

      this.worldGroup.add(createArtStand(2.55, 6.9, "cozy"));
      this.worldGroup.add(createArtStand(-1.05, 6.9, "puppy"));
    },

    buildBigChristmasTree: function () {
      var treeGroup = new THREE.Group();

      // Trunk
      var trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.48, 1.5, 12),
        new THREE.MeshLambertMaterial({ color: 0x4f2c16 })
      );
      trunk.position.y = 0.75;
      treeGroup.add(trunk);

      // Big lush sculpted emerald tiers (inspired by reference image's full scalloped look)
      var tiers = 9;
      var greenMat = new THREE.MeshStandardMaterial({
        color: 0x165e33,
        roughness: 0.72,
        metalness: 0.06,
      });
      var darkGreenMat = new THREE.MeshStandardMaterial({
        color: 0x104a28,
        roughness: 0.78,
        metalness: 0.04,
      });

      for (var t = 0; t < tiers; t++) {
        var frac = t / (tiers - 1);
        var y = 1.3 + frac * 5.25;
        var rad = lerp(2.55, 0.48, Math.pow(frac, 0.85));
        var hTier = lerp(1.35, 0.95, frac);

        var mainCone = new THREE.Mesh(
          new THREE.ConeGeometry(rad, hTier, 18),
          t % 2 === 0 ? greenMat : darkGreenMat
        );
        mainCone.position.y = y;
        treeGroup.add(mainCone);

        // Sculpted plump branch lobes around each tier
        var lobes = Math.max(7, Math.round(lerp(16, 7, frac)));
        for (var l = 0; l < lobes; l++) {
          var a = (l / lobes) * Math.PI * 2 + t * 0.37;
          var lobe = new THREE.Mesh(
            new THREE.SphereGeometry(rad * 0.24, 10, 8),
            t % 2 === 0 ? greenMat : darkGreenMat
          );
          lobe.scale.set(0.85, 0.7, 1.35);
          lobe.position.set(
            Math.sin(a) * rad * 0.76,
            y - hTier * 0.34,
            Math.cos(a) * rad * 0.76
          );
          lobe.rotation.y = a;
          lobe.rotation.x = 0.35;
          treeGroup.add(lobe);
        }
      }

      // Spiraling glowing fairy lights on the tree
      var lightColors = [0xffe484, 0xff8080, 0x7ae2ff, 0x98f5b1, 0xffffff];
      var bulbGeo = new THREE.SphereGeometry(0.065, 8, 8);
      for (var i = 0; i < 92; i++) {
        var p = i / 91;
        var ly = lerp(1.05, 6.4, p);
        var lRad = lerp(2.58, 0.36, Math.pow(p, 0.84)) + 0.08;
        var ang = p * Math.PI * 12.5;
        var col = lightColors[i % lightColors.length];
        var mat = new THREE.MeshBasicMaterial({ color: col });
        var bulb = new THREE.Mesh(bulbGeo, mat);
        bulb.position.set(Math.sin(ang) * lRad, ly, Math.cos(ang) * lRad);
        bulb.userData.phase = i * 0.55;
        bulb.userData.baseColor = new THREE.Color(col);
        treeGroup.add(bulb);
        this.fairyDots.push(bulb);
      }

      // Shiny baubles around the tree
      var baubleColors = [0xd92638, 0xf5c973, 0x4ea8ff, 0xffffff, 0xff9f43];
      var baubleGeo = new THREE.SphereGeometry(0.14, 12, 12);
      for (var b = 0; b < 32; b++) {
        var bp = (b + 0.5) / 32;
        var by = lerp(1.15, 5.7, bp);
        var bRad = lerp(2.48, 0.55, Math.pow(bp, 0.84)) + 0.06;
        var bAng = b * 2.39996; // Golden angle distribution
        var bMat = new THREE.MeshStandardMaterial({
          color: baubleColors[b % baubleColors.length],
          metalness: 0.72,
          roughness: 0.2,
        });
        var bauble = new THREE.Mesh(baubleGeo, bMat);
        bauble.position.set(Math.sin(bAng) * bRad, by, Math.cos(bAng) * bRad);
        treeGroup.add(bauble);
      }

      // Glowing Golden Diamond / Star Topper (matching reference image!)
      var topper = new THREE.Group();
      topper.position.set(0, 7.25, 0);
      var diamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.46, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffe87a,
          emissive: 0xffc63d,
          emissiveIntensity: 1.4,
          metalness: 0.4,
          roughness: 0.15,
        })
      );
      diamond.scale.set(0.75, 1.35, 0.75);
      topper.add(diamond);

      var topGlow = new THREE.PointLight(0xffdf78, 1.25, 7);
      topper.add(topGlow);
      treeGroup.add(topper);
      this.topperGroup = topper;

      this.worldGroup.add(treeGroup);
    },

    buildHangingNameAndWishes: function () {
      var recName = (this.config && this.config.recipientName) || "Pranjal Vishwakarma";
      var senderName = (this.config && this.config.senderName) || "Prince Sharma";

      var ornaments = [
        {
          title: recName,
          subtitle: "Merry Christmas 💙",
          angle: 0.25,
          y: 3.45,
          rad: 2.02,
          hero: true,
          accent: "#f5c973",
        },
        {
          title: "All Happiness ✨",
          subtitle: "Which You Deserve",
          angle: 1.32,
          y: 2.65,
          rad: 2.34,
          hero: false,
          accent: "#ffd57e",
        },
        {
          title: "End of All Pain",
          subtitle: "New Joy Ahead 🌟",
          angle: 2.38,
          y: 4.1,
          rad: 1.68,
          hero: false,
          accent: "#7ce0ff",
        },
        {
          title: "All You Want 🧑‍🎄",
          subtitle: "From Santa With Love",
          angle: 3.42,
          y: 2.85,
          rad: 2.25,
          hero: false,
          accent: "#f5c973",
        },
        {
          title: "Keep Smiling 😁💙",
          subtitle: "Stay Happy Always",
          angle: 4.46,
          y: 3.9,
          rad: 1.82,
          hero: true,
          accent: "#7ce0ff",
        },
        {
          title: "Bestie Wishes",
          subtitle: "From " + senderName,
          angle: 5.45,
          y: 2.45,
          rad: 2.42,
          hero: false,
          accent: "#f5c973",
        },
      ];

      var cordMat = new THREE.MeshStandardMaterial({
        color: 0xf5c973,
        metalness: 0.8,
        roughness: 0.25,
      });

      for (var i = 0; i < ornaments.length; i++) {
        var o = ornaments[i];
        var pivot = new THREE.Group();
        pivot.position.set(
          Math.sin(o.angle) * o.rad,
          o.y,
          Math.cos(o.angle) * o.rad
        );
        pivot.rotation.y = o.angle;
        pivot.userData.phase = i * 1.1;

        // Gold hanging string attached up to branch
        var cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), cordMat);
        cord.position.y = 0.21;
        pivot.add(cord);

        // Plaque dimensions
        var pw = o.hero ? 1.48 : 1.24;
        var ph = o.hero ? 0.74 : 0.62;
        var tex = createWishTagTexture(o.title, o.subtitle, o.accent, o.hero);

        var plaqueBody = new THREE.Mesh(
          new THREE.BoxGeometry(pw, ph, 0.05),
          cordMat
        );
        plaqueBody.position.y = -ph * 0.5;
        pivot.add(plaqueBody);

        var faceMat = new THREE.MeshBasicMaterial({ map: tex });
        var frontFace = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.02, ph - 0.02), faceMat);
        frontFace.position.set(0, -ph * 0.5, 0.028);
        pivot.add(frontFace);

        var backFace = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.02, ph - 0.02), faceMat);
        backFace.rotation.y = Math.PI;
        backFace.position.set(0, -ph * 0.5, -0.028);
        pivot.add(backFace);

        this.worldGroup.add(pivot);
        this.hangingOrnaments.push(pivot);
      }
    },

    buildTrainTrackAndTrain: function () {
      var trackRadius = 3.25;
      var trackGroup = new THREE.Group();

      // Wooden railway sleepers / ties around the circle
      var tieMat = new THREE.MeshLambertMaterial({ color: 0x6b2f16 });
      var tieGeo = new THREE.BoxGeometry(0.11, 0.04, 0.68);
      var ties = 36;
      for (var i = 0; i < ties; i++) {
        var a = (i / ties) * Math.PI * 2;
        var tie = new THREE.Mesh(tieGeo, tieMat);
        tie.position.set(Math.sin(a) * trackRadius, 0.035, Math.cos(a) * trackRadius);
        tie.rotation.y = a;
        trackGroup.add(tie);
      }

      // Inner & Outer rails
      var railMat = new THREE.MeshStandardMaterial({
        color: 0x7c2618,
        metalness: 0.45,
        roughness: 0.4,
      });
      [trackRadius - 0.22, trackRadius + 0.22].forEach(function (rr) {
        var rail = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.032, 8, 72), railMat);
        rail.rotation.x = Math.PI / 2;
        rail.position.y = 0.065;
        trackGroup.add(rail);
      });

      this.worldGroup.add(trackGroup);

      // Build 4-Car Festive Toy Christmas Train
      var redMat = new THREE.MeshLambertMaterial({ color: 0xd92134 });
      var creamMat = new THREE.MeshLambertMaterial({ color: 0xfbf5e8 });
      var goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c973, metalness: 0.72, roughness: 0.24 });
      var darkMat = new THREE.MeshLambertMaterial({ color: 0x2a1810 });
      var wheelTex = createCandyWheelTexture();
      var wheelMat = new THREE.MeshBasicMaterial({ map: wheelTex });
      var self = this;

      function addWheels(carGroup, zOffsets) {
        var wGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16);
        wGeo.rotateZ(Math.PI / 2);
        zOffsets.forEach(function (zo) {
          [-0.25, 0.25].forEach(function (xo) {
            var w = new THREE.Mesh(wGeo, wheelMat);
            w.position.set(xo, 0.14, zo);
            carGroup.add(w);
            self.wheelMeshes.push(w);
          });
        });
      }

      // 1) Locomotive
      var loco = new THREE.Group();
      var chassis = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.96), darkMat);
      chassis.position.y = 0.22;
      loco.add(chassis);

      var boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.56, 14), redMat);
      boiler.rotation.x = Math.PI / 2;
      boiler.position.set(0, 0.44, 0.16);
      loco.add(boiler);

      var cab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.36), redMat);
      cab.position.set(0, 0.52, -0.26);
      loco.add(cab);

      var snowRoof = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.44), creamMat);
      snowRoof.position.set(0, 0.78, -0.26);
      loco.add(snowRoof);

      var chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.26, 10), goldMat);
      chimney.position.set(0, 0.7, 0.3);
      loco.add(chimney);

      var headlight = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfff5b0 }));
      headlight.position.set(0, 0.46, 0.45);
      loco.add(headlight);

      addWheels(loco, [-0.26, 0.04, 0.32]);
      this.worldGroup.add(loco);
      this.trainCars.push({ mesh: loco, offset: 0 });

      // Steam puffs attached to worldGroup (updated from loco chimney world-local position)
      var puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
      for (var sp = 0; sp < 6; sp++) {
        var puff = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), puffMat.clone());
        puff.userData.life = sp / 6;
        this.worldGroup.add(puff);
        this.steamPuffs.push(puff);
      }

      // 2) Gift & Teddy Car
      var car1 = new THREE.Group();
      var base1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.74), redMat);
      base1.position.y = 0.28;
      car1.add(base1);
      var frosting1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.78), creamMat);
      frosting1.position.y = 0.39;
      car1.add(frosting1);
      // Cute bear/gift cargo
      var bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshLambertMaterial({ color: 0xa65c2e }));
      bearBody.position.set(0, 0.5, 0);
      car1.add(bearBody);
      var bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), new THREE.MeshLambertMaterial({ color: 0xb86d3b }));
      bearHead.position.set(0, 0.68, 0.04);
      car1.add(bearHead);
      addWheels(car1, [-0.22, 0.22]);
      this.worldGroup.add(car1);
      this.trainCars.push({ mesh: car1, offset: -0.32 });

      // 3) Mini Christmas Tree Car
      var car2 = new THREE.Group();
      var base2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.74), redMat);
      base2.position.y = 0.28;
      car2.add(base2);
      var frosting2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.78), creamMat);
      frosting2.position.y = 0.39;
      car2.add(frosting2);
      var miniTree = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 12), new THREE.MeshLambertMaterial({ color: 0x1a703c }));
      miniTree.position.y = 0.68;
      car2.add(miniTree);
      var miniStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: 0xffe46b }));
      miniStar.position.y = 1.0;
      car2.add(miniStar);
      addWheels(car2, [-0.22, 0.22]);
      this.worldGroup.add(car2);
      this.trainCars.push({ mesh: car2, offset: -0.6 });

      // 4) Peppermint Candy & Gift Car
      var car3 = new THREE.Group();
      var base3 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.74), redMat);
      base3.position.y = 0.28;
      car3.add(base3);
      var frosting3 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.78), creamMat);
      frosting3.position.y = 0.39;
      car3.add(frosting3);
      [-0.12, 0.12].forEach(function (cx, idx) {
        var candy = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.06, 14),
          wheelMat
        );
        candy.rotation.z = Math.PI / 2;
        candy.rotation.y = idx === 0 ? 0.3 : -0.3;
        candy.position.set(cx, 0.56, idx === 0 ? 0.08 : -0.1);
        car3.add(candy);
      });
      addWheels(car3, [-0.22, 0.22]);
      this.worldGroup.add(car3);
      this.trainCars.push({ mesh: car3, offset: -0.88 });
    },

    buildRoomDecorations: function () {
      // 1) Cozy Brick Fireplace + Stockings + Snowman + Candles (at angle 2.55 near art)
      var fp = new THREE.Group();
      var fpAng = 2.55;
      fp.position.set(Math.sin(fpAng) * 5.75, 0, Math.cos(fpAng) * 5.75);
      fp.rotation.y = fpAng + Math.PI;

      var brickMat = new THREE.MeshLambertMaterial({ color: 0xe38a5b });
      var mantelMat = new THREE.MeshLambertMaterial({ color: 0xf7eee2 });
      var hearthDark = new THREE.MeshLambertMaterial({ color: 0x26130d });

      var fpBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.9, 0.72), brickMat);
      fpBody.position.y = 0.95;
      fp.add(fpBody);

      var fpOpening = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.05, 0.45), hearthDark);
      fpOpening.position.set(0, 0.55, 0.18);
      fp.add(fpOpening);

      var mantel = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.18, 0.92), mantelMat);
      mantel.position.y = 1.96;
      fp.add(mantel);

      // Flickering fire flames
      var flameColors = [0xff5b1f, 0xffaa2b, 0xffe670];
      for (var fl = 0; fl < 3; fl++) {
        var flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.16 - fl * 0.03, 0.55 - fl * 0.08, 8),
          new THREE.MeshBasicMaterial({ color: flameColors[fl] })
        );
        flame.position.set((fl - 1) * 0.2, 0.42, 0.28);
        flame.userData.phase = fl * 1.4;
        fp.add(flame);
        this.flames.push(flame);
      }

      var fireLight = new THREE.PointLight(0xff8c36, 1.15, 7);
      fireLight.position.set(0, 0.75, 0.7);
      fp.add(fireLight);

      // 3 Red Christmas stockings hanging from mantel
      var sockMat = new THREE.MeshLambertMaterial({ color: 0xd62436 });
      var cuffMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      [-0.65, 0, 0.65].forEach(function (sx) {
        var sock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.4, 0.08), sockMat);
        sock.position.set(sx, 1.62, 0.42);
        sock.rotation.z = 0.12;
        fp.add(sock);
        var cuff = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.1), cuffMat);
        cuff.position.set(sx - 0.02, 1.82, 0.43);
        fp.add(cuff);
      });

      // Little Snowman + Candles on mantel
      var smBot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), cuffMat);
      smBot.position.set(-0.62, 2.2, 0);
      fp.add(smBot);
      var smTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), cuffMat);
      smTop.position.set(-0.62, 2.42, 0);
      fp.add(smTop);
      var smHat = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.12, 10), hearthDark);
      smHat.position.set(-0.62, 2.55, 0);
      fp.add(smHat);

      [0.45, 0.68, 0.9].forEach(function (cx, idx) {
        var candle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.24 + idx * 0.05, 8),
          sockMat
        );
        candle.position.set(cx, 2.18, 0.1);
        fp.add(candle);
        var tip = new THREE.Mesh(
          new THREE.SphereGeometry(0.035, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xffe47a })
        );
        tip.position.set(cx, 2.34 + idx * 0.03, 0.1);
        fp.add(tip);
      });

      this.worldGroup.add(fp);

      // 2) Wooden Rocking Chair (angle 1.65)
      var rc = new THREE.Group();
      var rcAng = 1.82;
      rc.position.set(Math.sin(rcAng) * 5.2, 0, Math.cos(rcAng) * 5.2);
      rc.rotation.y = rcAng + Math.PI - 0.35;
      var chairWood = new THREE.MeshLambertMaterial({ color: 0x8f5228 });

      var seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.9), chairWood);
      seat.position.y = 0.68;
      rc.add(seat);
      var back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.15, 0.1), chairWood);
      back.position.set(0, 1.28, -0.42);
      back.rotation.x = -0.14;
      rc.add(back);
      [-0.4, 0.4].forEach(function (rx) {
        var runner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.25), chairWood);
        runner.position.set(rx, 0.06, 0);
        rc.add(runner);
        [-0.36, 0.36].forEach(function (rz) {
          var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), chairWood);
          leg.position.set(rx, 0.36, rz);
          rc.add(leg);
        });
      });
      this.worldGroup.add(rc);
      this.rockingChair = rc;

      // 3) Cozy Cream Armchair (angle -1.55)
      var ac = new THREE.Group();
      var acAng = -1.55;
      ac.position.set(Math.sin(acAng) * 5.25, 0, Math.cos(acAng) * 5.25);
      ac.rotation.y = acAng + Math.PI + 0.3;
      var creamCloth = new THREE.MeshLambertMaterial({ color: 0xf5e5d0 });

      var acSeat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.48, 1.25), creamCloth);
      acSeat.position.y = 0.42;
      ac.add(acSeat);
      var acBack = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.05, 0.3), creamCloth);
      acBack.position.set(0, 0.85, -0.5);
      ac.add(acBack);
      [-0.68, 0.68].forEach(function (ax) {
        var arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 1.25), creamCloth);
        arm.position.set(ax, 0.62, 0);
        ac.add(arm);
      });
      this.worldGroup.add(ac);

      // 4) Festive Wrapped Gifts around the base
      var giftSpecs = [
        { ang: -0.45, r: 2.35, w: 0.62, h: 0.48, d: 0.56, col: 0xd92638, rib: 0xf5c973 },
        { ang: 0.65, r: 2.42, w: 0.54, h: 0.42, d: 0.54, col: 0x2670d9, rib: 0xffffff },
        { ang: 3.1, r: 2.3, w: 0.66, h: 0.52, d: 0.58, col: 0xf5c973, rib: 0xd92638 },
        { ang: -2.4, r: 2.4, w: 0.52, h: 0.4, d: 0.52, col: 0x1e7d47, rib: 0xf5c973 },
      ];
      var self = this;
      giftSpecs.forEach(function (gs) {
        var gg = new THREE.Group();
        gg.position.set(Math.sin(gs.ang) * gs.r, 0.02, Math.cos(gs.ang) * gs.r);
        gg.rotation.y = gs.ang;
        var box = new THREE.Mesh(new THREE.BoxGeometry(gs.w, gs.h, gs.d), new THREE.MeshLambertMaterial({ color: gs.col }));
        box.position.y = gs.h * 0.5;
        gg.add(box);
        var rMat = new THREE.MeshLambertMaterial({ color: gs.rib });
        var r1 = new THREE.Mesh(new THREE.BoxGeometry(gs.w + 0.04, gs.h + 0.03, 0.08), rMat);
        r1.position.y = gs.h * 0.5;
        gg.add(r1);
        var r2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, gs.h + 0.03, gs.d + 0.04), rMat);
        r2.position.y = gs.h * 0.5;
        gg.add(r2);
        self.worldGroup.add(gg);
      });
    },

    buildIndoorSparkles: function () {
      var count = 90;
      var pos = new Float32Array(count * 3);
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2 * 3.7;
        var r = 1.2 + (i % 9) * 0.72;
        pos[i * 3] = Math.sin(a) * r;
        pos[i * 3 + 1] = 0.5 + ((i * 1.37) % 6.8);
        pos[i * 3 + 2] = Math.cos(a) * r;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      var mat = new THREE.PointsMaterial({
        color: 0xffe8a3,
        size: 0.1,
        transparent: true,
        opacity: 0.72,
      });
      this.snowParticles = new THREE.Points(geo, mat);
      this.worldGroup.add(this.snowParticles);
    },

    bindDragControls: function (domEl) {
      var self = this;
      domEl.addEventListener("pointerdown", function (ev) {
        self.dragActive = true;
        self.lastPtrX = ev.clientX;
        self.lastPtrY = ev.clientY;
      });
      window.addEventListener("pointermove", function (ev) {
        if (!self.dragActive || !self.running) return;
        var dx = ev.clientX - self.lastPtrX;
        var dy = ev.clientY - self.lastPtrY;
        self.lastPtrX = ev.clientX;
        self.lastPtrY = ev.clientY;
        self.userYawOffset += dx * 0.008;
        self.targetPitchOffset = Math.max(-0.45, Math.min(0.45, self.targetPitchOffset + dy * 0.004));
      });
      window.addEventListener("pointerup", function () {
        self.dragActive = false;
      });
    },

    toggleRotate: function () {
      this.autoRotate = !this.autoRotate;
      return this.autoRotate;
    },

    handleResize: function () {
      if (!this.container || !this.renderer || !this.camera) return;
      var w = this.container.clientWidth || window.innerWidth;
      var h = this.container.clientHeight || window.innerHeight;
      var aspect = w / Math.max(h, 1);
      var isPortrait = aspect < 0.9;
      this.camera.aspect = aspect;
      this.camera.fov = isPortrait ? 52 : 42;
      this.camera.position.set(0, isPortrait ? 6.4 : 5.6, isPortrait ? 15.8 : 13.4);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    },

    start: function () {
      if (!this.initialized) return;
      if (this.running) return;
      this.running = true;
      this.clock.getDelta();
      this.handleResize();
      this.animate();
    },

    pause: function () {
      this.running = false;
      if (this.frameHandle) {
        cancelAnimationFrame(this.frameHandle);
        this.frameHandle = null;
      }
    },

    animate: function () {
      if (!this.running) return;
      this.frameHandle = requestAnimationFrame(this.animate.bind(this));

      var dt = Math.min(this.clock.getDelta(), 0.05);
      this.elapsed += dt;

      // 1) Whole 3D scene rotating smoothly 360°!
      if (this.worldGroup) {
        if (this.autoRotate && !this.dragActive) {
          this.worldGroup.rotation.y += dt * 0.28;
        }
        this.worldGroup.rotation.y += this.userYawOffset * 0.12;
        this.userYawOffset *= 0.88;
        this.userPitchOffset = lerp(this.userPitchOffset, this.targetPitchOffset, 0.08);
        this.worldGroup.rotation.x = this.userPitchOffset * 0.35;
      }

      // 2) Animated Toy Christmas Train moving in a circle around the tree!
      var trackRadius = 3.25;
      this.trainAngle += dt * 0.65;
      for (var c = 0; c < this.trainCars.length; c++) {
        var car = this.trainCars[c];
        var ang = this.trainAngle + car.offset;
        car.mesh.position.set(Math.sin(ang) * trackRadius, 0.02, Math.cos(ang) * trackRadius);
        car.mesh.rotation.y = ang + Math.PI / 2;
      }

      // Spin candy wheels
      for (var wi = 0; wi < this.wheelMeshes.length; wi++) {
        this.wheelMeshes[wi].rotation.x += dt * 6.5;
      }

      // Steam puffs rising from locomotive chimney
      var chimneyAng = this.trainAngle + 0.09;
      var cx = Math.sin(chimneyAng) * trackRadius;
      var cz = Math.cos(chimneyAng) * trackRadius;
      for (var si = 0; si < this.steamPuffs.length; si++) {
        var puff = this.steamPuffs[si];
        puff.userData.life += dt * 0.85;
        if (puff.userData.life > 1) {
          puff.userData.life -= 1;
          puff.userData.originX = cx;
          puff.userData.originZ = cz;
        }
        var l = puff.userData.life;
        var ox = puff.userData.originX !== undefined ? puff.userData.originX : cx;
        var oz = puff.userData.originZ !== undefined ? puff.userData.originZ : cz;
        puff.position.set(ox, 0.86 + l * 1.15, oz);
        var sc = lerp(0.55, 1.75, l);
        puff.scale.setScalar(sc);
        puff.material.opacity = Math.sin(l * Math.PI) * 0.68;
      }

      // 3) Sway hanging name & wish ornaments gently
      for (var hi = 0; hi < this.hangingOrnaments.length; hi++) {
        var ho = this.hangingOrnaments[hi];
        ho.rotation.z = Math.sin(this.elapsed * 1.7 + ho.userData.phase) * 0.06;
      }

      // 4) Twinkle fairy lights & spin golden diamond topper
      for (var fi = 0; fi < this.fairyDots.length; fi++) {
        var dot = this.fairyDots[fi];
        var pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 3.4 + dot.userData.phase);
        dot.material.color.copy(dot.userData.baseColor).multiplyScalar(0.55 + pulse * 0.65);
      }
      if (this.topperGroup) {
        this.topperGroup.rotation.y = this.elapsed * 1.1;
        var ts = 1.0 + Math.sin(this.elapsed * 2.6) * 0.07;
        this.topperGroup.scale.setScalar(ts);
      }

      // 5) Flicker fireplace & rock chair
      for (var fli = 0; fli < this.flames.length; fli++) {
        var fl = this.flames[fli];
        fl.scale.y = 0.85 + Math.sin(this.elapsed * 11 + fl.userData.phase) * 0.24;
      }
      if (this.rockingChair) {
        this.rockingChair.rotation.x = Math.sin(this.elapsed * 1.6) * 0.07;
      }
      if (this.snowParticles) {
        this.snowParticles.rotation.y -= dt * 0.12;
      }

      this.renderer.render(this.scene, this.camera);
    },
  };

  window.ChristmasSecondGift = ChristmasSecondGift;
})();
