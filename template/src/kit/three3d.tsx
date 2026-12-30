import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Soft studio reflections, so metal looks like metal. Put once inside the canvas. */
export const Studio3D: React.FC<{ intensity?: number }> = ({ intensity = 0.35 }) => {
  const { gl, scene } = useThree();
  useMemo(() => { const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); }, [gl, scene]);
  scene.environmentIntensity = intensity;
  return null;
};
export const Cam: React.FC<{ pos: [number, number, number]; look?: [number, number, number]; fov?: number; roll?: number }> = ({ pos, look = [0, 0, 0], fov = 40, roll = 0 }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov; c.position.set(...pos); c.lookAt(...look); c.rotateZ(roll); c.updateProjectionMatrix();
  return null;
};
const roundRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
type V3 = [number, number, number];
/** A bank-card shaped metal card. face = canvas texture (1010 x 638). */
export const Card3D: React.FC<{ position: V3; rotation: V3; scale?: number; color: string; face?: THREE.Texture | null; metal?: number; rough?: number }> = ({ position, rotation, scale = 1, color, face, metal = 0.85, rough = 0.32 }) => {
  const [body, front] = useMemo(() => {
    const w = 3.37, h = 2.125, b = new THREE.ExtrudeGeometry(roundRect(w, h, 0.15), { depth: 0.03, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 3, curveSegments: 14 });
    b.translate(0, 0, -0.015);
    const f = new THREE.ShapeGeometry(roundRect(w, h, 0.15), 14), uv = f.attributes.uv as THREE.BufferAttribute, p = f.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return [b, f];
  }, []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={body}><meshStandardMaterial color={color} metalness={metal} roughness={rough} /></mesh>
      {face && <mesh geometry={front} position={[0, 0, 0.034]}><meshStandardMaterial map={face} metalness={metal * 0.8} roughness={rough} /></mesh>}
    </group>
  );
};
const coinShape = (() => { let g: THREE.BufferGeometry[] | null = null; return () => (g ??= [new THREE.CylinderGeometry(0.3, 0.3, 0.055, 44), new THREE.TorusGeometry(0.275, 0.028, 10, 44), new THREE.TorusGeometry(0.15, 0.014, 8, 36)]); })();
export const Coin: React.FC<{ position: V3; rotation: V3; scale?: number; color?: string }> = ({ position, rotation, scale = 1, color = "#E5A44A" }) => {
  const [cyl, rim, ring] = coinShape();
  const m = <meshStandardMaterial color={color} metalness={1} roughness={0.24} />;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={cyl} rotation={[Math.PI / 2, 0, 0]}>{m}</mesh>
      {[0.028, -0.028].map((z) => <React.Fragment key={z}><mesh geometry={rim} position={[0, 0, z]}>{m}</mesh><mesh geometry={ring} position={[0, 0, z]}>{m}</mesh></React.Fragment>)}
    </group>
  );
};
/** Draw a texture with canvas 2D. Call after fonts are loaded. */
export const drawTexture = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
