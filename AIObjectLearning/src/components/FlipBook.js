import React, { useCallback, useMemo, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    Easing,
    clamp,
    runOnJS,
    useAnimatedStyle,
    useDerivedValue,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

/**
 * FlipBook (Reanimated + Gesture Handler)
 *
 * Realistic page turn using stacked pages:
 * - Next/previous page is rendered underneath.
 * - Current page rotates along Y-axis from the page edge.
 * - Pan gesture controls rotation progress in real time.
 *
 * Notes:
 * - Swipe LEFT: rotate current page around RIGHT edge (0° → -180°)
 * - Swipe RIGHT: rotate current page around LEFT edge (0° → +180°)
 */

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

function normalizePages(pages) {
    return (pages || []).map((p, index) => ({
        key: String(index),
        render: p.render,
        backgroundColor: p.backgroundColor,
    }));
}

export default function FlipBook({ pages }) {
    const data = useMemo(() => normalizePages(pages), [pages]);
    const [pageIndex, setPageIndex] = useState(0);

    // progress: 0 → 1 (turn complete)
    const progress = useSharedValue(0);
    // direction: -1 for NEXT (swipe left), +1 for PREV (swipe right)
    const direction = useSharedValue(-1);

    const hasNext = pageIndex < data.length - 1;
    const hasPrev = pageIndex > 0;

    const goNext = useCallback(() => {
        setPageIndex((prev) => Math.min(prev + 1, data.length - 1));
    }, [data.length]);

    const goPrev = useCallback(() => {
        setPageIndex((prev) => Math.max(prev - 1, 0));
    }, []);

    const commitTurn = useCallback(
        (dir) => {
            if (dir === -1) {
                goNext();
            } else {
                goPrev();
            }
        },
        [goNext, goPrev],
    );

    const currentPage = data[pageIndex];
    const nextPage = hasNext ? data[pageIndex + 1] : null;
    const prevPage = hasPrev ? data[pageIndex - 1] : null;

    // Derived rotation in degrees
    const rotationDeg = useDerivedValue(() => {
        'worklet';
        // direction -1: 0 → -180, direction +1: 0 → +180
        return direction.value * progress.value * 180;
    });

    // Shadow intensity near the turning edge
    const edgeShadowOpacity = useDerivedValue(() => {
        'worklet';
        // strongest in the middle of the flip
        const mid = 1 - Math.abs(0.5 - progress.value) * 2;
        return clamp(mid, 0, 1) * 0.35;
    });

    const pageTurnStyle = useAnimatedStyle(() => {
        'worklet';
        // Rotate around the correct edge by shifting origin.
        // Default origin is center; translate to edge, rotate, translate back.
        const originShift = direction.value === -1 ? SCREEN_WIDTH / 2 : -SCREEN_WIDTH / 2;
        const rotateY = `${rotationDeg.value}deg`;

        return {
            transform: [
                { perspective: 1200 },
                { translateX: originShift },
                { rotateY },
                { translateX: -originShift },
            ],
        };
    });

    const shadowStyle = useAnimatedStyle(() => {
        'worklet';
        // Place shadow on the turning edge.
        const onRightEdge = direction.value === -1;
        return {
            opacity: edgeShadowOpacity.value,
            transform: [{ translateX: onRightEdge ? SCREEN_WIDTH - SHADOW_WIDTH : 0 }],
        };
    });

    const underneath = direction.value === -1 ? nextPage : prevPage;

    const pan = useMemo(() => {
        return Gesture.Pan()
            .onBegin(() => {
                'worklet';
                // If user is at the ends, keep progress at 0.
                progress.value = 0;
            })
            .onUpdate((evt) => {
                'worklet';
                const x = evt.translationX;

                // Decide direction dynamically based on drag sign.
                if (x < 0) {
                    // swipe left: next
                    if (!hasNext) {
                        progress.value = 0;
                        return;
                    }
                    direction.value = -1;
                    progress.value = clamp(-x / SCREEN_WIDTH, 0, 1);
                } else {
                    // swipe right: prev
                    if (!hasPrev) {
                        progress.value = 0;
                        return;
                    }
                    direction.value = 1;
                    progress.value = clamp(x / SCREEN_WIDTH, 0, 1);
                }
            })
            .onEnd((evt) => {
                'worklet';
                const velocityX = evt.velocityX;

                const shouldComplete =
                    progress.value > 0.5 ||
                    (direction.value === -1 ? velocityX < -600 : velocityX > 600);

                const target = shouldComplete ? 1 : 0;

                progress.value = withTiming(
                    target,
                    {
                        duration: 280,
                        easing: Easing.out(Easing.cubic),
                    },
                    (finished) => {
                        'worklet';
                        if (!finished) return;
                        if (target === 1) {
                            runOnJS(commitTurn)(direction.value);
                        }
                        // Reset for the next gesture
                        progress.value = 0;
                    },
                );
            });
    }, [commitTurn, hasNext, hasPrev, progress, direction]);

    return (
        <GestureDetector gesture={pan}>
            <View style={styles.container}>
                {/* Underneath page (next or prev) */}
                {underneath ? (
                    <View
                        style={[
                            styles.page,
                            { backgroundColor: underneath.backgroundColor },
                        ]}>
                        {underneath.render()}
                    </View>
                ) : (
                    <View style={[styles.page, { backgroundColor: '#000' }]} />
                )}

                {/* Current page turning on top */}
                {currentPage ? (
                    <Animated.View
                        style={[
                            styles.page,
                            { backgroundColor: currentPage.backgroundColor },
                            styles.topPage,
                            pageTurnStyle,
                        ]}>
                        {currentPage.render()}

                        {/* Edge shadow for depth */}
                        <Animated.View style={[styles.edgeShadow, shadowStyle]} />
                    </Animated.View>
                ) : null}
            </View>
        </GestureDetector>
    );
}

const SHADOW_WIDTH = 26;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
    page: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
    topPage: {
        zIndex: 10,
    },
    edgeShadow: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: SHADOW_WIDTH,
        backgroundColor: '#000',
    },
});
