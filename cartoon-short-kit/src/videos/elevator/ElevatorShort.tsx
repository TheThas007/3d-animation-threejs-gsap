// Main Remotion 1080x1920 @ 30fps composition for "லிஃப்ட் கயிறு அறுந்தால் கீழே விழாது!"
// Combines ThreeCanvas + EffectComposer (Bloom + ACES Filmic ToneMapping + ComposerReady sync)
// with the 3D-projected Tamil Engineering HUD Overlay and synthesized+mixed narration audio.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { ElevatorWorld } from "./world";
import { HudOverlay } from "./HudOverlay";
import { TOTAL_FRAMES, elevatorStateAt } from "./timeline";

export const ELEVATOR_FRAMES = TOTAL_FRAMES;

/** Ensures @react-three/postprocessing v3.2 has mounted its passes before Remotion captures frame 0 / stills. */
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
  const { camera } = useThree();
  const world = useMemo(() => new ElevatorWorld(), []);
  const fx = useMemo(
    () => ({
      bloom: new BloomEffect({
        blendFunction: BlendFunction.ADD,
        intensity: 0.48,
        luminanceThreshold: 0.92,
        luminanceSmoothing: 0.22,
        mipmapBlur: true,
        levels: 5,
        radius: 0.55,
      }),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    }),
    []
  );

  const [postHandle] = useState(() => delayRender("elevator postprocessing"));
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

  const st = elevatorStateAt(frame);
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

export const ElevatorShort: React.FC = () => {
  const frame = useCurrentFrame();
  const st = elevatorStateAt(frame);

  return (
    <AbsoluteFill style={{ background: "#8ab9e6" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMappingExposure: 1.02,
        }}
        camera={{ fov: 40, near: 0.15, far: 400 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <HudOverlay frame={frame} st={st} />
      <Audio src={staticFile("elevator/mix.wav")} />
    </AbsoluteFill>
  );
};
