const CATEGORY_COLORS: Record<string, { fill: string; stroke: string }> = {
  길거리: { fill: "#f97316", stroke: "#ea580c" },
  시장: { fill: "#10b981", stroke: "#059669" },
  분식: { fill: "#ef4444", stroke: "#dc2626" },
  베이커리: { fill: "#f59e0b", stroke: "#d97706" },
  글로벌: { fill: "#3b82f6", stroke: "#2563eb" },
  카페: { fill: "#8b5cf6", stroke: "#7c3aed" },
  default: { fill: "#64748b", stroke: "#475569" },
};

export const getRatingTier = (rating: number) => {
  if (rating >= 4.7) {
    return { size: 44, glow: 0.35 };
  }
  if (rating >= 4.4) {
    return { size: 40, glow: 0.25 };
  }
  return { size: 36, glow: 0.18 };
};

const buildFishBunSvg = (rating: number) => {
  const tier = getRatingTier(rating);
  const badgeRadius = tier.size >= 44 ? 12 : 10;
  const badgeFont = tier.size >= 44 ? 12 : 11;
  const glow = Math.round(tier.glow * 100);
  return [
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
    "<defs>",
    "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>",
    "<feGaussianBlur in='SourceGraphic' stdDeviation='1.6'/>",
    "</filter>",
    "</defs>",
    `<circle cx='32' cy='36' r='${tier.size / 2 + 6}' fill='#f59e0b' opacity='${glow / 100}' filter='url(#soft)'/>`,
    "<g transform='translate(8 12)'>",
    "<path d='M6 26c4-8 12-14 24-14 9 0 16 3 20 7 2 2 2 6-1 8-5 4-12 7-20 9-9 2-18 1-23-2-4-2-4-6 0-8z' fill='#f6b26b' stroke='#b45309' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/>",
    "<path d='M46 18c4-2 7-2 9-1 2 1 1 4-1 5-2 2-5 3-8 4' fill='none' stroke='#b45309' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/>",
    "<path d='M10 28c3 3 9 4 14 4 6 0 12-1 18-3' fill='none' stroke='#c2410c' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round' opacity='0.9'/>",
    "<path d='M14 34c3 2 7 3 12 3 5 0 10-1 14-3' fill='none' stroke='#c2410c' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round' opacity='0.8'/>",
    "<circle cx='18' cy='24' r='1.6' fill='#9a3412'/>",
    "<circle cx='26' cy='22' r='1.6' fill='#9a3412'/>",
    "<circle cx='34' cy='22' r='1.6' fill='#9a3412'/>",
    "<circle cx='42' cy='24' r='1.6' fill='#9a3412'/>",
    "</g>",
    `<circle cx='32' cy='14' r='${badgeRadius}' fill='#fff3d6' stroke='#b45309' stroke-width='2'/>`,
    `<text x='32' y='18' text-anchor='middle' font-size='${badgeFont}' font-family='"Trebuchet MS", "Comic Sans MS", "Arial", sans-serif' fill='#7c2d12' font-weight='700'>${rating.toFixed(1)}</text>`,
    "</svg>",
  ].join("");
};

const buildSkewerSvg = (rating: number, accent: string) => {
  const tier = getRatingTier(rating);
  const badgeRadius = tier.size >= 44 ? 12 : 10;
  const badgeFont = tier.size >= 44 ? 12 : 11;
  const glow = Math.round(tier.glow * 100);
  return [
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
    "<defs>",
    "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>",
    "<feGaussianBlur in='SourceGraphic' stdDeviation='1.6'/>",
    "</filter>",
    "</defs>",
    `<circle cx='32' cy='36' r='${tier.size / 2 + 6}' fill='${accent}' opacity='${glow / 100}' filter='url(#soft)'/>`,
    "<g transform='translate(14 10)'>",
    "<path d='M8 46l16-34' stroke='#8f4f2d' stroke-width='2.4' stroke-linecap='round'/>",
    "<rect x='10' y='10' width='22' height='9' rx='4.5' fill='#f6b26b' stroke='#b45309' stroke-width='2'/>",
    "<rect x='8' y='20' width='24' height='9' rx='4.5' fill='#f1a45b' stroke='#b45309' stroke-width='2'/>",
    "<rect x='6' y='30' width='24' height='9' rx='4.5' fill='#e9964b' stroke='#b45309' stroke-width='2'/>",
    "<path d='M10 16c4 2 10 2 14 0' stroke='#c2410c' stroke-width='1.6' stroke-linecap='round'/>",
    "<path d='M8 26c4 2 12 2 16 0' stroke='#c2410c' stroke-width='1.4' stroke-linecap='round'/>",
    "<path d='M6 36c4 2 12 2 16 0' stroke='#c2410c' stroke-width='1.2' stroke-linecap='round'/>",
    "<circle cx='28' cy='15' r='1.6' fill='#c2410c'/>",
    "<circle cx='26' cy='26' r='1.6' fill='#c2410c'/>",
    "<circle cx='24' cy='36' r='1.6' fill='#c2410c'/>",
    "</g>",
    `<circle cx='32' cy='14' r='${badgeRadius}' fill='#fff3d6' stroke='#b45309' stroke-width='2'/>`,
    `<text x='32' y='18' text-anchor='middle' font-size='${badgeFont}' font-family='"Trebuchet MS", "Comic Sans MS", "Arial", sans-serif' fill='#7c2d12' font-weight='700'>${rating.toFixed(1)}</text>`,
    "</svg>",
  ].join("");
};

const buildDumplingSvg = (rating: number, accent: string) => {
  const tier = getRatingTier(rating);
  const badgeRadius = tier.size >= 44 ? 12 : 10;
  const badgeFont = tier.size >= 44 ? 12 : 11;
  const glow = Math.round(tier.glow * 100);
  return [
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
    "<defs>",
    "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>",
    "<feGaussianBlur in='SourceGraphic' stdDeviation='1.6'/>",
    "</filter>",
    "</defs>",
    `<circle cx='32' cy='36' r='${tier.size / 2 + 6}' fill='${accent}' opacity='${glow / 100}' filter='url(#soft)'/>`,
    "<g transform='translate(10 16)'>",
    "<path d='M2 20c3-10 12-16 20-16 10 0 20 7 22 16 1 6-4 10-12 12-10 3-20 2-26-2-5-3-6-7-4-10z' fill='#f4d7b7' stroke='#b45309' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>",
    "<path d='M8 18c3-3 7-4 12-4 6 0 10 2 14 4' fill='none' stroke='#c2410c' stroke-width='1.4' stroke-linecap='round' opacity='0.8'/>",
    "<path d='M6 22c4-2 10-3 14-3 6 0 12 1 16 3' fill='none' stroke='#c2410c' stroke-width='1.2' stroke-linecap='round' opacity='0.7'/>",
    "<path d='M12 14c2 2 4 2 6 0' stroke='#c2410c' stroke-width='1.2' stroke-linecap='round' opacity='0.7'/>",
    "</g>",
    `<circle cx='32' cy='14' r='${badgeRadius}' fill='#fff3d6' stroke='#b45309' stroke-width='2'/>`,
    `<text x='32' y='18' text-anchor='middle' font-size='${badgeFont}' font-family='"Trebuchet MS", "Comic Sans MS", "Arial", sans-serif' fill='#7c2d12' font-weight='700'>${rating.toFixed(1)}</text>`,
    "</svg>",
  ].join("");
};

const buildTteokbokkiSvg = (rating: number, accent: string) => {
  const tier = getRatingTier(rating);
  const badgeRadius = tier.size >= 44 ? 12 : 10;
  const badgeFont = tier.size >= 44 ? 12 : 11;
  const glow = Math.round(tier.glow * 100);
  return [
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
    "<defs>",
    "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>",
    "<feGaussianBlur in='SourceGraphic' stdDeviation='1.6'/>",
    "</filter>",
    "</defs>",
    `<circle cx='32' cy='36' r='${tier.size / 2 + 6}' fill='${accent}' opacity='${glow / 100}' filter='url(#soft)'/>`,
    "<g transform='translate(12 10)'>",
    "<path d='M6 18h28l-2 20c0 6-5 10-12 10s-12-4-12-10z' fill='#fef3c7' stroke='#b45309' stroke-width='2' stroke-linejoin='round'/>",
    "<path d='M8 22h24l-2 14c0 4-4 7-10 7s-10-3-10-7z' fill='#ef4444' stroke='#b91c1c' stroke-width='1.6' stroke-linejoin='round'/>",
    "<path d='M12 26c4 2 8 2 12 0' stroke='#fecaca' stroke-width='1.6' stroke-linecap='round'/>",
    "<path d='M10 30c4 2 12 2 16 0' stroke='#fecaca' stroke-width='1.4' stroke-linecap='round'/>",
    "<rect x='10' y='14' width='6' height='8' rx='3' fill='#fff7ed' stroke='#b45309' stroke-width='1.6'/>",
    "<rect x='24' y='14' width='6' height='8' rx='3' fill='#fff7ed' stroke='#b45309' stroke-width='1.6'/>",
    "</g>",
    `<circle cx='32' cy='14' r='${badgeRadius}' fill='#fff3d6' stroke='#b45309' stroke-width='2'/>`,
    `<text x='32' y='18' text-anchor='middle' font-size='${badgeFont}' font-family='"Trebuchet MS", "Comic Sans MS", "Arial", sans-serif' fill='#7c2d12' font-weight='700'>${rating.toFixed(1)}</text>`,
    "</svg>",
  ].join("");
};

const buildCroissantSvg = (rating: number, accent: string) => {
  const tier = getRatingTier(rating);
  const badgeRadius = tier.size >= 44 ? 12 : 10;
  const badgeFont = tier.size >= 44 ? 12 : 11;
  const glow = Math.round(tier.glow * 100);
  return [
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
    "<defs>",
    "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>",
    "<feGaussianBlur in='SourceGraphic' stdDeviation='1.6'/>",
    "</filter>",
    "</defs>",
    `<circle cx='32' cy='36' r='${tier.size / 2 + 6}' fill='${accent}' opacity='${glow / 100}' filter='url(#soft)'/>`,
    "<g transform='translate(8 16)'>",
    "<path d='M10 20c2-8 8-12 14-12 7 0 14 5 16 12 1 5-2 8-8 10-6 2-14 2-20 0-6-2-7-6-2-10z' fill='#f7c679' stroke='#b45309' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>",
    "<path d='M14 20c2-4 6-6 10-6 5 0 9 3 10 6' fill='none' stroke='#c2410c' stroke-width='1.4' stroke-linecap='round' opacity='0.8'/>",
    "<path d='M12 24c3 2 8 3 12 3 5 0 10-1 12-3' fill='none' stroke='#c2410c' stroke-width='1.2' stroke-linecap='round' opacity='0.7'/>",
    "</g>",
    `<circle cx='32' cy='14' r='${badgeRadius}' fill='#fff3d6' stroke='#b45309' stroke-width='2'/>`,
    `<text x='32' y='18' text-anchor='middle' font-size='${badgeFont}' font-family='"Trebuchet MS", "Comic Sans MS", "Arial", sans-serif' fill='#7c2d12' font-weight='700'>${rating.toFixed(1)}</text>`,
    "</svg>",
  ].join("");
};

const buildTacoSvg = (rating: number, accent: string) => {
  const tier = getRatingTier(rating);
  const badgeRadius = tier.size >= 44 ? 12 : 10;
  const badgeFont = tier.size >= 44 ? 12 : 11;
  const glow = Math.round(tier.glow * 100);
  return [
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
    "<defs>",
    "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>",
    "<feGaussianBlur in='SourceGraphic' stdDeviation='1.6'/>",
    "</filter>",
    "</defs>",
    `<circle cx='32' cy='36' r='${tier.size / 2 + 6}' fill='${accent}' opacity='${glow / 100}' filter='url(#soft)'/>`,
    "<g transform='translate(8 16)'>",
    "<path d='M10 22c3-8 10-12 18-12 9 0 16 5 18 12 1 5-2 8-9 10-8 2-16 2-22 0-7-2-8-6-5-10z' fill='#f7d26a' stroke='#b45309' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>",
    "<path d='M16 20c4-2 12-2 16 0' stroke='#65a30d' stroke-width='2' stroke-linecap='round'/>",
    "<path d='M14 24c4 2 8 2 14 0' stroke='#ef4444' stroke-width='2' stroke-linecap='round'/>",
    "<circle cx='20' cy='18' r='1.6' fill='#a16207'/>",
    "<circle cx='30' cy='18' r='1.6' fill='#a16207'/>",
    "</g>",
    `<circle cx='32' cy='14' r='${badgeRadius}' fill='#fff3d6' stroke='#b45309' stroke-width='2'/>`,
    `<text x='32' y='18' text-anchor='middle' font-size='${badgeFont}' font-family='"Trebuchet MS", "Comic Sans MS", "Arial", sans-serif' fill='#7c2d12' font-weight='700'>${rating.toFixed(1)}</text>`,
    "</svg>",
  ].join("");
};

const buildPretzelSvg = (rating: number, accent: string) => {
  const tier = getRatingTier(rating);
  const badgeRadius = tier.size >= 44 ? 12 : 10;
  const badgeFont = tier.size >= 44 ? 12 : 11;
  const glow = Math.round(tier.glow * 100);
  return [
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>",
    "<defs>",
    "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>",
    "<feGaussianBlur in='SourceGraphic' stdDeviation='1.6'/>",
    "</filter>",
    "</defs>",
    `<circle cx='32' cy='36' r='${tier.size / 2 + 6}' fill='${accent}' opacity='${glow / 100}' filter='url(#soft)'/>`,
    "<g transform='translate(10 16)'>",
    "<path d='M12 10c4-4 10-4 14 0 4 4 4 10 0 14-2 2-4 4-6 6-2-2-4-4-6-6-4-4-4-10 0-14z' fill='none' stroke='#b45309' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/>",
    "<path d='M32 10c4-4 10-4 14 0 4 4 4 10 0 14-2 2-4 4-6 6-2-2-4-4-6-6-4-4-4-10 0-14z' fill='none' stroke='#b45309' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/>",
    "<path d='M16 30c4 4 12 4 16 0' fill='none' stroke='#b45309' stroke-width='2.2' stroke-linecap='round'/>",
    "<path d='M22 14c2 2 4 6 2 10' stroke='#c2410c' stroke-width='1.4' stroke-linecap='round' opacity='0.7'/>",
    "<path d='M38 14c2 2 4 6 2 10' stroke='#c2410c' stroke-width='1.4' stroke-linecap='round' opacity='0.7'/>",
    "</g>",
    `<circle cx='32' cy='14' r='${badgeRadius}' fill='#fff3d6' stroke='#b45309' stroke-width='2'/>`,
    `<text x='32' y='18' text-anchor='middle' font-size='${badgeFont}' font-family='"Trebuchet MS", "Comic Sans MS", "Arial", sans-serif' fill='#7c2d12' font-weight='700'>${rating.toFixed(1)}</text>`,
    "</svg>",
  ].join("");
};

export const buildMarkerSvg = (category: string, rating: number) => {
  const colors = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.default;
  switch (category) {
    case "길거리":
      return buildSkewerSvg(rating, colors.fill);
    case "시장":
      return buildDumplingSvg(rating, colors.fill);
    case "분식":
      return buildTteokbokkiSvg(rating, colors.fill);
    case "베이커리":
      return buildCroissantSvg(rating, colors.fill);
    case "글로벌":
      return buildTacoSvg(rating, colors.fill);
    case "카페":
      return buildPretzelSvg(rating, colors.fill);
    default:
      return buildFishBunSvg(rating);
  }
};
