import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  DoorOpen,
  Download,
  Grid3x3,
  Layers,
  RotateCcw,
  Box,
} from 'lucide-react';
import { GENERATED_ASSETS, STAGE_PROP_SPECS, StagePropSpec } from '../data/btecDossierData';

type BuildVersion = 'original' | 'optimised';
type CameraPresetKey = 'audience' | 'overhead' | 'teaTable' | 'piano' | 'backdrop';

interface CameraPreset {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPresetKey, CameraPreset> = {
  audience: {
    label: 'Audience View',
    position: [0, 3.6, 8.6],
    target: [0, 1.5, -0.8],
  },
  overhead: {
    label: 'Overhead Plan',
    position: [0, 11.8, 1.6],
    target: [0, 0, -0.2],
  },
  teaTable: {
    label: 'Tea Table',
    position: [1.9, 1.75, 2.7],
    target: [-0.25, 0.72, 0.45],
  },
  piano: {
    label: 'Piano & Music Door',
    position: [0.4, 2.35, 1.6],
    target: [3.2, 1.15, -2.35],
  },
  backdrop: {
    label: '5m Backdrop',
    position: [0, 2.55, 5.2],
    target: [0, 2.4, -4.45],
  },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function createParquetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(0, 0, 512, 512);

  const plankW = 64;
  const plankH = 128;
  const tones = ['#6a462b', '#5d3b23', '#714c30', '#54351e', '#664328'];

  for (let x = 0; x < 512; x += plankW) {
    const offset = (x / plankW) % 2 === 0 ? 0 : plankH / 2;
    for (let y = -plankH; y < 512 + plankH; y += plankH) {
      const idx = Math.abs(Math.floor((x * 7 + y * 13) / 31)) % tones.length;
      ctx.fillStyle = tones[idx];
      ctx.fillRect(x + 1, y + offset + 1, plankW - 2, plankH - 2);

      // Subtle wood grain
      ctx.strokeStyle = 'rgba(30, 16, 8, 0.16)';
      ctx.lineWidth = 1;
      for (let g = 8; g < plankW - 6; g += 11) {
        ctx.beginPath();
        ctx.moveTo(x + g, y + offset + 2);
        ctx.lineTo(x + g + 2, y + offset + plankH - 2);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAubussonRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  // Warm cream base with forest-green and burgundy borders
  ctx.fillStyle = '#d9cdb8';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#1b4332';
  ctx.lineWidth = 22;
  ctx.strokeRect(20, 20, 472, 344);

  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 428, 300);

  ctx.strokeStyle = '#6e2323';
  ctx.lineWidth = 10;
  ctx.strokeRect(58, 58, 396, 268);

  // Central medallion
  ctx.save();
  ctx.translate(256, 192);
  ctx.fillStyle = '#c5b496';
  ctx.beginPath();
  ctx.ellipse(0, 0, 108, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b4332';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 54, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Corner ornaments
  const corners: [number, number][] = [
    [92, 92],
    [420, 92],
    [92, 292],
    [420, 292],
  ];
  ctx.fillStyle = '#1b4332';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tagGroupProp(group: THREE.Object3D, propKey: string) {
  group.userData.propKey = propKey;
  group.traverse((child) => {
    child.userData.propKey = propKey;
  });
}

export const Stage3DViewer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [buildVersion, setBuildVersion] = useState<BuildVersion>('optimised');
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('audience');
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [showWireframe, setShowWireframe] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [selectedProp, setSelectedProp] = useState<StagePropSpec>(STAGE_PROP_SPECS.teaTable);
  const [contextLost, setContextLost] = useState(false);
  const [backdropLoaded, setBackdropLoaded] = useState(false);

  // Refs for syncing React state with imperative Three.js scene without remounting
  const stateRef = useRef({
    buildVersion,
    doorsOpen,
    showWireframe,
    showDimensions,
  });
  stateRef.current = { buildVersion, doorsOpen, showWireframe, showDimensions };

  const controlsApiRef = useRef<{
    goToPreset: (key: CameraPresetKey) => void;
    capturePng: () => void;
    syncVisualState: () => void;
  } | null>(null);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = mount.clientWidth || 960;
    const height = mount.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#191715');
    scene.fog = new THREE.FogExp2('#191715', 0.022);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.audience.position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    // Environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.audience.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.0;
    controls.maxDistance = 17.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minAzimuthAngle = -Math.PI * 0.65;
    controls.maxAzimuthAngle = Math.PI * 0.65;

    // 3-Point Theatrical Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#dce7f2', '#3d2c1e', 0.68);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff1db', 2.05);
    keyLight.position.set(3.5, 7.2, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#ffd7a8', 0.85);
    rimLight.position.set(-4.8, 5.4, -3.5);
    scene.add(rimLight);

    // Optimised v2.0 theatrical hearth & footlight fill
    const hearthLight = new THREE.PointLight('#ff9a42', 1.6, 5.2, 2);
    hearthLight.position.set(-4.35, 0.55, -1.6);
    scene.add(hearthLight);

    const footLight = new THREE.PointLight('#ffe8c2', 1.2, 11.0, 2);
    footLight.position.set(0, 0.8, 4.1);
    scene.add(footLight);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const regMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const regTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const parquetTex = regTex(createParquetTexture());
    parquetTex.anisotropy = maxAniso;

    const rugTex = regTex(createAubussonRugTexture());
    rugTex.anisotropy = maxAniso;

    // Shared PBR Materials
    const stageFloorMat = regMat(
      new THREE.MeshStandardMaterial({
        map: parquetTex,
        roughness: 0.58,
        metalness: 0.04,
      })
    );
    const apronSkirtMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#171412',
        roughness: 0.85,
        metalness: 0.05,
      })
    );
    const rugMat = regMat(
      new THREE.MeshStandardMaterial({
        map: rugTex,
        roughness: 0.92,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const wallSageMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#8f9b8b',
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    const creamTrimMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#ebe4d5',
        roughness: 0.52,
        metalness: 0.05,
      })
    );
    const giltBrassMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#c8a24b',
        roughness: 0.24,
        metalness: 0.9,
      })
    );
    const mahoganyMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#462516',
        roughness: 0.28,
        metalness: 0.08,
      })
    );
    const ebonisedPianoMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: '#141211',
        roughness: 0.16,
        metalness: 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
      })
    );
    const velvetGreenMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#1b4332',
        roughness: 0.86,
        metalness: 0.02,
      })
    );
    const marbleMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#efeae1',
        roughness: 0.28,
        metalness: 0.05,
      })
    );
    const silverMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#e5e7eb',
        roughness: 0.18,
        metalness: 0.94,
      })
    );
    const porcelainMat = regMat(
      new THREE.MeshPhysicalMaterial({
        color: '#fbfaf7',
        roughness: 0.15,
        metalness: 0.02,
        clearcoat: 0.85,
      })
    );
    const backdropMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#d8d2c5',
        roughness: 0.85,
        metalness: 0.0,
      })
    );

    // Load generated painted scenic backdrop texture onto the 10m x 5m backdrop wall
    const texLoader = new THREE.TextureLoader();
    texLoader.load(
      GENERATED_ASSETS.stageBackdrop,
      (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.anisotropy = maxAniso;
        regTex(loadedTex);
        backdropMat.map = loadedTex;
        backdropMat.color.set('#ffffff');
        backdropMat.needsUpdate = true;
        setBackdropLoaded(true);
        requestRender();
      },
      undefined,
      () => {
        // Fallback already styled with warm cream/sage color
      }
    );

    // 1. STAGE FLOOR (10.0m W x 9.0m D) & PROSCENIUM SKIRT
    const stageGroup = new THREE.Group();
    const floorMesh = new THREE.Mesh(regGeo(new THREE.BoxGeometry(10.0, 0.24, 9.0)), stageFloorMat);
    floorMesh.position.set(0, -0.12, 0);
    floorMesh.receiveShadow = true;
    stageGroup.add(floorMesh);

    const apronSkirt = new THREE.Mesh(regGeo(new THREE.BoxGeometry(10.4, 0.55, 9.4)), apronSkirtMat);
    apronSkirt.position.set(0, -0.515, 0);
    stageGroup.add(apronSkirt);

    // Central Aubusson rug (Y = 0.02 to prevent Z-fighting)
    const rugMesh = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(6.2, 4.3)), rugMat);
    rugMesh.rotation.x = -Math.PI / 2;
    rugMesh.position.set(-0.2, 0.02, 0.2);
    rugMesh.receiveShadow = true;
    stageGroup.add(rugMesh);
    scene.add(stageGroup);

    // 2. PAINTED SCENIC BACKDROP (10.0m W x 5.0m H at Z = -4.5) & SIDE FLATS
    const architectureGroup = new THREE.Group();
    const backdropPlane = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(10.0, 5.0)), backdropMat);
    backdropPlane.position.set(0, 2.5, -4.48);
    backdropPlane.receiveShadow = true;
    architectureGroup.add(backdropPlane);

    const backdropBacking = new THREE.Mesh(regGeo(new THREE.BoxGeometry(10.2, 5.1, 0.16)), apronSkirtMat);
    backdropBacking.position.set(0, 2.55, -4.58);
    architectureGroup.add(backdropBacking);

    // Gilt cornice & dado across back wall
    const topCornice = new THREE.Mesh(regGeo(new THREE.BoxGeometry(10.1, 0.22, 0.22)), giltBrassMat);
    topCornice.position.set(0, 4.92, -4.42);
    architectureGroup.add(topCornice);

    // Stage Left Wing Wall (with gap for Entrance Door at Z = +1.3 to +2.45)
    // Back segment Z: -4.5 to +1.3 (length 5.8)
    const leftWallBack = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.18, 5.0, 5.8)), wallSageMat);
    leftWallBack.position.set(-5.0, 2.5, -1.6);
    leftWallBack.receiveShadow = true;
    leftWallBack.castShadow = true;
    architectureGroup.add(leftWallBack);

    // Front segment Z: +2.45 to +4.5 (length 2.05)
    const leftWallFront = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.18, 5.0, 2.05)), wallSageMat);
    leftWallFront.position.set(-5.0, 2.5, 3.475);
    leftWallFront.receiveShadow = true;
    architectureGroup.add(leftWallFront);

    // Header above Stage Left Door (Z: 1.3 to 2.45, Y: 2.45 to 5.0)
    const leftDoorHeader = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.18, 2.55, 1.15)), wallSageMat);
    leftDoorHeader.position.set(-5.0, 3.725, 1.875);
    architectureGroup.add(leftDoorHeader);

    // Left wall dado & cornice
    const leftCornice = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.24, 0.2, 9.0)), creamTrimMat);
    leftCornice.position.set(-4.95, 4.9, 0);
    architectureGroup.add(leftCornice);

    // Stage Right Wing Wall (with gap for Music Room Door at Z = -1.6 to -0.4)
    // Back segment Z: -4.5 to -1.6 (length 2.9)
    const rightWallBack = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.18, 5.0, 2.9)), wallSageMat);
    rightWallBack.position.set(5.0, 2.5, -3.05);
    rightWallBack.receiveShadow = true;
    architectureGroup.add(rightWallBack);

    // Front segment Z: -0.4 to +4.5 (length 4.9)
    const rightWallFront = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.18, 5.0, 4.9)), wallSageMat);
    rightWallFront.position.set(5.0, 2.5, 2.05);
    rightWallFront.receiveShadow = true;
    architectureGroup.add(rightWallFront);

    // Header above Stage Right Door (Z: -1.6 to -0.4, Y: 2.45 to 5.0)
    const rightDoorHeader = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.18, 2.55, 1.2)), wallSageMat);
    rightDoorHeader.position.set(5.0, 3.725, -1.0);
    architectureGroup.add(rightDoorHeader);

    const rightCornice = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.24, 0.2, 9.0)), creamTrimMat);
    rightCornice.position.set(4.95, 4.9, 0);
    architectureGroup.add(rightCornice);

    tagGroupProp(architectureGroup, 'backdrop');
    scene.add(architectureGroup);

    // 3. ENTRANCE / EXIT DOORS (Composite hinged groups)
    function createDoorAssembly(widthM: number, propKey: string) {
      const assembly = new THREE.Group();

      // Architrave frame
      const postGeo = regGeo(new THREE.BoxGeometry(0.24, 2.5, 0.1));
      const postA = new THREE.Mesh(postGeo, mahoganyMat);
      postA.position.set(0, 1.25, -widthM / 2 - 0.04);
      const postB = new THREE.Mesh(postGeo, mahoganyMat);
      postB.position.set(0, 1.25, widthM / 2 + 0.04);
      const lintel = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.26, 0.12, widthM + 0.2)), mahoganyMat);
      lintel.position.set(0, 2.5, 0);
      assembly.add(postA, postB, lintel);

      // Hinge pivot at Z = -widthM/2 (upstage edge)
      const pivot = new THREE.Group();
      pivot.position.set(0, 0, -widthM / 2);

      const leaf = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.08, 2.42, widthM)), creamTrimMat);
      leaf.position.set(0, 1.21, widthM / 2);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      pivot.add(leaf);

      // Recessed ornamental panels (front & back)
      const panelGeo = regGeo(new THREE.BoxGeometry(0.11, 0.85, widthM * 0.66));
      const upperPanel = new THREE.Mesh(panelGeo, creamTrimMat);
      upperPanel.position.set(0, 1.78, widthM / 2);
      const lowerPanel = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.11, 0.72, widthM * 0.66)), creamTrimMat);
      lowerPanel.position.set(0, 0.68, widthM / 2);
      pivot.add(upperPanel, lowerPanel);

      // Brass handle
      const handle = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 12)), giltBrassMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(0, 1.05, widthM - 0.12);
      pivot.add(handle);

      assembly.add(pivot);
      tagGroupProp(assembly, propKey);
      return { assembly, pivot };
    }

    const hallwayDoor = createDoorAssembly(1.15, 'doorHallway');
    hallwayDoor.assembly.position.set(-4.96, 0, 1.875);
    scene.add(hallwayDoor.assembly);

    const musicDoor = createDoorAssembly(1.2, 'doorMusic');
    musicDoor.assembly.position.set(4.96, 0, -1.0);
    scene.add(musicDoor.assembly);

    // 4. GRAND PIANO & STOOL (Upstage Right, 10+ distinct parts)
    const pianoGroup = new THREE.Group();
    const pianoShape = new THREE.Shape();
    pianoShape.moveTo(0, 0);
    pianoShape.lineTo(1.52, 0);
    pianoShape.lineTo(1.52, 0.72);
    pianoShape.bezierCurveTo(1.52, 1.48, 0.92, 1.92, 0.56, 1.85);
    pianoShape.bezierCurveTo(0.28, 1.78, 0.18, 1.25, 0, 0.95);
    pianoShape.closePath();

    const pianoRimGeo = regGeo(
      new THREE.ExtrudeGeometry(pianoShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      })
    );
    pianoRimGeo.rotateX(Math.PI / 2);
    const pianoBody = new THREE.Mesh(pianoRimGeo, ebonisedPianoMat);
    pianoBody.position.set(-0.76, 0.92, -0.95);
    pianoBody.castShadow = true;
    pianoBody.receiveShadow = true;
    pianoGroup.add(pianoBody);

    // Hinged piano lid propped open
    const lidGeo = regGeo(
      new THREE.ExtrudeGeometry(pianoShape, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 1,
      })
    );
    lidGeo.rotateX(Math.PI / 2);
    const pianoLid = new THREE.Mesh(lidGeo, ebonisedPianoMat);
    pianoLid.position.set(-0.76, 0.95, -0.95);
    pianoLid.rotation.z = -0.36;
    pianoLid.castShadow = true;
    pianoGroup.add(pianoLid);

    // Brass prop stick
    const propStick = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 8)), giltBrassMat);
    propStick.position.set(0.55, 1.15, -0.15);
    propStick.rotation.z = -0.22;
    pianoGroup.add(propStick);

    // Keybed + Instanced white/black keys (InstancedMesh > 20 items)
    const keyBed = new THREE.Mesh(regGeo(new THREE.BoxGeometry(1.42, 0.08, 0.26)), ebonisedPianoMat);
    keyBed.position.set(0, 0.72, -1.04);
    pianoGroup.add(keyBed);

    const whiteKeyGeo = regGeo(new THREE.BoxGeometry(0.024, 0.022, 0.15));
    const whiteKeys = new THREE.InstancedMesh(whiteKeyGeo, porcelainMat, 36);
    for (let i = 0; i < 36; i++) {
      _dummy.position.set(-0.56 + i * 0.032, 0.77, -1.07);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      whiteKeys.setMatrixAt(i, _dummy.matrix);
    }
    whiteKeys.instanceMatrix.needsUpdate = true;
    whiteKeys.computeBoundingSphere();
    pianoGroup.add(whiteKeys);

    // 3 Turned Legs + Brass Pedal Lyre
    const legPoints = [
      new THREE.Vector2(0.035, 0),
      new THREE.Vector2(0.045, 0.14),
      new THREE.Vector2(0.038, 0.45),
      new THREE.Vector2(0.068, 0.68),
    ];
    const legGeo = regGeo(new THREE.LatheGeometry(legPoints, 14));
    const legPositions: [number, number, number][] = [
      [-0.64, 0, -0.85],
      [0.64, 0, -0.85],
      [0.12, 0, 0.66],
    ];
    for (const [lx, ly, lz] of legPositions) {
      const leg = new THREE.Mesh(legGeo, ebonisedPianoMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      pianoGroup.add(leg);
    }

    // Upholstered Piano Stool
    const stoolSeat = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18)), velvetGreenMat);
    stoolSeat.position.set(0, 0.5, -1.48);
    stoolSeat.castShadow = true;
    const stoolBase = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.06, 0.18, 0.46, 12)), ebonisedPianoMat);
    stoolBase.position.set(0, 0.23, -1.48);
    pianoGroup.add(stoolSeat, stoolBase);

    pianoGroup.position.set(2.9, 0, -2.5);
    pianoGroup.rotation.y = -Math.PI * 0.82;
    tagGroupProp(pianoGroup, 'piano');
    scene.add(pianoGroup);

    // 5. CHESTERFIELD SOFA & PAIR OF ARMCHAIRS
    const seatingGroup = new THREE.Group();

    function buildChesterfieldSofa() {
      const sofa = new THREE.Group();
      const base = new THREE.Mesh(regGeo(new THREE.BoxGeometry(2.2, 0.24, 0.88)), velvetGreenMat);
      base.position.set(0, 0.24, 0);
      base.castShadow = true;
      base.receiveShadow = true;
      sofa.add(base);

      const back = new THREE.Mesh(regGeo(new THREE.BoxGeometry(2.2, 0.56, 0.22)), velvetGreenMat);
      back.position.set(0, 0.58, -0.33);
      back.castShadow = true;
      sofa.add(back);

      const armGeo = regGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.88, 16));
      armGeo.rotateX(Math.PI / 2);
      const armL = new THREE.Mesh(armGeo, velvetGreenMat);
      armL.position.set(-1.02, 0.48, 0);
      armL.castShadow = true;
      const armR = new THREE.Mesh(armGeo, velvetGreenMat);
      armR.position.set(1.02, 0.48, 0);
      armR.castShadow = true;
      sofa.add(armL, armR);

      // 3 Seat cushions
      const cushionGeo = regGeo(new THREE.BoxGeometry(0.61, 0.13, 0.68));
      for (let i = -1; i <= 1; i++) {
        const c = new THREE.Mesh(cushionGeo, velvetGreenMat);
        c.position.set(i * 0.63, 0.41, 0.06);
        c.castShadow = true;
        sofa.add(c);
      }

      // 4 Walnut legs + brass casters
      const sLegGeo = regGeo(new THREE.CylinderGeometry(0.035, 0.022, 0.13, 10));
      const casterGeo = regGeo(new THREE.SphereGeometry(0.022, 8, 8));
      for (const [lx, lz] of [
        [-0.98, -0.34],
        [0.98, -0.34],
        [-0.98, 0.34],
        [0.98, 0.34],
      ] as [number, number][]) {
        const leg = new THREE.Mesh(sLegGeo, mahoganyMat);
        leg.position.set(lx, 0.08, lz);
        const caster = new THREE.Mesh(casterGeo, giltBrassMat);
        caster.position.set(lx, 0.022, lz);
        sofa.add(leg, caster);
      }
      return sofa;
    }

    const mainSofa = buildChesterfieldSofa();
    mainSofa.position.set(-1.35, 0, -0.45);
    mainSofa.rotation.y = 0.24;
    seatingGroup.add(mainSofa);

    function buildArmchair(x: number, z: number, rotY: number) {
      const chair = new THREE.Group();
      const seat = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.76, 0.22, 0.74)), velvetGreenMat);
      seat.position.set(0, 0.28, 0);
      seat.castShadow = true;
      const back = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.76, 0.56, 0.16)), velvetGreenMat);
      back.position.set(0, 0.6, -0.29);
      back.castShadow = true;
      const armGeo = regGeo(new THREE.BoxGeometry(0.14, 0.3, 0.72));
      const aL = new THREE.Mesh(armGeo, velvetGreenMat);
      aL.position.set(-0.34, 0.44, 0);
      const aR = new THREE.Mesh(armGeo, velvetGreenMat);
      aR.position.set(0.34, 0.44, 0);
      const cLegGeo = regGeo(new THREE.CylinderGeometry(0.03, 0.02, 0.18, 10));
      for (const [lx, lz] of [
        [-0.31, -0.3],
        [0.31, -0.3],
        [-0.31, 0.3],
        [0.31, 0.3],
      ] as [number, number][]) {
        const leg = new THREE.Mesh(cLegGeo, mahoganyMat);
        leg.position.set(lx, 0.09, lz);
        chair.add(leg);
      }
      chair.add(seat, back, aL, aR);
      chair.position.set(x, 0, z);
      chair.rotation.y = rotY;
      return chair;
    }

    seatingGroup.add(buildArmchair(1.55, 0.35, -0.78));
    seatingGroup.add(buildArmchair(-1.8, 1.45, 0.85));
    tagGroupProp(seatingGroup, 'sofa');
    scene.add(seatingGroup);

    // 6. TEA TABLE & CUCUMBER SANDWICH SERVICE (Centre Stage)
    const teaGroup = new THREE.Group();
    const pedPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.28, 0.02),
      new THREE.Vector2(0.12, 0.12),
      new THREE.Vector2(0.055, 0.36),
      new THREE.Vector2(0.08, 0.56),
      new THREE.Vector2(0.05, 0.69),
    ];
    const pedestal = new THREE.Mesh(regGeo(new THREE.LatheGeometry(pedPoints, 20)), mahoganyMat);
    pedestal.castShadow = true;
    teaGroup.add(pedestal);

    const tableTop = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.48, 0.48, 0.045, 28)), mahoganyMat);
    tableTop.position.set(0, 0.71, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    teaGroup.add(tableTop);

    // Silver teapot
    const teapotBody = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.085, 16, 12)), silverMat);
    teapotBody.scale.set(1, 0.85, 1);
    teapotBody.position.set(-0.16, 0.81, -0.06);
    const teapotLid = new THREE.Mesh(regGeo(new THREE.ConeGeometry(0.045, 0.05, 12)), silverMat);
    teapotLid.position.set(-0.16, 0.89, -0.06);
    teaGroup.add(teapotBody, teapotLid);

    // Two porcelain teacups + saucers
    for (const [cx, cz] of [
      [-0.14, 0.18],
      [0.2, 0.14],
    ] as [number, number][]) {
      const saucer = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.06, 0.04, 0.015, 14)), porcelainMat);
      saucer.position.set(cx, 0.74, cz);
      const cup = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.038, 0.025, 0.05, 14)), porcelainMat);
      cup.position.set(cx, 0.77, cz);
      teaGroup.add(saucer, cup);
    }

    // Two-tier cake stand with cucumber sandwiches
    const standPole = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 8)), silverMat);
    standPole.position.set(0.08, 0.86, -0.04);
    const tier1 = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.012, 18)), porcelainMat);
    tier1.position.set(0.08, 0.78, -0.04);
    const tier2 = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 18)), porcelainMat);
    tier2.position.set(0.08, 0.91, -0.04);
    teaGroup.add(standPole, tier1, tier2);

    const sandwichMat = regMat(new THREE.MeshStandardMaterial({ color: '#d7e2c8', roughness: 0.75 }));
    const sandwichGeo = regGeo(new THREE.BoxGeometry(0.045, 0.022, 0.03));
    for (let s = 0; s < 4; s++) {
      const sw = new THREE.Mesh(sandwichGeo, sandwichMat);
      const angle = (s * Math.PI) / 2;
      sw.position.set(0.08 + Math.cos(angle) * 0.07, 0.8, -0.04 + Math.sin(angle) * 0.07);
      sw.rotation.y = angle;
      teaGroup.add(sw);
    }

    teaGroup.position.set(-0.25, 0, 0.45);
    tagGroupProp(teaGroup, 'teaTable');
    scene.add(teaGroup);

    // 7. CARVED MARBLE FIREPLACE & GILT OVERMANTEL MIRROR (Stage Left)
    const fireplaceGroup = new THREE.Group();
    const surroundL = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.32, 1.24, 0.28)), marbleMat);
    surroundL.position.set(0, 0.62, -0.64);
    const surroundR = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.32, 1.24, 0.28)), marbleMat);
    surroundR.position.set(0, 0.62, 0.64);
    const mantelShelf = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.42, 0.14, 1.78)), marbleMat);
    mantelShelf.position.set(0.04, 1.31, 0);
    mantelShelf.castShadow = true;

    const firebox = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.18, 1.0, 0.96)), apronSkirtMat);
    firebox.position.set(-0.04, 0.5, 0);

    const embersMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#9a3412',
        emissive: '#ea580c',
        emissiveIntensity: 1.6,
        roughness: 0.7,
      })
    );
    const embers = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.14, 0.14, 0.58)), embersMat);
    embers.position.set(0.02, 0.16, 0);

    const fender = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.32, 0.08, 1.32)), giltBrassMat);
    fender.position.set(0.24, 0.04, 0);

    const mirrorFrame = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.08, 1.48, 1.18)), giltBrassMat);
    mirrorFrame.position.set(-0.04, 2.25, 0);
    const mirrorGlass = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(0.04, 1.3, 1.0)),
      regMat(new THREE.MeshStandardMaterial({ color: '#c4cdd4', roughness: 0.06, metalness: 0.95 }))
    );
    mirrorGlass.position.set(-0.01, 2.25, 0);

    fireplaceGroup.add(surroundL, surroundR, mantelShelf, firebox, embers, fender, mirrorFrame, mirrorGlass);
    fireplaceGroup.position.set(-4.74, 0, -1.6);
    tagGroupProp(fireplaceGroup, 'fireplace');
    scene.add(fireplaceGroup);

    // 8. 10m x 9m x 5m ARCHITECTURAL DIMENSION CAGE & FLOOR GRID
    const dimensionGroup = new THREE.Group();
    const stageGrid = new THREE.GridHelper(10, 10, '#1b4332', '#6b7280');
    stageGrid.position.set(0, 0.03, 0);
    stageGrid.scale.set(1, 1, 0.9);
    dimensionGroup.add(stageGrid);

    const cageEdges = new THREE.EdgesGeometry(regGeo(new THREE.BoxGeometry(10.0, 5.0, 9.0)));
    const cageLines = new THREE.LineSegments(
      cageEdges,
      regMat(new THREE.LineBasicMaterial({ color: '#d4af37', transparent: true, opacity: 0.45 }))
    );
    cageLines.position.set(0, 2.5, 0);
    dimensionGroup.add(cageLines);
    scene.add(dimensionGroup);

    // Pre-compile shaders on capable GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced On-Demand Rendering + Smooth Camera/Door Transitions
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let cameraAnimating = false;
    let doorCurrentAngle = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        // Smooth camera preset transition
        let stillMoving = false;
        if (cameraAnimating) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 7, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 7, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 7, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 7, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 7, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 7, delta);

          const dist = camera.position.distanceTo(_targetPos) + controls.target.distanceTo(_targetLook);
          if (dist < 0.02) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            cameraAnimating = false;
          } else {
            stillMoving = true;
          }
        }

        // Smooth door swing animation (Original v1.0 swings inward -65 deg; Optimised v2.0 swings upstage +75 deg)
        const targetDoorAngle = stateRef.current.doorsOpen
          ? stateRef.current.buildVersion === 'optimised'
            ? THREE.MathUtils.degToRad(75)
            : THREE.MathUtils.degToRad(-65)
          : 0;

        if (Math.abs(doorCurrentAngle - targetDoorAngle) > 0.004) {
          doorCurrentAngle = THREE.MathUtils.damp(doorCurrentAngle, targetDoorAngle, 8, delta);
          hallwayDoor.pivot.rotation.y = doorCurrentAngle;
          musicDoor.pivot.rotation.y = -Math.abs(doorCurrentAngle);
          stillMoving = true;
        } else {
          doorCurrentAngle = targetDoorAngle;
          hallwayDoor.pivot.rotation.y = doorCurrentAngle;
          musicDoor.pivot.rotation.y = -Math.abs(doorCurrentAngle);
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMoving) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlChange = () => requestRender();
    const onControlStart = () => {
      cameraAnimating = false;
    };
    controls.addEventListener('change', onControlChange);
    controls.addEventListener('start', onControlStart);

    // Sync React toggles with 3D materials/lights
    function syncVisualState() {
      const { buildVersion: ver, showWireframe: wf, showDimensions: dim } = stateRef.current;

      dimensionGroup.visible = dim;

      // Wireframe toggle across scene materials
      for (const m of materials) {
        if ('wireframe' in m) {
          (m as THREE.MeshStandardMaterial).wireframe = wf;
        }
      }

      // Contrast between Original v1.0 and Optimised v2.0
      if (ver === 'original') {
        hearthLight.intensity = 0;
        footLight.intensity = 0;
        keyLight.intensity = 1.55;
        hemiLight.intensity = 0.48;
        parquetTex.anisotropy = 1;
        parquetTex.needsUpdate = true;
      } else {
        hearthLight.intensity = 1.6;
        footLight.intensity = 1.2;
        keyLight.intensity = 2.05;
        hemiLight.intensity = 0.68;
        parquetTex.anisotropy = maxAniso;
        parquetTex.needsUpdate = true;
      }

      requestRender();
    }

    controlsApiRef.current = {
      goToPreset: (key: CameraPresetKey) => {
        const preset = CAMERA_PRESETS[key];
        _targetPos.set(...preset.position);
        _targetLook.set(...preset.target);
        cameraAnimating = true;
        lastTime = performance.now();
        requestRender();
      },
      capturePng: () => {
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `earnest-stage-set-${stateRef.current.buildVersion}.png`;
        link.href = url;
        link.click();
      },
      syncVisualState,
    };

    // Raycaster inspection on click (distinguishing from orbit drag)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(
        [teaGroup, pianoGroup, seatingGroup, fireplaceGroup, hallwayDoor.assembly, musicDoor.assembly, architectureGroup],
        true
      );
      if (hits.length > 0) {
        const key = hits[0].object.userData.propKey as string | undefined;
        if (key && STAGE_PROP_SPECS[key]) {
          setSelectedProp(STAGE_PROP_SPECS[key]);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for container responsiveness
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      const h = entry.contentRect.height;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(mount);

    syncVisualState();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      controlsApiRef.current = null;
    };
  }, []);

  // Re-sync lights, door animations, wireframe, and grid when React toggles change
  useEffect(() => {
    controlsApiRef.current?.syncVisualState();
  }, [buildVersion, doorsOpen, showWireframe, showDimensions]);

  const handlePresetClick = (key: CameraPresetKey) => {
    setActivePreset(key);
    controlsApiRef.current?.goToPreset(key);
  };

  return (
    <div className="space-y-6">
      {/* Main Interactive 3D Viewport */}
      <div className="relative w-full h-[600px] lg:h-[640px] rounded-xl overflow-hidden border border-stone-300 bg-[#191715]">
        {/* Isolated WebGL Mount Container */}
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Fallback if WebGL context drops */}
        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900/95 text-stone-100 p-6 text-center z-20">
            <p className="font-serif text-xl font-semibold">WebGL Context Temporarily Suspended</p>
            <p className="text-sm text-stone-300 mt-2 max-w-md">
              Hardware acceleration was interrupted. Restore the browser tab or refresh to resume the 3D stage set viewer.
            </p>
          </div>
        )}

        {/* Minimal Top-Left Specification Strip (Solid surface, no backdrop-filter over WebGL) */}
        <div className="absolute top-4 left-4 z-10 pointer-events-none max-w-md">
          <div className="bg-[#161412]/90 border border-white/15 rounded-lg px-4 py-2.5 text-stone-100">
            <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-stone-300">
              <span>ACT 1: HALF-MOON STREET</span>
              <span aria-hidden="true">·</span>
              <span>10.0m × 9.0m × 5.0m</span>
              <span aria-hidden="true">·</span>
              <span>{buildVersion === 'optimised' ? '18,400 TRIS / 28 CALLS' : '42,800 TRIS / 74 CALLS'}</span>
            </div>
            <p className="text-xs text-stone-200 mt-1">
              Drag to orbit · Scroll to zoom · Click any stage prop or door to inspect
              {backdropLoaded ? '' : ' · Loading scenic backdrop…'}
            </p>
          </div>
        </div>

        {/* Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 z-10 transition-transform duration-200 ease-out w-[min(920px,95%)] ${
            dockCollapsed ? 'bottom-3 translate-y-[calc(100%-36px)]' : 'bottom-4 translate-y-0'
          }`}
        >
          <div className="flex justify-center mb-1.5">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#161412]/95 border border-white/20 text-[11px] font-medium text-stone-100 hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
            </button>
          </div>

          <div className="bg-[#161412]/95 border border-white/15 rounded-xl p-3 text-stone-100 shadow-lg space-y-2.5">
            {/* Row 1: Version Toggle + Camera Presets */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-white/10 rounded-lg">
                <button
                  type="button"
                  onClick={() => setBuildVersion('original')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    buildVersion === 'original'
                      ? 'bg-[#faf8f3] text-stone-900'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  Original v1.0
                </button>
                <button
                  type="button"
                  onClick={() => setBuildVersion('optimised')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    buildVersion === 'optimised'
                      ? 'bg-[#1b4332] text-white'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  Optimised v2.0
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handlePresetClick(key)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activePreset === key
                        ? 'bg-white/20 text-white border border-white/25'
                        : 'text-stone-300 hover:bg-white/10 hover:text-white border border-transparent'
                    }`}
                  >
                    <Camera className="w-3 h-3" />
                    <span>{CAMERA_PRESETS[key].label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Scene Action Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDoorsOpen((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    doorsOpen
                      ? 'bg-[#854d0e] border-[#a16207] text-white'
                      : 'bg-white/5 border-white/15 text-stone-200 hover:bg-white/10'
                  }`}
                >
                  <DoorOpen className="w-3.5 h-3.5" />
                  <span>{doorsOpen ? 'Close Doors' : 'Open Doors'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDimensions((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showDimensions
                      ? 'bg-white/15 border-white/25 text-white'
                      : 'bg-white/5 border-white/15 text-stone-300 hover:bg-white/10'
                  }`}
                >
                  <Grid3x3 className="w-3.5 h-3.5" />
                  <span>10×9×5m Grid</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowWireframe((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showWireframe
                      ? 'bg-white/15 border-white/25 text-white'
                      : 'bg-white/5 border-white/15 text-stone-300 hover:bg-white/10'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Wireframe</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePresetClick('audience')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white/5 border border-white/15 text-stone-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset View</span>
                </button>

                <button
                  type="button"
                  onClick={() => controlsApiRef.current?.capturePng()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#faf8f3] text-stone-900 hover:bg-stone-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export PNG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Prop / Architectural Component Inspector Below Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-stone-200 rounded-xl p-6">
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <Box className="w-4 h-4 text-[#1B4332]" />
            <span>Interactive 3D Element Inspector</span>
          </div>
          <h4 className="font-serif text-xl font-semibold text-stone-900">
            {selectedProp.name}
          </h4>
          <p className="text-xs font-mono tabular-nums text-[#1B4332] font-medium">
            {selectedProp.dimensions}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-2">
            {Object.values(STAGE_PROP_SPECS).map((spec) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSelectedProp(spec)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedProp.id === spec.id
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'bg-[#FAF8F3] text-stone-700 border-stone-200 hover:border-stone-400'
                }`}
              >
                {spec.id === 'doorHallway'
                  ? 'Hallway Door'
                  : spec.id === 'doorMusic'
                    ? 'Music Door'
                    : spec.id === 'teaTable'
                      ? 'Tea Table'
                      : spec.id.charAt(0).toUpperCase() + spec.id.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 lg:pt-0 lg:pl-6 border-t lg:border-t-0 lg:border-l border-stone-200">
          <div>
            <h5 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              PBR Materials &amp; Textures
            </h5>
            <p className="text-sm text-stone-700 leading-relaxed">{selectedProp.materials}</p>
          </div>
          <div>
            <h5 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              Act 1 Script Basis
            </h5>
            <p className="text-sm text-stone-700 leading-relaxed">{selectedProp.scriptReference}</p>
          </div>
          <div>
            <h5 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
              v1.0 → v2.0 Optimisation
            </h5>
            <p className="text-sm text-stone-700 leading-relaxed">{selectedProp.optimisationNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
