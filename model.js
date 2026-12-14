/* Modelo 3D procedural do Massageador.
   Feito em código (sem arquivos externos) para a página carregar rápido. */
(function (root) {
  'use strict';

  function makeFabricTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var img = g.createImageData(128, 128);
    for (var y = 0; y < 128; y++) {
      for (var x = 0; x < 128; x++) {
        var weave = (((x >> 1) & 1) ^ ((y >> 1) & 1)) ? 38 : 0;
        var v = 120 + weave + Math.random() * 80;
        var o = (y * 128 + x) * 4;
        img.data[o] = img.data[o + 1] = img.data[o + 2] = v;
        img.data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function build(THREE) {
    var N = 220, RADIAL = 40, TAU = Math.PI * 2;
    var V3 = THREE.Vector3;

    /* ---------- curva central do corpo ---------- */
    var spine = new THREE.CatmullRomCurve3([
      new V3(-1.7, 0.16, 0), new V3(-0.9, -0.05, 0), new V3(0, -0.17, 0),
      new V3(0.9, -0.05, 0), new V3(1.7, 0.16, 0)
    ]);
    var frames = spine.computeFrenetFrames(N, false);

    // raio ao longo do corpo: pontas mais grossas, centro mais fino, pontas arredondadas
    function R(t) {
      var u = Math.abs(2 * t - 1);
      var body = 0.34 + (0.52 - 0.34) * Math.pow(u, 2.2);
      return body * Math.sqrt(Math.max(0, 1 - Math.pow(u, 10)));
    }

    /* ---------- materiais ---------- */
    var fabricTex = makeFabricTexture(THREE);
    var rubber = new THREE.MeshStandardMaterial({ color: 0x1c1d21, roughness: 0.5, metalness: 0.05 });
    var fabric = new THREE.MeshStandardMaterial({ color: 0x2e2f34, roughness: 0.96, metalness: 0, bumpMap: fabricTex, bumpScale: 1.2 });
    var copper = new THREE.MeshStandardMaterial({ color: 0xd2691e, roughness: 0.32, metalness: 0.75 });
    var gloss = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.22, metalness: 0.2 });
    var cushionMat = new THREE.MeshStandardMaterial({ color: 0x3b3c41, roughness: 0.98, metalness: 0, bumpMap: fabricTex, bumpScale: 1.4 });

    /* ---------- tubo de raio variável ---------- */
    function makeTube(curve, fr, n, i0, i1, radial, rFn, squash, uvu, mat) {
      var rows = i1 - i0 + 1, cols = radial + 1, i, j;
      var pos = new Float32Array(rows * cols * 3);
      var uv = new Float32Array(rows * cols * 2);
      var idx = [];
      var P = new V3();
      for (i = 0; i < rows; i++) {
        var k = i0 + i, t = k / n;
        curve.getPointAt(t, P);
        var r = rFn(t), nm = fr.normals[k], bn = fr.binormals[k];
        for (j = 0; j < cols; j++) {
          var a = j / radial * TAU, ca = Math.cos(a), sa = Math.sin(a) * squash;
          var o = (i * cols + j) * 3;
          pos[o] = P.x + r * (ca * nm.x + sa * bn.x);
          pos[o + 1] = P.y + r * (ca * nm.y + sa * bn.y);
          pos[o + 2] = P.z + r * (ca * nm.z + sa * bn.z);
          var u = (i * cols + j) * 2;
          uv[u] = t * uvu;
          uv[u + 1] = j / radial * uvu * 0.6;
        }
      }
      for (i = 0; i < rows - 1; i++) {
        for (j = 0; j < radial; j++) {
          var a0 = i * cols + j, b0 = (i + 1) * cols + j, c0 = b0 + 1, d0 = a0 + 1;
          idx.push(a0, d0, b0, b0, d0, c0);
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();

      // confere se as normais apontam para fora; se não, inverte a ordem dos triângulos
      var mid = (rows >> 1) * cols * 3, ref = fr.normals[i0 + (rows >> 1)];
      var nArr = geo.attributes.normal.array;
      if (nArr[mid] * ref.x + nArr[mid + 1] * ref.y + nArr[mid + 2] * ref.z < 0) {
        for (var q = 0; q < idx.length; q += 3) { var tmp = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = tmp; }
        geo.setIndex(idx);
        geo.computeVertexNormals();
      }
      // costura suave (primeira e última coluna iguais)
      var na = geo.attributes.normal, vv = new V3(), w = new V3();
      for (i = 0; i < rows; i++) {
        vv.fromBufferAttribute(na, i * cols);
        w.fromBufferAttribute(na, i * cols + radial);
        vv.add(w).normalize();
        na.setXYZ(i * cols, vv.x, vv.y, vv.z);
        na.setXYZ(i * cols + radial, vv.x, vv.y, vv.z);
      }
      na.needsUpdate = true;
      return new THREE.Mesh(geo, mat);
    }

    var iA = Math.round(N * 0.2), iB = Math.round(N * 0.8);
    var left = makeTube(spine, frames, N, 0, iA, RADIAL, R, 1, 10, fabric);
    var mid = makeTube(spine, frames, N, iA, iB, RADIAL, R, 1, 10, rubber);
    var right = makeTube(spine, frames, N, iB, N, RADIAL, R, 1, 10, fabric);

    /* ---------- nódulos de massagem ---------- */
    var rowsN = 14, around = 18, count = rowsN * around, n = 0;
    var inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), rubber, count);
    var m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), sc = new V3(0.046, 0.046, 0.04);
    var Z = new V3(0, 0, 1), P = new V3(), dir = new V3(), pp = new V3();
    for (var r = 0; r < rowsN; r++) {
      var k = Math.round((0.255 + 0.49 * (r / (rowsN - 1))) * N), t = k / N;
      spine.getPointAt(t, P);
      var rad = R(t), nm = frames.normals[k], bn = frames.binormals[k];
      for (var c = 0; c < around; c++) {
        var a = (c + (r % 2) * 0.5) / around * TAU;
        dir.set(0, 0, 0).addScaledVector(nm, Math.cos(a)).addScaledVector(bn, Math.sin(a)).normalize();
        pp.copy(P).addScaledVector(dir, rad * 0.985);
        q4.setFromUnitVectors(Z, dir);
        m4.compose(pp, q4, sc);
        inst.setMatrixAt(n++, m4);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.frustumCulled = false;

    /* ---------- anéis de cobre nas junções ---------- */
    function ring(k) {
      var t = k / N, p = spine.getPointAt(t), tan = spine.getTangentAt(t);
      var m = new THREE.Mesh(new THREE.TorusGeometry(R(t) + 0.004, 0.014, 12, 72), copper);
      m.position.copy(p);
      m.quaternion.setFromUnitVectors(Z, tan);
      return m;
    }

    /* ---------- painel de botões na ponta esquerda ---------- */
    function cyl(rad, h) { var g = new THREE.CylinderGeometry(rad, rad, h, 40); g.rotateX(Math.PI / 2); return g; }
    var panel = new THREE.Group();
    var plate = new THREE.Mesh(cyl(0.23, 0.08), gloss);
    var pill = new THREE.Mesh(cyl(0.17, 0.02), copper);
    pill.scale.x = 1.45; pill.position.z = 0.046;
    var b1 = new THREE.Mesh(cyl(0.062, 0.03), gloss), b2 = b1.clone();
    b1.position.set(-0.11, 0, 0.06); b2.position.set(0.11, 0, 0.06);
    var r1 = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 8, 32), copper), r2 = r1.clone();
    r1.position.copy(b1.position); r2.position.copy(b2.position);
    panel.add(plate, pill, b1, b2, r1, r2);
    var p0 = spine.getPointAt(0), t0 = spine.getTangentAt(0);
    panel.position.copy(p0).addScaledVector(t0, 0.042);
    panel.quaternion.setFromUnitVectors(Z, t0.clone().negate());

    /* ---------- peça de apoio (tecido macio) ---------- */
    var cSpine = new THREE.CatmullRomCurve3([
      new V3(-1.0, 0.05, 0), new V3(-0.45, -0.07, 0), new V3(0.45, -0.07, 0), new V3(1.0, 0.05, 0)
    ]);
    var CN = 100, cFrames = cSpine.computeFrenetFrames(CN, false);
    function RC(t) { var u = Math.abs(2 * t - 1); return 0.30 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 4))); }
    var cushionMesh = makeTube(cSpine, cFrames, CN, 0, CN, 32, RC, 0.78, 6, cushionMat);

    /* ---------- montagem ---------- */
    var body = new THREE.Group();
    body.add(left, mid, right, inst, ring(iA), ring(iB), panel);
    var cushion = new THREE.Group();
    cushion.add(cushionMesh);
    var base = new V3(0.5, -0.58, 0.62);
    cushion.position.copy(base);
    var group = new THREE.Group();
    group.add(body, cushion);
    return { group: group, cushion: cushion, cushionBase: base };
  }

  root.NPModel = { build: build };
})(window);