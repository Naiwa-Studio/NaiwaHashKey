import type { ZipCryptoCrackTarget } from "../types.ts";
import { attackZipCryptoKnownPlaintext } from "./zipKnownPlaintext.ts";
import type { ZipKpaProgress, ZipKpaResult } from "./zipKnownPlaintext.ts";

type InboundMsg =
  | {
      type: "start";
      target: ZipCryptoCrackTarget;
      plaintext: Uint8Array;
      payloadOffset: number;
    }
  | { type: "cancel" };

type OutboundMsg =
  | { type: "progress"; progress: ZipKpaProgress }
  | { type: "complete"; result: ZipKpaResult };

interface WorkerGlobal {
  onmessage: ((event: MessageEvent<InboundMsg>) => void) | null;
  postMessage(msg: OutboundMsg): void;
}

const scope = self as unknown as WorkerGlobal;
let controller: AbortController | null = null;

scope.onmessage = (event) => {
  const msg = event.data;
  if (msg.type === "cancel") {
    controller?.abort();
    return;
  }
  if (msg.type === "start") {
    controller = new AbortController();
    void attackZipCryptoKnownPlaintext({
      target: msg.target,
      plaintext: new Uint8Array(msg.plaintext),
      payloadOffset: msg.payloadOffset,
      signal: controller.signal,
      onProgress: (progress) => {
        scope.postMessage({ type: "progress", progress });
      },
    }).then((result) => {
      scope.postMessage({ type: "complete", result });
    });
  }
};
