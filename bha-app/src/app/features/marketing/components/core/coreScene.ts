import {
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  WebGLRenderer,
  type Object3D,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export type CoreScene = {
  setSpread: (value: number) => void;
  rotate: (direction: number) => void;
  zoom: (direction: number) => void;
  reset: () => void;
  dispose: () => void;
};

function disposeModel(model: Object3D) {
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) material.dispose();
  });
}

// Reflect the same long softboxes and orange rim light used in Blender.
// Bake the lighting once so orbiting the model doesn't render a second scene.
function studioLighting(renderer: WebGLRenderer) {
  const room = new Scene();
  const panel = new PlaneGeometry();
  function softbox(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    power: number,
    tint = 0xf3f5ff,
  ) {
    const material = new MeshBasicMaterial({ color: tint });
    material.color.multiplyScalar(power);
    const light = new Mesh(panel, material);
    light.position.set(x, y, z);
    light.scale.set(width, height, 1);
    light.lookAt(0, 0, 0);
    room.add(light);
  }
  softbox(-6, 5, -4, 4, 6, 3);
  softbox(-4, 5, -6, 1, 6, 2);
  softbox(-5, 0, 4, 0.6, 9, 8);
  softbox(4, 1, -5, 0.8, 9, 8);
  softbox(5, 3, 2, 1.8, 6, 3);
  softbox(-3, -4, 6, 4, 1, 3);
  softbox(2, -3, -5, 4, 1.5, 4, 0xff591a);
  const generator = new PMREMGenerator(renderer);
  const studio = generator.fromScene(room);
  generator.dispose();
  disposeModel(room);
  return studio;
}

export async function createCoreScene(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  data: ArrayBuffer,
  signal: AbortSignal,
): Promise<CoreScene> {
  const loader = new GLTFLoader();
  const { scene: model } = await loader.parseAsync(data, "");
  const crown = model.getObjectByName("Crown");
  const base = model.getObjectByName("Base");
  if (!crown || !base || signal.aborted) {
    disposeModel(model);
    throw new Error("Model unavailable");
  }

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(5.4, 4.5, 7);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 16;
  controls.update();

  const studio = studioLighting(renderer);
  scene.environment = studio.texture;
  const edge = new DirectionalLight(0xff722d, 2.4);
  edge.position.set(1, -1, -1);
  const key = new DirectionalLight(0xfffaff, 1.8);
  key.position.set(-3, 5, 3);
  const glow = new PointLight(0xff5712, 9, 4);
  scene.add(key, edge, glow, model);

  // Keep the glass bands luminous without a second transmission render pass.
  model.traverse((child) => {
    if (!(child instanceof Mesh) || !(child.material instanceof MeshPhysicalMaterial)) return;
    const material = child.material;
    if (!material.transmission) return;
    material.transmission = 0;
    material.metalness = 0.55;
    if (material.name !== "Obsidian") {
      material.color.set(0xff4b00);
      material.emissive.set(0xe33e01);
      material.emissiveIntensity = 0.8;
    }
  });

  // Only render in response to input or a resize. A still model costs no frames.
  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov =
      (2 * Math.atan(Math.tan(Math.PI / 9) / Math.min(1, camera.aspect)) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  controls.addEventListener("change", draw);
  resize();

  return {
    setSpread(value) {
      // At zero the machined plates meet the central light guide.
      const offset = (value - 60) * 0.0096;
      crown.position.y = 0.132 + offset;
      base.position.y = -0.132 - offset;
      draw();
    },
    rotate(direction) {
      controls.rotateLeft((direction * Math.PI) / 6);
      controls.update();
    },
    zoom(direction) {
      if (direction > 0) controls.dollyIn(0.85);
      else controls.dollyOut(0.85);
      controls.update();
    },
    reset() {
      controls.reset();
    },
    dispose() {
      observer.disconnect();
      controls.removeEventListener("change", draw);
      controls.dispose();
      disposeModel(model);
      studio.dispose();
      renderer.dispose();
    },
  };
}
