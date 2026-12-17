import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export { StudioMark, type StudioMarkProps } from "@mfmiller-supply-co/ui/primitives";

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}
