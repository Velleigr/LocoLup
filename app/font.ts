import localFont from "next/font/local";

export const display = localFont({
  src: "../font/DFVN_GLD_Display_Black.otf",
  variable: "--font-display",
  weight: "400",
  style: "normal",
  display: "swap",
});

export const purenotes = localFont({
  src: "../font/DFVN_Purenotes.otf",
  variable: "--font-purenotes",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
});

export const falcons = localFont({
  src: "../font/1314_The_Old_Falcons.ttf",
  variable: "--font-1314",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
});