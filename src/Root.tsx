import React from "react";
import { Composition } from "remotion";
import { DioramaTest } from "./DioramaTest";
import { GorenganHaru60 } from "./gorengan/GorenganHaru60";
import { GorenganBisnis60 } from "./bisnis/GorenganBisnis60";
import { StickmanStory30 } from "./stickman-story/StickmanStory30";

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
  </>
);
