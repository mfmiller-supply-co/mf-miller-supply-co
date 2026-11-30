"use client";

import { type CSSProperties, type RefObject, type TouchEvent, useCallback, useRef, useState } from "react";

interface UseSwipeToDismissOptions {
    onDismiss: () => void;
    scrollRef?: RefObject<HTMLElement | null>;
    thresholdPx?: number;
    velocityThreshold?: number;
    enabled?: boolean;
}

/**
 * Native-feeling touch swipe-down-to-dismiss gesture for mobile bottom sheets.
 * Uses synchronous refs for gesture state so fast downward thumb flicks never read stale React state.
 */
export function useSwipeToDismiss({
    onDismiss,
    scrollRef,
    thresholdPx = 80,
    velocityThreshold = 0.45,
    enabled = true,
}: UseSwipeToDismissOptions) {
    const [dragY, setDragY] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const startYRef = useRef(0);
    const startXRef = useRef(0);
    const startTimeRef = useRef(0);
    const activeRef = useRef(false);
    const fromHandleRef = useRef(false);
    const lockedScrollRef = useRef(false);
    const draggingRef = useRef(false);
    const dragYRef = useRef(0);

    const beginTracking = useCallback(
        (event: TouchEvent, fromHandle: boolean) => {
            if (!enabled || event.touches.length !== 1) {
                return;
            }
            const touch = event.touches[0];
            if (!touch) {
                return;
            }
            startYRef.current = touch.clientY;
            startXRef.current = touch.clientX;
            startTimeRef.current = Date.now();
            fromHandleRef.current = fromHandle;
            lockedScrollRef.current = false;
            draggingRef.current = false;
            dragYRef.current = 0;

            const scrollTop = scrollRef?.current?.scrollTop ?? 0;
            activeRef.current = fromHandle || scrollTop <= 1;
        },
        [enabled, scrollRef],
    );

    const handleTouchMove = useCallback(
        (event: TouchEvent) => {
            if (!enabled || !activeRef.current || lockedScrollRef.current) {
                return;
            }
            const touch = event.touches[0];
            if (!touch) {
                return;
            }

            const dy = touch.clientY - startYRef.current;
            const dx = Math.abs(touch.clientX - startXRef.current);

            if (!draggingRef.current) {
                if (dy < 6) {
                    if (!fromHandleRef.current && dy < -6) {
                        lockedScrollRef.current = true;
                        activeRef.current = false;
                    }
                    return;
                }
                if (dx > dy && !fromHandleRef.current) {
                    lockedScrollRef.current = true;
                    activeRef.current = false;
                    return;
                }
                if (!fromHandleRef.current && (scrollRef?.current?.scrollTop ?? 0) > 1) {
                    lockedScrollRef.current = true;
                    activeRef.current = false;
                    return;
                }
                if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                }
                draggingRef.current = true;
                setIsDragging(true);
            }

            const clamped = Math.max(0, dy);
            dragYRef.current = clamped;
            setDragY(clamped);
        },
        [enabled, scrollRef],
    );

    const handleTouchEnd = useCallback(() => {
        if (!activeRef.current && !draggingRef.current) {
            return;
        }
        const wasDragging = draggingRef.current;
        const finalDragY = dragYRef.current;

        activeRef.current = false;
        lockedScrollRef.current = false;
        draggingRef.current = false;
        dragYRef.current = 0;

        if (!wasDragging) {
            return;
        }

        const elapsed = Math.max(1, Date.now() - startTimeRef.current);
        const velocity = finalDragY / elapsed;
        const shouldDismiss = finalDragY >= thresholdPx || (finalDragY > 28 && velocity >= velocityThreshold);

        setIsDragging(false);
        setDragY(0);

        if (shouldDismiss) {
            onDismiss();
        }
    }, [onDismiss, thresholdPx, velocityThreshold]);

    const handleProps = {
        onTouchStart: (e: TouchEvent) => beginTracking(e, true),
        onTouchMove: handleTouchMove,
        onTouchEnd: handleTouchEnd,
        onTouchCancel: handleTouchEnd,
    };

    const bodyTouchProps = {
        onTouchStart: (e: TouchEvent) => beginTracking(e, false),
        onTouchMove: handleTouchMove,
        onTouchEnd: handleTouchEnd,
        onTouchCancel: handleTouchEnd,
    };

    const sheetStyle: CSSProperties =
        dragY > 0 || isDragging
            ? {
                  transform: `translateY(${dragY}px)`,
                  transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
              }
            : {};

    const overlayStyle: CSSProperties =
        dragY > 0
            ? {
                  opacity: Math.max(0.15, 1 - dragY / 360),
                  transition: isDragging ? "none" : "opacity 200ms ease-out",
              }
            : {};

    return {
        dragY,
        isDragging,
        handleProps,
        bodyTouchProps,
        sheetStyle,
        overlayStyle,
    };
}
