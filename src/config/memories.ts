/** Photos on the walls. Cropped copies live in public/photos; `w`/`h` are the file's pixels, so nothing is ever stretched. */
export interface Memory { src: string; w: number; h: number; title: string }

export const memories = {
  "tea-garden": { src: "/photos/memories/tea-garden.jpg", w: 508, h: 760, title: "tea garden" },
  ganga: { src: "/photos/memories/ganga.jpg", w: 521, h: 760, title: "boat day" },
  howrah: { src: "/photos/memories/howrah.jpg", w: 720, h: 720, title: "Howrah Bridge" },
  darjeeling: { src: "/photos/memories/darjeeling.jpg", w: 629, h: 720, title: "town in the clouds" },
  "prayer-flags": { src: "/photos/memories/prayer-flags.jpg", w: 707, h: 760, title: "prayer flags" },
  balcony: { src: "/photos/memories/balcony.jpg", w: 632, h: 760, title: "balcony view" },
  mirik: { src: "/photos/memories/mirik.jpg", w: 960, h: 672, title: "big sky, small me" },
  humayun: { src: "/photos/memories/humayun.jpg", w: 604, h: 820, title: "Humayun's Tomb" },
  christmas: { src: "/photos/memories/christmas.jpg", w: 645, h: 860, title: "christmas corner" },
  "on-stage": { src: "/photos/memories/on-stage.jpg", w: 900, h: 600, title: "on the mic" },
  "street-play": { src: "/photos/memories/street-play.jpg", w: 645, h: 860, title: "anything for the play" },
  "green-corner": { src: "/photos/memories/green-corner.jpg", w: 900, h: 600, title: "green corner" },
} satisfies Record<string, Memory>;
export type MemoryId = keyof typeof memories;

/** Painted by Aditi. */
export const paintings = {
  "mr-bean": { src: "/photos/paintings/mr-bean.jpg", w: 528, h: 482, title: "Mr. Bean, but make it pop art" },
  "hat-lady": { src: "/photos/paintings/hat-lady.jpg", w: 643, h: 690, title: "the hat lady" },
  "cat-eye": { src: "/photos/paintings/cat-eye.jpg", w: 420, h: 606, title: "cat-eye glasses" },
} satisfies Record<string, Memory>;
export type PaintingId = keyof typeof paintings;
