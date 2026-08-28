import * as THREE from "three";

const canvas = document.querySelector("#space-scene");
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

camera.position.set(0.4, 1.2, 7.2);

const group = new THREE.Group();
group.position.set(2.25, -0.1, 0);
scene.add(group);

const chrome = new THREE.MeshPhysicalMaterial({
  color: 0xe9f1f7,
  metalness: 0.92,
  roughness: 0.17,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
});

const darkMetal = new THREE.MeshPhysicalMaterial({
  color: 0x151b24,
  metalness: 0.8,
  roughness: 0.2,
  clearcoat: 0.8,
});

const red = new THREE.MeshPhysicalMaterial({
  color: 0xff4f5f,
  metalness: 0.55,
  roughness: 0.18,
  clearcoat: 1,
});

const rocketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 3.55, 48), chrome);
rocketBody.rotation.z = -0.16;
group.add(rocketBody);

const nose = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.78, 48), chrome);
nose.position.y = 2.16;
nose.rotation.z = -0.16;
group.add(nose);

const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.34, 0.38, 48), darkMetal);
engine.position.y = -1.96;
engine.rotation.z = -0.16;
group.add(engine);

for (const side of [-1, 1]) {
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.34), red);
  fin.position.set(side * 0.45, -1.48, 0);
  fin.rotation.set(0, 0, side * 0.42 - 0.16);
  group.add(fin);
}

const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.49, 0.16, 48), red);
stripe.position.y = 0.6;
stripe.rotation.z = -0.16;
group.add(stripe);

const flame = new THREE.Mesh(
  new THREE.ConeGeometry(0.34, 1.28, 40),
  new THREE.MeshBasicMaterial({ color: 0x70f1b4, transparent: true, opacity: 0.75 })
);
flame.position.y = -2.8;
flame.rotation.x = Math.PI;
flame.rotation.z = -0.16;
group.add(flame);

const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0x58c7ff, transparent: true, opacity: 0.22 });
for (let i = 0; i < 4; i += 1) {
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.45 + i * 0.42, 0.006, 8, 160), orbitMaterial);
  orbit.rotation.set(1.1 + i * 0.16, 0.2, i * 0.72);
  group.add(orbit);
}

const satelliteMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  emissive: 0x58c7ff,
  emissiveIntensity: 0.35,
  metalness: 0.7,
  roughness: 0.24,
});

const satellites = [];
for (let i = 0; i < 18; i += 1) {
  const sat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.2), satelliteMaterial);
  sat.userData = {
    radius: 2.45 + (i % 4) * 0.42,
    speed: 0.22 + (i % 5) * 0.035,
    offset: (Math.PI * 2 * i) / 18,
    tilt: 0.56 + (i % 4) * 0.22,
  };
  satellites.push(sat);
  group.add(sat);
}

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 850; i += 1) {
  starPositions.push((Math.random() - 0.5) * 34, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 18);
}
starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({ color: 0xffffff, size: 0.018, transparent: true, opacity: 0.74 })
);
scene.add(stars);

scene.add(new THREE.AmbientLight(0x8fb7ff, 0.7));

const key = new THREE.DirectionalLight(0xffffff, 2.8);
key.position.set(2.4, 3.8, 4.2);
scene.add(key);

const rim = new THREE.PointLight(0x58c7ff, 72, 14);
rim.position.set(-3.6, 1.2, 2.5);
scene.add(rim);

const clock = new THREE.Clock();

function animate() {
  const elapsed = clock.getElapsedTime();
  group.rotation.y = Math.sin(elapsed * 0.28) * 0.18;
  group.rotation.x = Math.sin(elapsed * 0.2) * 0.04;
  flame.scale.setScalar(1 + Math.sin(elapsed * 11) * 0.08);
  stars.rotation.y = elapsed * 0.012;

  satellites.forEach((sat) => {
    const angle = elapsed * sat.userData.speed + sat.userData.offset;
    const radius = sat.userData.radius;
    sat.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * Math.sin(sat.userData.tilt),
      Math.sin(angle) * radius * Math.cos(sat.userData.tilt)
    );
    sat.rotation.set(angle, angle * 0.4, angle * 0.7);
  });

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);

  if (width < 860) {
    group.position.set(0, -1.2, 0);
    camera.position.set(0, 1.1, 8.3);
  } else {
    group.position.set(2.25, -0.1, 0);
    camera.position.set(0.4, 1.2, 7.2);
  }
}

window.addEventListener("resize", resize);
resize();
animate();
