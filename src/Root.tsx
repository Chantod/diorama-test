import React from "react";
import { Composition } from "remotion";
import { DioramaTest } from "./DioramaTest";
import { GorenganHaru60 } from "./gorengan/GorenganHaru60";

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
  </>
);
