// Cena base: carrega os modelos de public/modelos. O jogo comeca daqui.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const MODELOS = [
  { arquivo: 'guri.glb', x: -0.7, z: 0.3 },
  { arquivo: 'bau.glb', x: 0.8, z: 0 },
];

const aviso = document.getElementById('aviso');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.append(renderer.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color('#9fc9e8');
cena.fog = new THREE.Fog('#9fc9e8', 12, 30);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 1.9, 4.6);
const controles = new OrbitControls(camera, renderer.domElement);
controles.target.set(0, 0.6, 0);
controles.maxPolarAngle = Math.PI / 2 - 0.05;
controles.minDistance = 2;
controles.maxDistance = 10;
controles.enableDamping = true;

cena.add(new THREE.HemisphereLight('#ffffff', '#6f8f55', 2));
const sol = new THREE.DirectionalLight('#fff3d6', 2.5);
sol.position.set(3, 6, 4);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.normalBias = 0.02;
cena.add(sol);

const chao = new THREE.Mesh(
  new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: '#7fae5a', roughness: 1 }),
);
chao.receiveShadow = true;
cena.add(chao);

function ajustarTela() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 65 : 45;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', ajustarTela);
ajustarTela();

const loader = new GLTFLoader();
Promise.all(
  MODELOS.map(async ({ arquivo, x, z }) => {
    const { scene } = await loader.loadAsync(`${import.meta.env.BASE_URL}modelos/${arquivo}`);
    scene.position.set(x, 0, z);
    scene.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true;
    });
    cena.add(scene);
  }),
).then(
  () => (aviso.textContent = 'Arraste para girar a câmera'),
  (erro) => {
    console.error(erro);
    aviso.textContent = 'Não consegui carregar os modelos.';
  },
);

renderer.setAnimationLoop(() => {
  controles.update();
  renderer.render(cena, camera);
});
