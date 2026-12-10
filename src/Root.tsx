import React from "react";
import { Composition } from "remotion";
import { DioramaTest } from "./DioramaTest";
import { GorenganHaru60 } from "./gorengan/GorenganHaru60";
import { GorenganBisnis60 } from "./bisnis/GorenganBisnis60";
import { StickmanStory30 } from "./stickman-story/StickmanStory30";
import { StickmanStoryEp2 } from "./stickman-story/StickmanStoryEp2";
import { StickmanKopiHitam } from "./stickman-kopi/StickmanKopiHitam";
import { StickmanPengangguran } from "./stickman-pengangguran/StickmanPengangguran";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="DioramaTest"
      component={DioramaTest}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="GorenganHaru60"
      component={GorenganHaru60}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="GorenganTest10"
      component={GorenganHaru60}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="GorenganBisnis60"
      component={GorenganBisnis60}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="GorenganBisnisTest"
      component={GorenganBisnis60}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanStory30"
      component={StickmanStory30}
      durationInFrames={1005}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanStoryTest"
      component={StickmanStory30}
      durationInFrames={192}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanStoryEp2"
      component={StickmanStoryEp2}
      durationInFrames={886}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanStoryEp2Test"
      component={StickmanStoryEp2}
      durationInFrames={202}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanKopiHitam"
      component={StickmanKopiHitam}
      durationInFrames={975}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanKopiTest"
      component={StickmanKopiHitam}
      durationInFrames={182}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanPengangguran"
      component={StickmanPengangguran}
      durationInFrames={1110}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanPengangguranTest"
      component={StickmanPengangguran}
      durationInFrames={191}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
