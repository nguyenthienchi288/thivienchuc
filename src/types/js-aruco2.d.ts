declare module 'js-aruco2' {
  export interface ArucoPoint {
    x: number;
    y: number;
  }

  export interface ArucoMarker {
    id: number;
    corners: [ArucoPoint, ArucoPoint, ArucoPoint, ArucoPoint];
    hammingDistance: number;
  }

  export interface ArucoImageLike {
    width: number;
    height: number;
    data: Uint8ClampedArray | Uint8Array | number[];
  }

  export interface ArucoDictionaryDef {
    nBits: number;
    tau: number | null;
    codeList: Array<number | string | number[]>;
  }

  export class ArucoDictionary {
    codes: Record<string, { id: number }>;
    codeList: string[];
    tau: number;
    nBits: number;
    markSize: number;
    dicName: string;
    constructor(dicName: string);
    generateSVG(id: number): string;
    find(bits: number[][]): { id: number; distance: number } | null;
  }

  export interface ArucoDetectorConfig {
    dictionaryName?: string;
    maxHammingDistance?: number;
  }

  export class ArucoDetector {
    dictionary: ArucoDictionary;
    constructor(config?: ArucoDetectorConfig);
    detect(image: ArucoImageLike): ArucoMarker[];
    detectImage(width: number, height: number, data: Uint8ClampedArray | Uint8Array | number[]): ArucoMarker[];
  }

  export interface ArucoNamespace {
    DICTIONARIES: Record<string, ArucoDictionaryDef>;
    Dictionary: typeof ArucoDictionary;
    Detector: typeof ArucoDetector;
    Marker: new (
      id: number,
      corners: [ArucoPoint, ArucoPoint, ArucoPoint, ArucoPoint],
      hammingDistance: number
    ) => ArucoMarker;
  }

  export const AR: ArucoNamespace;
  const exported: { AR: ArucoNamespace };
  export default exported;
}

declare module 'js-aruco2/src/dictionaries/aruco_4x4_1000.js' {
  import type { ArucoNamespace } from 'js-aruco2';
  export const AR: ArucoNamespace;
}
