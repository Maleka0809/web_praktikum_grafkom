import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = (id) => document.getElementById(id);
$('statusBadge').textContent = 'MENYIAPKAN WEBGL...';
const container = $('sceneContainer');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b1020');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const perspective = new THREE.PerspectiveCamera(40, 1, 0.1, 2000);
const ortho = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 2000);
let camera = perspective;
let focus = new THREE.Vector3();
let radius = 10;
let viewDistance = 30;
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;

// Positions come from the Point and Area lights in the original .blend.
// A SpotLight approximates Blender's Area light in WebGL so it can cast shadows.
scene.add(new THREE.AmbientLight('#b9c7e7', 0.38));
const pointLight = new THREE.PointLight('#ffffff', 1200, 0, 2);
pointLight.position.set(-1.6973, 18.7688, -21.3827);
const areaApproximation = new THREE.SpotLight('#ffffff', 1200, 0, Math.PI / 3, 0.65, 2);
areaApproximation.position.set(5.3303, 35.8859, 23.2873);
areaApproximation.castShadow = true;
areaApproximation.shadow.mapSize.set(2048, 2048);
areaApproximation.shadow.bias = -0.0002;
areaApproximation.shadow.normalBias = 0.03;
scene.add(pointLight, areaApproximation, areaApproximation.target);

let rifle = null;
let knife = null;
let sourceGround = null;
let selectionBox = null;
const modelMeshes = [];
const sourceMaterials = new Map();

const uvCanvas = document.createElement('canvas');
uvCanvas.width = uvCanvas.height = 512;
const ctx = uvCanvas.getContext('2d');
for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
  ctx.fillStyle = (x + y) % 2 ? '#1d3552' : '#168fa7';
  ctx.fillRect(x * 64, y * 64, 64, 64);
  ctx.strokeStyle = '#d8fcff';
  ctx.strokeRect(x * 64 + 1, y * 64 + 1, 62, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`${x},${7 - y}`, x * 64 + 7, y * 64 + 20);
}
const uvTexture = new THREE.CanvasTexture(uvCanvas);
uvTexture.flipY = false;
uvTexture.colorSpace = THREE.SRGBColorSpace;

function showError(message) {
  $('statusBadge').textContent = 'ADEGAN GAGAL DIMUAT';
  $('sceneError').hidden = false;
  $('sceneError').textContent = message;
  $('sceneSource').textContent = 'Gagal memuat grafkom2.glb';
  $('assetStatus').textContent = 'Data model belum terbaca';
}

function updateFocal() {
  const focal = Number($('focalLength').value);
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  const horizontal = 2 * Math.atan(36 / (2 * focal));
  perspective.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontal / 2) * height / width));
  perspective.aspect = width / height;
  perspective.updateProjectionMatrix();
  $('focalValue').textContent = `${focal} mm`;
  $('hudFov').textContent = `${THREE.MathUtils.radToDeg(horizontal).toFixed(1)}° horizontal`;
  updateHud();
}

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  updateFocal();
  const halfHeight = radius * 1.4;
  ortho.left = -halfHeight * width / height;
  ortho.right = halfHeight * width / height;
  ortho.top = halfHeight;
  ortho.bottom = -halfHeight;
  ortho.updateProjectionMatrix();
}

function frameOriginalModels() {
  const box = new THREE.Box3().setFromObject(rifle).union(new THREE.Box3().setFromObject(knife));
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  if (sphere.isEmpty() || !Number.isFinite(sphere.radius)) throw new Error('Batas model GLB tidak valid.');
  focus.copy(sphere.center);
  radius = Math.max(sphere.radius, 1);
  resize();
  viewDistance = radius / Math.sin(THREE.MathUtils.degToRad(perspective.fov) / 2) * 1.18;
  for (const viewCamera of [perspective, ortho]) {
    viewCamera.near = Math.max(0.01, radius / 1000);
    viewCamera.far = Math.max(2000, radius * 50);
    viewCamera.updateProjectionMatrix();
  }
  controls.target.copy(focus);
  controls.minDistance = radius * 0.35;
  controls.maxDistance = radius * 15;
  areaApproximation.target.position.copy(focus);
  areaApproximation.target.updateMatrixWorld();
  setView('iso');
}

function displayOriginalScene(gltf) {
  try {
    const findSourceNode = (name) => gltf.scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name)) || gltf.scene.getObjectByName(name);
    rifle = findSourceNode('Cube.002');
    knife = findSourceNode('Object_2');
    sourceGround = findSourceNode('Plane.001');
    if (!rifle || !knife) {
      const loadedNames = [];
      gltf.scene.traverse((object) => { if (object.isMesh) loadedNames.push(object.name); });
      throw new Error(`Mesh sumber tidak ditemukan. Nama yang terbaca: ${loadedNames.join(', ')}`);
    }
    scene.add(gltf.scene); // Use the original transforms and geometry without replacement assets.
    for (const root of [rifle, knife]) root.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      modelMeshes.push(child);
      sourceMaterials.set(child, child.material);
    });
    if (sourceGround?.isMesh) {
      sourceGround.receiveShadow = true;
      sourceGround.material.side = THREE.DoubleSide;
    }
    frameOriginalModels();
    updateSceneVisibility();
    $('statusBadge').innerHTML = '<span class="status-dot"></span> MODEL BLENDER TERLIHAT';
    $('sceneSource').textContent = 'Isi grafkom2.blend · Cube.002 + Object_2 + Plane.001';
    $('assetStatus').textContent = `${modelMeshes.length} bagian geometri sumber · material dari GLB`;
  } catch (error) {
    console.error(error);
    showError(`Model GLB terbaca, tetapi adegan gagal disiapkan: ${error.message}`);
  }
}

function loadEmbeddedGLB() {
  try {
    const encoded = window.GRAFKOM2_GLB_BASE64;
    if (!encoded) throw new Error('modelData.js tidak ditemukan atau gagal dijalankan.');
    $('sceneSource').textContent = 'Membaca geometri dari grafkom2.glb...';
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    new GLTFLoader().parse(bytes.buffer, '', displayOriginalScene, (error) => {
      console.error('GLB parse error:', error);
      showError(`GLB gagal diproses: ${error?.message || String(error)}`);
    });
  } catch (error) {
    console.error('GLB decode error:', error);
    showError(`GLB gagal dibaca: ${error.message}`);
  }
}
setTimeout(loadEmbeddedGLB, 0);

function setView(view) {
  const elevation = Number($('cameraHeight').value);
  const positions = {
    iso: [0.65, elevation, 1],
    front: [0, elevation, 1],
    side: [1, elevation, 0],
    top: [0.001, 1, 0.001],
  };
  const direction = new THREE.Vector3(...positions[view]).normalize();
  camera.position.copy(focus).addScaledVector(direction, viewDistance);
  controls.target.copy(focus);
  controls.update();
  document.querySelectorAll('.view-button').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  updateHud();
}

function setCameraMode(mode) {
  const old = camera;
  camera = mode === 'orthographic' ? ortho : perspective;
  camera.position.copy(old.position);
  camera.quaternion.copy(old.quaternion);
  controls.object = camera;
  controls.update();
  resize();
  updateHud();
}

function updateHud() {
  const label = camera === perspective ? 'Perspective' : 'Orthographic';
  $('hudCamera').textContent = `${label} · ${$('focalLength').value} mm`;
  $('canvasCameraStatus').textContent = `Kamera ${label} · ${$('focalLength').value} mm`;
}

function updateLighting() {
  const preset = {
    studio: ['#ffffff', '#ffffff', 1.2],
    warm: ['#ffd0a0', '#ffbb8a', 1.1],
    neon: ['#79e7ff', '#ff8ce5', 1.15],
  }[$('lightPreset').value];
  pointLight.color.set(preset[0]);
  areaApproximation.color.set(preset[1]);
  pointLight.intensity = $('keyToggle').checked ? Number($('keyIntensity').value) * 300 : 0;
  areaApproximation.intensity = $('fillToggle').checked ? Number($('fillIntensity').value) * 600 : 0;
  renderer.toneMappingExposure = preset[2];
  $('keyValue').textContent = Number($('keyIntensity').value).toFixed(1);
  $('fillValue').textContent = Number($('fillIntensity').value).toFixed(1);
  const active = Number(pointLight.intensity > 0) + Number(areaApproximation.intensity > 0);
  $('hudLighting').textContent = `${active}/2 lampu sumber`;
  $('canvasLightingStatus').textContent = `Light + Area · ${active}/2 aktif`;
}

function updateChannel() {
  const channel = $('channelSelect').value;
  for (const mesh of modelMeshes) {
    const source = sourceMaterials.get(mesh);
    if (mesh.material !== source) mesh.material.dispose();
    if (channel === 'beauty') { mesh.material = source; continue; }
    if (channel === 'uv') {
      mesh.material = new THREE.MeshBasicMaterial({ map: uvTexture, side: THREE.DoubleSide });
    } else if (channel === 'wire') {
      mesh.material = new THREE.MeshBasicMaterial({ color: '#67e8f9', wireframe: true, side: THREE.DoubleSide });
    } else if (channel === 'baseColor') {
      mesh.material = new THREE.MeshBasicMaterial({ map: source.map, color: source.map ? '#ffffff' : source.color, side: source.side });
    } else {
      const value = THREE.MathUtils.clamp(source[channel] ?? 0, 0, 1);
      mesh.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(value, value, value), side: source.side });
    }
  }
  $('renderInfo').textContent = channel === 'beauty' ? 'WEBGL · MATERIAL SUMBER' : `INSPEKSI · ${channel.toUpperCase()}`;
}

function updateSceneVisibility() {
  if (rifle) rifle.visible = $('rifleToggle').checked;
  if (knife) knife.visible = $('knifeToggle').checked;
  if (sourceGround) sourceGround.visible = $('groundToggle').checked;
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
    $('selectionInfo').textContent = 'Pilih model untuk melihat informasi geometri sumber.';
    return;
  }
  selectionBox = new THREE.BoxHelper(root, 0xa78bfa);
  selectionBox.userData.source = root;
  scene.add(selectionBox);
  $('selectionInfo').textContent = root === rifle
    ? 'Cube.002 · 2.549 titik sudut · 2.338 bidang · UVMap · 5 material'
    : 'Object_2 · 1.294 titik sudut · 2.144 bidang · UVMap · 3 material';
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerStart = null;
renderer.domElement.addEventListener('pointerdown', (event) => { pointerStart = [event.clientX, event.clientY]; });
renderer.domElement.addEventListener('pointerup', (event) => {
  if (!pointerStart || Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 5) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects([rifle, knife].filter((root) => root?.visible), true)[0];
  let root = hit?.object || null;
  while (root && root !== rifle && root !== knife) root = root.parent;
  selectModel(root);
});

document.querySelectorAll('.view-button').forEach((button) => button.addEventListener('click', () => setView(button.dataset.view)));
$('cameraMode').addEventListener('change', (event) => setCameraMode(event.target.value));
$('focalLength').addEventListener('input', updateFocal);
$('cameraHeight').addEventListener('input', (event) => {
  $('heightValue').textContent = `${Number(event.target.value).toFixed(2)}×`;
  if (rifle && knife) setView(document.querySelector('.view-button.active')?.dataset.view || 'iso');
});
$('lightPreset').addEventListener('change', updateLighting);
for (const id of ['keyToggle', 'fillToggle', 'keyIntensity', 'fillIntensity']) $(id).addEventListener('input', updateLighting);
$('channelSelect').addEventListener('change', updateChannel);
for (const id of ['rifleToggle', 'knifeToggle', 'groundToggle']) $(id).addEventListener('change', updateSceneVisibility);
let autoOrbit = false;
$('orbitButton').addEventListener('click', () => {
  controls.autoRotate = autoOrbit = !autoOrbit;
  $('orbitButton').textContent = autoOrbit ? 'Ⅱ Hentikan kamera' : '▶ Putar kamera';
});
function reset() {
  controls.autoRotate = autoOrbit = false;
  $('orbitButton').textContent = '▶ Putar kamera';
  $('cameraMode').value = 'perspective';
  $('focalLength').value = '50';
  $('cameraHeight').value = '0.45';
  $('heightValue').textContent = '0.45×';
  $('lightPreset').value = 'studio';
  $('channelSelect').value = 'beauty';
  for (const id of ['rifleToggle', 'knifeToggle', 'groundToggle', 'keyToggle', 'fillToggle']) $(id).checked = true;
  $('keyIntensity').value = 4;
  $('fillIntensity').value = 2;
  camera = perspective;
  controls.object = camera;
  updateFocal();
  if (rifle && knife) setView('iso');
  updateLighting();
  updateChannel();
  updateSceneVisibility();
  selectModel(null);
}
$('resetButton').addEventListener('click', reset);
$('captureButton').addEventListener('click', () => {
  renderer.render(scene, camera);
  const link = document.createElement('a');
  link.download = 'grafkom2-canvas.png';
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
