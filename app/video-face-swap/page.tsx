import { VideoFaceSwapPage, videoFaceSwapMetadata } from "../components/video-face-swap-page";

export const metadata = videoFaceSwapMetadata("en");

export default function Page() {
  return <VideoFaceSwapPage lang="en" />;
}
