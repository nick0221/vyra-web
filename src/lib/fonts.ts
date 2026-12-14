import { Fraunces, Geist_Mono, Instrument_Sans } from "next/font/google";

/**
 * VYRA type system.
 *
 * display — Fraunces: variable editorial serif. Deliberately unexpected for an
 *           automotive brand; carries the "quiet specialist" positioning.
 * sans    — Instrument Sans: characterful grotesque for body and UI copy.
 * mono    — Geist Mono: instrumentation type for specs, prices and references.
 *
 * All three are self-hosted at build time by next/font, so no requests are made
 * to Google from the browser.
 */

export const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const fontVariables = `${display.variable} ${sans.variable} ${mono.variable}`;
