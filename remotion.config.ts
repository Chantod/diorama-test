import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
// Frame 3D berat (post chain + 2 dunia saat crossfade) >30 dtk/frame di SwiftShader —
// timeout default 30 dtk membuat render BalasDendamEp1V3 gagal di frame 1012. 180 dtk.
Config.setTimeoutInMilliseconds(180000);
