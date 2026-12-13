// Main Remotion 1080x1920 @ 30fps composition for the 79.5s Realistic 3D Airplane Plug-Door Short
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { PlaneDoorWorld } from "./world";
import { HudOverlay } from "./HudOverlay";
import { TOTAL_FRAMES, planeDoorStateAt } from "./timeline";

export const PLANEDOOR_FRAMES = TOTAL_FRAMES;

const ComposerReady: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  const { advance } = useThree();
  useEffect(() => {
    advance(performance.now());
    onReady();
  }, [advance, onReady]);
  return null;
};

const SceneInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, gl, scene } = useThree();
  const world = useMemo(() => new PlaneDoorWorld(), []);

  // Studio PBR Environment Map for glossy aluminum, chrome handles, SUV clearcoat & porcelain reflections!
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.68;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  const fx = useMemo(
    () => ({
      bloom: new BloomEffect({
        blendFunction: BlendFunction.ADD,
        intensity: 0.38,
        luminanceThreshold: 0.94,
        luminanceSmoothing: 0.22,
        mipmapBlur: true,
        levels: 5,
        radius: 0.5,
      }),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    }),
    []
  );

  const [postHandle] = useState(() => delayRender("planedoor postprocessing"));
  const doneRef = useRef(false);
  const onPostReady = useCallback(() => {
    if (!doneRef.current) {
      doneRef.current = true;
      continueRender(postHandle);
    }
  }, [postHandle]);
  useEffect(
    () => () => {
      if (!doneRef.current) {
        doneRef.current = true;
        continueRender(postHandle);
      }
    },
    [postHandle]
  );

  const st = planeDoorStateAt(frame);
  world.update(frame, st, camera as THREE.PerspectiveCamera);

  const post = useMemo(
    () => (
      <EffectComposer multisampling={4}>
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <ComposerReady onReady={onPostReady} />
      </EffectComposer>
    ),
    [fx, onPostReady]
  );

  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

export const PlaneDoorShort: React.FC = () => {
  const frame = useCurrentFrame();
  const st = planeDoorStateAt(frame);

  return (
    <AbsoluteFill style={{ background: "#87ceeb" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMappingExposure: 1.0,
        }}
        camera={{ fov: 42, near: 0.15, far: 480 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <HudOverlay frame={frame} st={st} />
      <Audio src={staticFile("planedoor/mix.wav")} />
    </AbsoluteFill>
  );
};
