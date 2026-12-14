import type { ChapterId } from "./chapters";

/**
 * Footage for The Journey: free clips from Pexels (Pexels licence: free for commercial use,
 * credit not required). The owner confirmed no shoot is needed, so these stay. Files live in
 * public/journey/ as the 960×540 versions.
 */
export type Clip = { src: string; by: string; page: string };

const clip = (file: string, by: string, page: string): Clip => ({ src: `/journey/${file}.mp4`, by, page });

export const FOOTAGE: Record<ChapterId, Clip[]> = {
  quote: [clip("book", "Kaboompics", "https://www.pexels.com/video/woman-texting-on-her-phone-8142388/")],
  book: [
    clip("weigh", "Gustavo Fring", "https://www.pexels.com/video/a-delivery-man-holding-a-clipboard-and-looking-at-boxes-6637312/"),
  ],
  pickup: [
    clip("pickup", "Kampus Production", "https://www.pexels.com/video/man-receiving-a-package-6682261/"),
    clip("pack-1", "RDNE Stock project", "https://www.pexels.com/video/a-man-putting-stuff-inside-the-box-7464095/"),
    clip("pack-2", "Tima Miroshnichenko", "https://www.pexels.com/video/sealing-cardboard-box-with-adhesive-tape-6169088/"),
  ],
  paperwork: [clip("document", "Kampus Production", "https://www.pexels.com/video/person-putting-sticker-in-a-box-7855145/")],
  air: [
    clip("load-2", "Artem Podrez", "https://www.pexels.com/video/man-loading-boxes-into-van-5043428/"),
    clip("air", "Dave Planes", "https://www.pexels.com/video/cargolux-boeing-747-flying-in-clear-sky-34923822/"),
  ],
  tracked: [clip("customs", "Erkan Avanoğlu", "https://www.pexels.com/video/packages-moving-on-a-conveyor-belt-5903898/")],
  delivered: [
    clip("last-mile", "Kindel Media", "https://www.pexels.com/video/close-up-view-of-a-man-driving-a-van-6868114/"),
    clip("delivered", "Kindel Media", "https://www.pexels.com/video/woman-opening-a-box-6994900/"),
  ],
};
