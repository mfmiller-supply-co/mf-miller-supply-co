import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export {
    Kbd,
    type KbdProps,
    StatusNotice,
    type StatusNoticeProps,
    type StatusNoticeTone,
    StudioMark,
    type StudioMarkProps,
} from "@mfmiller-supply-co/ui/primitives";

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}
