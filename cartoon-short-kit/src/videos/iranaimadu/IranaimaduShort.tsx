// Main Remotion 1080x1920 @ 30fps composition for the 74.5s Tamil Iranaimadu Tank (Kilinochchi, 1902) Cutaway Short
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { IranaimaduWorld } from "./world";
import { HudOverlay } from "./HudOverlay";
import { TOTAL_FRAMES, tankStateAt } from "./timeline";

export const IRANAIMADU_FRAMES = TOTAL_FRAMES;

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
  const world = useMemo(() => new IranaimaduWorld(), []);
  const fx = useMemo(
    () => ({
      bloom: new BloomEffect({
        blendFunction: BlendFunction.ADD,
        intensity: 0.42,
        luminanceThreshold: 0.92,
        luminanceSmoothing: 0.22,
        mipmapBlur: true,
        levels: 5,
        radius: 0.50,
      }),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    }),
    []
  );

  const [postHandle] = useState(() => delayRender("iranaimadu postprocessing"));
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

  const st = tankStateAt(frame);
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

export const IranaimaduShort: React.FC = () => {
  const frame = useCurrentFrame();
  const st = tankStateAt(frame);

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
        camera={{ fov: 42, near: 0.15, far: 420 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <HudOverlay frame={frame} st={st} />
      <Audio src={staticFile("iranaimadu/mix.wav")} />
    </AbsoluteFill>
  );
};
