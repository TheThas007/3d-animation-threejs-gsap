import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { ElevatorShort, ELEVATOR_FRAMES } from "./videos/elevator/ElevatorShort";
import { AtmShort, ATM_FRAMES } from "./videos/atm/AtmShort";
import { JcbShort, JCB_FRAMES } from "./videos/jcb/JcbShort";
import { HeliShort, HELI_FRAMES } from "./videos/heli/HeliShort";
import { IranaimaduShort, IRANAIMADU_FRAMES } from "./videos/iranaimadu/IranaimaduShort";
import { PambanShort, PAMBAN_FRAMES } from "./videos/pamban/PambanShort";
import { PlaneDoorShort, PLANEDOOR_FRAMES } from "./videos/planedoor/PlaneDoorShort";
import { ChickenShort, CHICKEN_FRAMES, CHICKEN_FPS } from "./videos/chicken/ChickenShort";
import { RailBallastShort, RAILBALLAST_FRAMES } from "./videos/railballast/RailBallastShort";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BridgeShort"
        component={BridgeShort}
        durationInFrames={BRIDGE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ElevatorShort"
        component={ElevatorShort}
        durationInFrames={ELEVATOR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AtmShort"
        component={AtmShort}
        durationInFrames={ATM_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="JcbShort"
        component={JcbShort}
        durationInFrames={JCB_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HeliShort"
        component={HeliShort}
        durationInFrames={HELI_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="IranaimaduShort"
        component={IranaimaduShort}
        durationInFrames={IRANAIMADU_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PambanShort"
        component={PambanShort}
        durationInFrames={PAMBAN_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PlaneDoorShort"
        component={PlaneDoorShort}
        durationInFrames={PLANEDOOR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ChickenShort"
        component={ChickenShort}
        durationInFrames={CHICKEN_FRAMES}
        fps={CHICKEN_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="RailBallastShort"
        component={RailBallastShort}
        durationInFrames={RAILBALLAST_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
