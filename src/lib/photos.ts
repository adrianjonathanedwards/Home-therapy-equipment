/**
 * Product photos come in two kinds. Most are cut-outs on white: they sit on the
 * grey panel and melt into it (mix-blend-mode: multiply). The rest fill the
 * frame instead: real scenes (a device on a table, on a cloth) and cut-outs on a
 * tinted backdrop (the plasma generator's blue-grey gradient), which would
 * otherwise show as a rectangle inside the panel.
 */
const SCENE_PHOTOS = new Set(['pemf-magnus-pro-x1', 'super-ravo-zapper', 'plazmovy-generator']);

/** True when the product's main photo is a scene that should fill its frame. */
export const isScenePhoto = (productId: string): boolean => SCENE_PHOTOS.has(productId);
