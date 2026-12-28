export type ManualPinProductType = "BOTH" | "WALL_POSTER";

export type ManualPinterestPin = {
  title: string;
  slug: string;
  imageUrl: string;
  href: string;
  pinterestPinId: string;
  skuCode: string;
  productType: ManualPinProductType;
};

export const posterAndTeePins: ManualPinterestPin[] = [
  {
    title: "Dodge Challenger Hellcat",
    slug: "dodge-challenger-hellcat",
    imageUrl: "https://i.pinimg.com/736x/28/61/b4/2861b4e1cbe4261a08f0baf4f0b0aaf2.jpg",
    href: "https://pin.it/59wDzU8t4",
    pinterestPinId: "793478028150687978",
    skuCode: "SU-PIN-793478028150687978",
    productType: "BOTH",
  },
  {
    title: "Porsche GT",
    slug: "porsche-gt",
    imageUrl: "https://i.pinimg.com/736x/ce/88/26/ce88263b3203373a17292940f3a5bd1b.jpg",
    href: "https://pin.it/7Bhz9xAuu",
    pinterestPinId: "793478028150687932",
    skuCode: "SU-PIN-793478028150687932",
    productType: "BOTH",
  },
  {
    title: "Mustang Boss 429",
    slug: "mustang-boss-429",
    imageUrl: "https://i.pinimg.com/736x/a6/6c/cc/a66cccd1c925cd46cbdf0a7ce3e6d7dc.jpg",
    href: "https://pin.it/1VIN8Y59f",
    pinterestPinId: "793478028150473487",
    skuCode: "SU-PIN-793478028150473487",
    productType: "BOTH",
  },
  {
    title: "Dodge Challenger SRT",
    slug: "dodge-challenger-srt",
    imageUrl: "https://i.pinimg.com/736x/78/cb/d0/78cbd057a574498eb97b445f46dfc3f4.jpg",
    href: "https://pin.it/12YSoZV1s",
    pinterestPinId: "793478028150473475",
    skuCode: "SU-PIN-793478028150473475",
    productType: "BOTH",
  },
  {
    title: "Gravity Defies the Speed",
    slug: "gravity-defies-the-speed",
    imageUrl: "https://i.pinimg.com/736x/49/f3/fb/49f3fb86c3fffb23b19457ad0cee999e.jpg",
    href: "https://pin.it/2wSXtLHgO",
    pinterestPinId: "793478028134178473",
    skuCode: "SU-PIN-793478028134178473",
    productType: "BOTH",
  },
];

export const posterOnlyPins: ManualPinterestPin[] = [
  {
    title: "John Wick — Baba Yaga",
    slug: "john-wick-baba-yaga",
    imageUrl: "https://i.pinimg.com/736x/8e/17/ed/8e17edca42ed9fe5a3476f606462ff17.jpg",
    href: "https://pin.it/1RjJuwWXp",
    pinterestPinId: "793478028150472663",
    skuCode: "SU-PIN-793478028150472663",
    productType: "WALL_POSTER",
  },
  {
    title: "Spider-Man poster collage",
    slug: "spider-man-poster-collage",
    imageUrl: "https://i.pinimg.com/736x/9e/3c/71/9e3c71cec47e2874a4447f26e0625474.jpg",
    href: "https://pin.it/3OZ3UVM7d",
    pinterestPinId: "793478028150493289",
    skuCode: "SU-PIN-793478028150493289",
    productType: "WALL_POSTER",
  },
  {
    title: "Porsche 911 Carrera Wall Poster Design",
    slug: "porsche-911-carrera-wall-poster-design",
    imageUrl: "https://i.pinimg.com/736x/ec/86/27/ec86275a78f876656ea989e49b93604e.jpg",
    href: "https://pin.it/4uSky6vIO",
    pinterestPinId: "793478028151308442",
    skuCode: "SU-PIN-793478028151308442",
    productType: "WALL_POSTER",
  },
  {
    title: "Porsche 911 Carrera | Cinematic Car Poster",
    slug: "porsche-911-carrera-cinematic-car-poster",
    imageUrl: "https://i.pinimg.com/736x/45/13/f7/4513f71f25c71ccad34e976adc8314ae.jpg",
    href: "https://pin.it/1VflNK8cw",
    pinterestPinId: "793478028151308624",
    skuCode: "SU-PIN-793478028151308624",
    productType: "WALL_POSTER",
  },
];

export const manualPinGroups = [
  { title: "Poster + tees", pins: posterAndTeePins },
  { title: "Posters", pins: posterOnlyPins },
];
