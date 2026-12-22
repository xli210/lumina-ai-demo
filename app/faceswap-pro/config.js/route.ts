import { FACESWAP_PRO_CREDITS_PER_FACE } from "@/lib/faceswap-pro";
import { faceswapGateway } from "@/lib/faceswap-pro-server";

export const dynamic = "force-dynamic";

/**
 * /faceswap-pro/config.js: what the FaceSwap Pro pages (public/faceswap-pro) need from this deployment. An empty address
 * means the tool is not open here: the page says so and offers Nano FaceStudio Online.
 */
export function GET() {
  const js = `window.FS_CONFIG=${JSON.stringify({ api: faceswapGateway() ?? "", price: FACESWAP_PRO_CREDITS_PER_FACE })};`;
  return new Response(js, {
    headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "no-store" },
  });
}
