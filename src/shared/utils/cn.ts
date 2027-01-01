import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const isTypographyToken = (value: string) =>
  /^(en-)?(display|title|heading|body|caption)-\d+(sb|r|b|m)$/.test(value);

const isSpacingToken = (value: string) => /^ds-\d+$/.test(value);

const isRadiusToken = (value: string) => /^ds-(\d+|full)$/.test(value);

const isBorderWidthToken = (value: string) => /^ds-\d+(_\d+)?$/.test(value);

const borderWidths = [isBorderWidthToken];

const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      text: [isTypographyToken],
      spacing: [isSpacingToken],
      radius: [isRadiusToken],
    },
    classGroups: {
      "divide-x": [{ "divide-x": borderWidths }],
      "divide-y": [{ "divide-y": borderWidths }],
      "border-w": [{ border: borderWidths }],
      "border-w-x": [{ "border-x": borderWidths }],
      "border-w-y": [{ "border-y": borderWidths }],
      "border-w-t": [{ "border-t": borderWidths }],
      "border-w-r": [{ "border-r": borderWidths }],
      "border-w-b": [{ "border-b": borderWidths }],
      "border-w-l": [{ "border-l": borderWidths }],
      "border-w-s": [{ "border-s": borderWidths }],
      "border-w-e": [{ "border-e": borderWidths }],
      "border-w-bs": [{ "border-bs": borderWidths }],
      "border-w-be": [{ "border-be": borderWidths }],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => mergeClasses(clsx(inputs));
