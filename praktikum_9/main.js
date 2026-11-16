import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = (id) => document.getElementById(id);
const container = $('sceneContainer');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a1020');
scene.fog = new THREE.Fog('#0a1020', 18, 34);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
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

const modelMeshes = [];
const originalMaterials = new Map();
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

new GLTFLoader().load('./grafkom2_studio.glb', (gltf) => {
  scene.add(gltf.scene);
  gltf.scene.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = !child.name.includes('Ground');
    child.receiveShadow = true;
  });
  const importedRoot = gltf.scene.getObjectByName('Model_Impor_PBR');
  if (importedRoot) importedRoot.traverse((child) => {
    if (child.isMesh) {
      if (child.geometry.attributes.uv && !child.geometry.attributes.uv2) {
        child.geometry.setAttribute('uv2', child.geometry.attributes.uv);
      }
      child.material = child.material.clone();
      child.material.aoMap = aoTexture;
      child.material.aoMapIntensity = 0.65;
      child.material.needsUpdate = true;
      modelMeshes.push(child);
      originalMaterials.set(child, child.material);
    }
  });
  $('statusBadge').innerHTML = '<span class="status-dot"></span> SCENE TERHUBUNG';
  $('assetStatus').textContent = `${modelMeshes.length} bagian model impor · GLB & PBR siap`;
  updateChannel();
}, undefined, (error) => {
  console.error('GLB gagal dimuat:', error);
  $('sceneError').hidden = false;
  $('sceneError').textContent = 'Aset 3D tidak dapat dimuat. Jalankan halaman melalui Live Server atau server lokal dan periksa berkas grafkom2_studio.glb.';
  $('statusBadge').textContent = 'ASET TIDAK TERBACA';
  $('assetStatus').textContent = 'GLB tidak terbaca';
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
}

function updateChannel() {
  const channel = $('channelSelect').value;
  for (const mesh of modelMeshes) {
    const base = originalMaterials.get(mesh);
    if (mesh.material !== base) mesh.material.dispose();
    if (channel === 'beauty') { mesh.material = base; continue; }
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
  resize();
}
$('resetButton').addEventListener('click', reset);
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
