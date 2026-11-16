import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = (id) => document.getElementById(id);
const container = $('sceneContainer');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a1020');
scene.fog = new THREE.Fog('#0a1020', 18, 34);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const perspective = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
const ortho = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 100);
let camera = perspective;
const target = new THREE.Vector3(0, 0.95, 0);
const defaultPosition = new THREE.Vector3(8.4, 8.1, 12.8);
camera.position.copy(defaultPosition);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(target);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 5;
controls.maxDistance = 27;
controls.update();

const ambient = new THREE.HemisphereLight('#b8ddff', '#15172d', 0.65);
scene.add(ambient);
const lights = {
  key: new THREE.DirectionalLight('#ffdfc4', 4),
  fill: new THREE.DirectionalLight('#92dfff', 2),
  rim: new THREE.DirectionalLight('#66d9ff', 3),
};
lights.key.position.set(-3, 8, 4);
lights.fill.position.set(5, 5, 2);
lights.rim.position.set(0, 7, -5);
for (const light of Object.values(lights)) {
  light.target.position.copy(target);
  scene.add(light, light.target);
}
lights.key.castShadow = true;
lights.key.shadow.mapSize.set(2048, 2048);
lights.key.shadow.camera.left = -10;
lights.key.shadow.camera.right = 10;
lights.key.shadow.camera.top = 10;
lights.key.shadow.camera.bottom = -10;
lights.key.shadow.bias = -0.0003;
lights.key.shadow.normalBias = 0.035;

// The supplied GLB contains the two original meshes and a very large plane.
// Build the display supports in WebGL, then fit the original meshes to them.
const stage = new THREE.Group();
scene.add(stage);
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: '#14223a', roughness: 0.78, metalness: 0.15 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
stage.add(ground);
for (const x of [-2.5, 2.5]) {
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(2, 2, 0.28, 96),
    new THREE.MeshStandardMaterial({ color: '#24364f', roughness: 0.35, metalness: 0.55 })
  );
  pedestal.position.set(x, 0.14, 0);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  stage.add(pedestal);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.88, 0.026, 12, 96),
    new THREE.MeshStandardMaterial({ color: '#1bd1e9', emissive: '#0c6472', emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.4 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.30, 0);
  stage.add(ring);
}

const lightHelpers = new THREE.Group();
for (const [name, light] of Object.entries(lights)) {
  const color = { key: '#ffcf9e', fill: '#86d8ff', rim: '#56e7ff' }[name];
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 12, 8),
    new THREE.MeshBasicMaterial({ color, depthTest: false })
  );
  marker.position.copy(light.position);
  const path = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([light.position, target]),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.65, depthTest: false })
  );
  lightHelpers.add(marker, path);
}
lightHelpers.visible = false;
scene.add(lightHelpers);

const modelMeshes = [];
const allModelMeshes = [];
const originalMaterials = new Map();
let importedScene = null;
let rifleRoot = null;
let knifeRoot = null;
let selectionBox = null;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const textureLoader = new THREE.TextureLoader();
const aoTexture = textureLoader.load('./assets/ambient_occlusion.png');
aoTexture.flipY = false;
aoTexture.colorSpace = THREE.NoColorSpace;
const inspectTextures = Object.fromEntries([
  ['roughness', 'roughness.png'],
  ['metalness', 'metallic.png'],
  ['normal', 'normal.png'],
].map(([name, filename]) => {
  const texture = textureLoader.load('./assets/' + filename);
  texture.flipY = false;
  texture.colorSpace = THREE.NoColorSpace;
  return [name, texture];
}));
const uvCanvas = document.createElement('canvas');
uvCanvas.width = uvCanvas.height = 512;
const uvContext = uvCanvas.getContext('2d');
for (let row = 0; row < 8; row++) {
  for (let col = 0; col < 8; col++) {
    uvContext.fillStyle = (row + col) % 2 ? '#20395c' : '#16a7b9';
    uvContext.fillRect(col * 64, row * 64, 64, 64);
    uvContext.strokeStyle = '#d5fcff';
    uvContext.strokeRect(col * 64 + 1, row * 64 + 1, 62, 62);
    uvContext.fillStyle = '#ffffff';
    uvContext.font = 'bold 13px monospace';
    uvContext.fillText(`${col},${7 - row}`, col * 64 + 7, row * 64 + 20);
  }
}
const uvTexture = new THREE.CanvasTexture(uvCanvas);
uvTexture.flipY = false;
uvTexture.colorSpace = THREE.SRGBColorSpace;

function fitModel(root, x) {
  root.updateWorldMatrix(true, true);
  const sourceBox = new THREE.Box3().setFromObject(root);
  const size = sourceBox.getSize(new THREE.Vector3());
  const holder = new THREE.Group();
  gltfScene.add(holder);
  holder.attach(root);
  holder.scale.setScalar(4.6 / Math.max(size.x, size.y, size.z));
  holder.updateMatrixWorld(true);
  const fittedBox = new THREE.Box3().setFromObject(holder);
  const center = fittedBox.getCenter(new THREE.Vector3());
  holder.position.add(new THREE.Vector3(x - center.x, 0.66 - fittedBox.min.y, -center.z));
  holder.updateMatrixWorld(true);
  return holder;
}

let gltfScene = null;
new GLTFLoader().load('./grafkom2.glb?v=6448300', (gltf) => {
  importedScene = gltf.scene;
  gltfScene = importedScene;
  scene.add(importedScene);
  gltf.scene.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = !child.name.includes('Ground');
    child.receiveShadow = true;
  });
  const sourceRifle = gltf.scene.getObjectByName('Cube.002');
  const sourceKnife = gltf.scene.getObjectByName('Object_2');
  const sourceGround = gltf.scene.getObjectByName('Plane.001');
  if (!sourceRifle || !sourceKnife) throw new Error('Mesh senapan atau pisau tidak ditemukan dalam grafkom2.glb.');
  if (sourceGround) sourceGround.visible = false;
  rifleRoot = fitModel(sourceRifle, -2.5);
  knifeRoot = fitModel(sourceKnife, 2.5);
  rifleRoot.name = 'Model_Sendiri_UV';
  knifeRoot.name = 'Model_Impor_PBR';
  for (const root of [rifleRoot, knifeRoot]) root?.traverse((child) => {
    if (child.isMesh) {
      allModelMeshes.push(child);
      originalMaterials.set(child, child.material);
    }
  });
  const importedRoot = knifeRoot;
  if (importedRoot) importedRoot.traverse((child) => {
    if (child.isMesh) {
      if (child.geometry.attributes.uv && !child.geometry.attributes.uv2) {
        child.geometry.setAttribute('uv2', child.geometry.attributes.uv);
      }
      child.material = child.material.clone();
      child.material.roughnessMap = inspectTextures.roughness;
      child.material.metalnessMap = inspectTextures.metalness;
      child.material.normalMap = inspectTextures.normal;
      child.material.aoMap = aoTexture;
      child.material.aoMapIntensity = 0.65;
      child.material.roughness = child.material.name === 'Material.003' ? 0.85 : 1;
      child.material.metalness = child.material.name === 'Material.003' ? 0 : 1;
      child.material.normalScale.set(0.35, 0.35);
      child.material.needsUpdate = true;
      modelMeshes.push(child);
      originalMaterials.set(child, child.material);
    }
  });
  updateSceneVisibility();
  $('statusBadge').innerHTML = '<span class="status-dot"></span> MESH BLENDER AKTIF';
  $('sceneSource').textContent = 'grafkom2.glb (file Anda) → senapan + pisau · mesh 3D aktif';
  $('assetStatus').textContent = `2 mesh sumber · ${modelMeshes.length} bagian PBR pisau · GLB aktif`;
  updateChannel();
}, (event) => {
  if (event.lengthComputable) $('sceneSource').textContent = `Memuat mesh 3D · ${Math.round(event.loaded / event.total * 100)}%`;
}, (error) => {
  console.error('GLB gagal dimuat:', error);
  $('sceneError').hidden = false;
  $('sceneError').textContent = 'Aset 3D tidak dapat dimuat. Jalankan halaman melalui server lokal dan periksa grafkom2.glb.';
  $('statusBadge').textContent = 'ASET TIDAK TERBACA';
  $('assetStatus').textContent = 'GLB tidak terbaca';
  $('sceneSource').textContent = 'Gagal memuat mesh Blender';
});

function updateSceneVisibility() {
  if (rifleRoot) rifleRoot.visible = $('rifleToggle').checked;
  if (knifeRoot) knifeRoot.visible = $('knifeToggle').checked;
  stage.visible = $('groundToggle').checked;
  lightHelpers.visible = $('lightHelperToggle').checked;
  if (selectionBox) selectionBox.visible = selectionBox.userData.source?.visible !== false;
}

function selectModel(root) {
  if (selectionBox) {
    scene.remove(selectionBox);
    selectionBox.geometry.dispose();
    selectionBox.material.dispose();
    selectionBox = null;
  }
  if (!root) {
    $('selectionInfo').textContent = 'Klik senapan atau pisau untuk melihat detail mesh dan material.';
    return;
  }
  selectionBox = new THREE.BoxHelper(root, 0xa78bfa);
  selectionBox.userData.source = root;
  scene.add(selectionBox);
  $('selectionInfo').textContent = root === rifleRoot
    ? 'SENAPAN · 2.549 vertex · 2.338 face · UVMap · 5 material bertekstur'
    : 'PISAU · 1.294 vertex · 2.144 face · UVMap · Albedo / Roughness / Metallic / Normal / AO';
}

let pointerStart = null;
renderer.domElement.addEventListener('pointerdown', (event) => {
  pointerStart = [event.clientX, event.clientY];
});
renderer.domElement.addEventListener('pointerup', (event) => {
  if (!pointerStart || Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 5) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const objects = [rifleRoot, knifeRoot].filter((root) => root?.visible);
  const hit = raycaster.intersectObjects(objects, true)[0];
  let root = hit?.object || null;
  while (root && root !== rifleRoot && root !== knifeRoot) root = root.parent;
  selectModel(root);
});

function setCameraMode(mode) {
  const previous = camera;
  camera = mode === 'orthographic' ? ortho : perspective;
  camera.position.copy(previous.position);
  camera.quaternion.copy(previous.quaternion);
  controls.object = camera;
  controls.update();
  resize();
  updateHud();
}

function setView(view) {
  const height = Number($('cameraHeight').value);
  const positions = {
    iso: [8.4, height, 12.8],
    front: [0, height, 16],
    side: [16, height, 0],
    top: [0.01, 17, 0.01],
  };
  camera.position.set(...positions[view]);
  controls.target.copy(target);
  controls.update();
  document.querySelectorAll('.view-button').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  updateHud();
}

function updateFocal() {
  const focal = Number($('focalLength').value);
  const horizontalFov = 2 * Math.atan(36 / (2 * focal));
  const aspect = Math.max(container.clientWidth / Math.max(container.clientHeight, 1), 0.1);
  perspective.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontalFov / 2) / aspect));
  perspective.updateProjectionMatrix();
  $('focalValue').textContent = `${focal} mm`;
  $('hudFov').textContent = `${THREE.MathUtils.radToDeg(horizontalFov).toFixed(1)}° horizontal`;
  updateHud();
}

function updateLighting() {
  const presets = {
    studio: { key: '#ffdfc4', fill: '#92dfff', rim: '#66d9ff', exposure: 1.25 },
    warm: { key: '#ffad5c', fill: '#a9bdff', rim: '#ff784f', exposure: 1.18 },
    neon: { key: '#56e7ff', fill: '#9c8cff', rim: '#ff4cbe', exposure: 1.13 },
  };
  const preset = presets[$('lightPreset').value];
  renderer.toneMappingExposure = preset.exposure;
  let active = 0;
  for (const name of ['key', 'fill', 'rim']) {
    lights[name].color.set(preset[name]);
    lights[name].intensity = $(name + 'Toggle').checked ? Number($(name + 'Intensity').value) : 0;
    if (lights[name].intensity) active++;
    $(name + 'Value').textContent = Number($(name + 'Intensity').value).toFixed(1);
  }
  $('hudLighting').textContent = `${active}/3 lights · ${$('lightPreset').selectedOptions[0].text}`;
  $('canvasLightingStatus').textContent = `${active}/3 lampu · ${$('lightPreset').selectedOptions[0].text}`;
}

function updateChannel() {
  const channel = $('channelSelect').value;
  for (const mesh of allModelMeshes) {
    const base = originalMaterials.get(mesh);
    if (mesh.material !== base) mesh.material.dispose();
    if (channel === 'beauty') { mesh.material = base; continue; }
    if (channel === 'uv') {
      mesh.material = new THREE.MeshBasicMaterial({ map: uvTexture, side: THREE.DoubleSide });
      continue;
    }
    if (channel === 'wire') {
      mesh.material = new THREE.MeshBasicMaterial({ color: rifleRoot?.getObjectById(mesh.id) ? '#ffc580' : '#73e7ff', wireframe: true, side: THREE.DoubleSide });
      continue;
    }
    if (!modelMeshes.includes(mesh)) { mesh.material = base; continue; }
    const map = {
      baseColor: base.map,
      roughness: inspectTextures.roughness,
      metalness: inspectTextures.metalness,
      normal: inspectTextures.normal,
      ao: base.aoMap,
    }[channel];
    mesh.material = new THREE.MeshBasicMaterial({ map: map || null, color: map ? '#ffffff' : '#64748b', side: base.side });
  }
  $('renderInfo').textContent = channel === 'beauty' ? 'WEBGL · PBR' : `CHANNEL · ${channel.toUpperCase()}`;
}

function updateHud() {
  $('hudCamera').textContent = `${camera === perspective ? 'Perspective' : 'Orthographic'} · ${$('focalLength').value} mm`;
  $('canvasCameraStatus').textContent = `Kamera ${camera === perspective ? 'perspektif' : 'ortografik'} · ${$('focalLength').value} mm`;
}

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  updateFocal();
  const aspect = width / height;
  const extent = 5.8;
  ortho.left = -extent * aspect;
  ortho.right = extent * aspect;
  ortho.top = extent;
  ortho.bottom = -extent;
  ortho.updateProjectionMatrix();
}

document.querySelectorAll('.view-button').forEach((button) => button.addEventListener('click', () => setView(button.dataset.view)));
$('cameraMode').addEventListener('change', (event) => setCameraMode(event.target.value));
$('focalLength').addEventListener('input', updateFocal);
$('cameraHeight').addEventListener('input', (event) => {
  $('heightValue').textContent = Number(event.target.value).toFixed(1);
  const radius = Math.hypot(camera.position.x, camera.position.z);
  camera.position.y = Number(event.target.value);
  if (radius < 0.1) camera.position.y = Math.max(6, Number(event.target.value));
  controls.update();
});
$('lightPreset').addEventListener('change', updateLighting);
for (const name of ['key', 'fill', 'rim']) {
  $(name + 'Toggle').addEventListener('change', updateLighting);
  $(name + 'Intensity').addEventListener('input', updateLighting);
}
$('channelSelect').addEventListener('change', updateChannel);
for (const id of ['rifleToggle', 'knifeToggle', 'groundToggle', 'lightHelperToggle']) {
  $(id).addEventListener('change', updateSceneVisibility);
}
let autoOrbit = false;
$('orbitButton').addEventListener('click', () => {
  autoOrbit = !autoOrbit;
  controls.autoRotate = autoOrbit;
  controls.autoRotateSpeed = 1.1;
  $('orbitButton').textContent = autoOrbit ? 'Ⅱ Hentikan kamera' : '▶ Putar kamera';
});
function reset() {
  controls.autoRotate = autoOrbit = false;
  $('orbitButton').textContent = '▶ Putar kamera';
  $('cameraMode').value = 'perspective';
  $('focalLength').value = '50';
  $('cameraHeight').value = '8.1';
  $('heightValue').textContent = '8.1';
  $('lightPreset').value = 'studio';
  $('channelSelect').value = 'beauty';
  for (const id of ['rifleToggle', 'knifeToggle', 'groundToggle']) $(id).checked = true;
  $('lightHelperToggle').checked = false;
  for (const [name, value] of Object.entries({ key: 4, fill: 2, rim: 3 })) {
    $(name + 'Toggle').checked = true;
    $(name + 'Intensity').value = value;
  }
  camera = perspective;
  controls.object = perspective;
  camera.position.copy(defaultPosition);
  controls.target.copy(target);
  controls.update();
  setView('iso');
  updateLighting();
  updateChannel();
  updateSceneVisibility();
  selectModel(null);
  resize();
}
$('resetButton').addEventListener('click', reset);
$('captureButton').addEventListener('click', () => {
  renderer.render(scene, camera);
  const link = document.createElement('a');
  link.download = 'praktikum-09-canvas-3d.png';
  link.href = renderer.domElement.toDataURL('image/png');
  link.click();
});
window.addEventListener('keydown', (event) => {
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if ('1234'.includes(event.key)) setView(['iso', 'front', 'side', 'top'][Number(event.key) - 1]);
  if (event.key.toLowerCase() === 'c') { $('cameraMode').value = camera === perspective ? 'orthographic' : 'perspective'; setCameraMode($('cameraMode').value); }
  if (event.key.toLowerCase() === 'l') $('orbitButton').click();
  if (event.key.toLowerCase() === 'r') reset();
});
new ResizeObserver(resize).observe(container);
resize();
updateLighting();
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
