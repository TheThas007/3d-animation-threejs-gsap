// Main Remotion 1080x1920 @ 30fps composition for the 60s Tamil JCB Hydraulic Arm Cutaway Short
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { JcbWorld } from "./world";
import { HudOverlay } from "./HudOverlay";
import { TOTAL_FRAMES, jcbStateAt } from "./timeline";

export const JCB_FRAMES = TOTAL_FRAMES;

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
  const world = useMemo(() => new JcbWorld(), []);
  const fx = useMemo(
    () => ({
      bloom: new BloomEffect({
        blendFunction: BlendFunction.ADD,
        intensity: 0.44,
        luminanceThreshold: 0.92,
        luminanceSmoothing: 0.22,
        mipmapBlur: true,
        levels: 5,
        radius: 0.52,
      }),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    }),
    []
  );

  const [postHandle] = useState(() => delayRender("jcb postprocessing"));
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

  const st = jcbStateAt(frame);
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

export const JcbShort: React.FC = () => {
  const frame = useCurrentFrame();
  const st = jcbStateAt(frame);

  return (
    <AbsoluteFill style={{ background: "#93c5fd" }}>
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
        camera={{ fov: 40, near: 0.15, far: 380 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <HudOverlay frame={frame} st={st} />
      <Audio src={staticFile("jcb/mix.wav")} />
    </AbsoluteFill>
  );
};
