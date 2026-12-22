import * as THREE from 'three';
import './style.css';

const container = document.getElementById('game-container');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 30, 150);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

camera.position.set(0, 7, 12);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;

container.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0xffffff, 0x557744, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(10, 20, 10);
sun.castShadow = true;
scene.add(sun);

// Grass
const grass = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 300),
  new THREE.MeshStandardMaterial({ color: 0x43a047 })
);
grass.rotation.x = -Math.PI / 2;
grass.position.z = -100;
scene.add(grass);

// Road
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 300),
  new THREE.MeshStandardMaterial({ color: 0x333333 })
);
road.rotation.x = -Math.PI / 2;
road.position.y = 0.02;
road.position.z = -100;
scene.add(road);

// Road markings
for (let z = 10; z > -250; z -= 12) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.04, 5),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  line.position.set(0, 0.06, z);
  scene.add(line);
}

// Car
const car = new THREE.Group();

const body = new THREE.Mesh(
  new THREE.BoxGeometry(2, 0.7, 3.5),
  new THREE.MeshStandardMaterial({
    color: 0xff2222,
    roughness: 0.4
  })
);
body.position.y = 0.8;
car.add(body);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 0.8, 1.7),
  new THREE.MeshStandardMaterial({ color: 0x55ccff })
);
cabin.position.set(0, 1.5, -0.2);
car.add(cabin);

// Wheels
const wheels = [];

for (const x of [-1, 1]) {
  for (const z of [-1.1, 1.1]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.25, 16),
      new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.45, z);
    car.add(wheel);
    wheels.push(wheel);
  }
}

car.position.set(0, 0, 5);
scene.add(car);

// Controls
let steering = 0;
let speed = 0;
let accelerating = false;
let braking = false;

function button(id, down, up) {
  const el = document.getElementById(id);

  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    down();
  });

  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', up);
}

button('left', () => steering = -1, () => steering = 0);
button('right', () => steering = 1, () => steering = 0);
button('accelerate', () => accelerating = true, () => accelerating = false);
button('brake', () => braking = true, () => braking = false);

let nitro = false;
button('nitro', () => nitro = true, () => nitro = false);

let paused = false;

document.getElementById('pause').onclick = () => {
  paused = !paused;
  document.getElementById('pause').textContent =
    paused ? '▶ Resume' : 'Ⅱ Pause';
};

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (!paused) {
    if (accelerating) speed += delta * 12;
    else speed -= delta * 5;

    if (braking) speed -= delta * 18;
    if (nitro) speed += delta * 15;

    speed = THREE.MathUtils.clamp(speed, 0, 35);

    car.position.x += steering * delta * (4 + speed * 0.15);
    car.position.x = THREE.MathUtils.clamp(car.position.x, -4.5, 4.5);

    car.rotation.z = -steering * 0.12;
    wheels.forEach(w => w.rotation.x += speed * delta);

    camera.position.x += (car.position.x * 0.5 - camera.position.x) * 0.05;
    camera.lookAt(car.position.x * 0.3, 1, car.position.z - 8);

    document.getElementById('speed').textContent =
      Math.round(speed * 5) + ' km/h';
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
