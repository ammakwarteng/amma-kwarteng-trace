import { useThree } from "@react-three/fiber";
import { rig } from "./react-bits/Lanyard.jsx";

/* The camera stays on the opening composition; the page scales and fades the whole scene instead.
   This only lets the page pause the 3D scene once it has faded out. */
export default function CameraRig() {
  rig.setFrameloop = useThree((s) => s.setFrameloop);
  return null;
}
