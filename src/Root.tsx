import React from "react";
import { Composition } from "remotion";
import { DioramaTest } from "./DioramaTest";
import { GorenganHaru60 } from "./gorengan/GorenganHaru60";
import { GorenganBisnis60 } from "./bisnis/GorenganBisnis60";
import { StickmanStory30 } from "./stickman-story/StickmanStory30";
import { StickmanStoryEp2 } from "./stickman-story/StickmanStoryEp2";
import { StickmanKopiHitam } from "./stickman-kopi/StickmanKopiHitam";
import { StickmanPengangguran } from "./stickman-pengangguran/StickmanPengangguran";
import { StickmanBedulEp1 } from "./stickman-bedul-ep1/StickmanBedulEp1";
import { StickmanBedulWifi } from "./stickman-bedul-wifi/StickmanBedulWifi";
import { KikoKubiV01 } from "./kiko-kubi-v01/KikoKubiV01";
import { BedulBapakPemulung } from "./bedul-pemulung/BedulBapakPemulung";
import { BedulPapercraft } from "./bedul-papercraft/BedulPapercraft";
import { PeruggiaMonaLisa } from "./peruggia-mona-lisa/PeruggiaMonaLisa";
import { PetaIndonesia } from "./peta-indonesia/PetaIndonesia";
import { BedulStikman3D } from "./bedul-stikman3d/BedulStikman3D";
import { Stikman3DTest } from "./stikman3d-test/Stikman3DTest";
import { BedulCartoon3D } from "./bedul-cartoon3d/BedulCartoon3D";
import { BedulTest2D } from "./bedul-test2d/BedulTest2D";
import { BedulTest2DV2 } from "./bedul-test2d/BedulTest2DV2";
import { KainKafanBasah } from "./misteri-dalam-cerita/kain-kafan-basah/KainKafanBasah";
import { KainKafanBasahV2 } from "./misteri-dalam-cerita/kain-kafan-basah/KainKafanBasahV2";
import { KainKafanBasahWayang } from "./misteri-dalam-cerita/kain-kafan-basah/KainKafanBasahWayang";
import { PocongTrial } from "./misteri-dalam-cerita/kain-kafan-basah/PocongTrial";
import { PocongTrialV2 } from "./misteri-dalam-cerita/kain-kafan-basah/PocongTrialV2";
import { PocongTrialV3 } from "./misteri-dalam-cerita/kain-kafan-basah/PocongTrialV3";
import { AnimeTest5s } from "./anime-test5s/AnimeTest5s";
import { BedulStickmanV3 } from "./bedul-stickman/BedulStickmanV3";
import { BedulStickmanV4 } from "./bedul-stickman/BedulStickmanV4";
import { BedulStickmanV5 } from "./bedul-stickman/BedulStickmanV5";
import { BedulStickmanV6 } from "./bedul-stickman/BedulStickmanV6";
import { BedulStickmanV7 } from "./bedul-stickman/BedulStickmanV7";
import { BedulStickmanV8Smile } from "./bedul-stickman/BedulStickmanV8Smile";
import { BedulSimpleLocked } from "./bedul-stickman/BedulSimpleLocked";
import { BedulStickmanV9 } from "./bedul-stickman/BedulStickmanV9";
import { BedulArtline } from "./bedul-artline/BedulArtline";
import { BedulArtlineV2 } from "./bedul-artline/BedulArtlineV2";
import { BedulSimple3D } from "./bedul-simple-3d/BedulSimple3D";
import { BedulKetemuPerempuan } from "./bedul-stickman/BedulKetemuPerempuan";
import { BedulLihatMantan } from "./bedul-simple-3d/BedulLihatMantan";
import { BedulLihatMantanV2 } from "./bedul-simple-3d/BedulLihatMantanV2";
import { BalasDendamEp1 } from "./balas-dendam-ep1/BalasDendamEp1";
import { BalasDendamEp1V3 } from "./balas-dendam-ep1-v3/BalasDendamEp1V3";
import { DramaOtakShort, DRAMAOTAK_FRAMES } from "./drama-otak-antigravity/DramaOtak";
import { BridgeShort as DramaOtakCartoon3DShort, } from "./videos/drama-otak-part1/Bridge";
import { TOTAL as DRAMAOTAK_CARTOON3D_FRAMES } from "./videos/drama-otak-part1/story";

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
    <Composition
      id="StickmanBedulEp1"
      component={StickmanBedulEp1}
      durationInFrames={950}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanBedulEp1Test"
      component={StickmanBedulEp1}
      durationInFrames={168}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanBedulWifi"
      component={StickmanBedulWifi}
      durationInFrames={944}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="StickmanBedulWifiTest"
      component={StickmanBedulWifi}
      durationInFrames={176}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="KikoKubiV01"
      component={KikoKubiV01}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="KikoKubiV01Test"
      component={KikoKubiV01}
      durationInFrames={240}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PeruggiaMonaLisa"
      component={PeruggiaMonaLisa}
      durationInFrames={1893}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PeruggiaMonaLisaTest"
      component={PeruggiaMonaLisa}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ testShot: true }}
    />
    <Composition
      id="BedulPapercraft"
      component={BedulPapercraft}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulPapercraftTest"
      component={BedulPapercraft}
      durationInFrames={270}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ testShot: true }}
    />
    <Composition
      id="PetaIndonesia"
      component={PetaIndonesia}
      durationInFrames={2880}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="PetaIndonesiaTest"
      component={PetaIndonesia}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ testShot: true }}
    />
    <Composition
      id="BedulStikman3D"
      component={BedulStikman3D}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStikman3DTest"
      component={BedulStikman3D}
      durationInFrames={270}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ testShot: true }}
    />
    <Composition
      id="Stikman3DTest10s"
      component={Stikman3DTest}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulCartoon3D"
      component={BedulCartoon3D}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulCartoon3DTest"
      component={BedulCartoon3D}
      durationInFrames={270}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ testShot: true }}
    />
    <Composition
      id="BedulTest2D"
      component={BedulTest2D}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulTest2DV2"
      component={BedulTest2DV2}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="KainKafanBasah"
      component={KainKafanBasah}
      durationInFrames={2084}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="KainKafanBasahV2"
      component={KainKafanBasahV2}
      durationInFrames={2084}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="KainKafanBasahWayang"
      component={KainKafanBasahWayang}
      durationInFrames={2076}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PocongTrial"
      component={PocongTrial}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PocongTrialV2"
      component={PocongTrialV2}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PocongTrialV3"
      component={PocongTrialV3}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="AnimeTest5s"
      component={AnimeTest5s}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStickmanV3"
      component={BedulStickmanV3}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStickmanV4"
      component={BedulStickmanV4}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStickmanV5"
      component={BedulStickmanV5}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStickmanV6"
      component={BedulStickmanV6}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStickmanV7"
      component={BedulStickmanV7}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStickmanV8Smile"
      component={BedulStickmanV8Smile}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulSimpleLocked"
      component={BedulSimpleLocked}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulStickmanV9"
      component={BedulStickmanV9}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulArtline"
      component={BedulArtline}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulArtlineV2"
      component={BedulArtlineV2}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulSimple3D"
      component={BedulSimple3D}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulKetemuPerempuan"
      component={BedulKetemuPerempuan}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulLihatMantan"
      component={BedulLihatMantan}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulLihatMantanV2"
      component={BedulLihatMantanV2}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulBapakPemulung"
      component={BedulBapakPemulung}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BedulBapakPemulungTest"
      component={BedulBapakPemulung}
      durationInFrames={270}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ testShot: true }}
    />
    <Composition
      id="BalasDendamEp1"
      component={BalasDendamEp1}
      durationInFrames={2662}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BalasDendamEp1V3"
      component={BalasDendamEp1V3}
      durationInFrames={2662}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DramaOtakAntigravity"
      component={DramaOtakShort}
      durationInFrames={DRAMAOTAK_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DramaOtakCartoon3D"
      component={DramaOtakCartoon3DShort}
      durationInFrames={DRAMAOTAK_CARTOON3D_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
