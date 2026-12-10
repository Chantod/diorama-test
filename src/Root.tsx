import React from "react";
import { Composition } from "remotion";
import { DioramaTest } from "./DioramaTest";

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
  </>
);
