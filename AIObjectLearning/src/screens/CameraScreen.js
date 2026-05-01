import React, { useRef, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
} from 'react-native';
import {
    Camera,
    useCameraDevice,
    useCameraPermission,
} from 'react-native-vision-camera';
import { useFocusEffect } from '@react-navigation/native';
import ImageLabeling from '@react-native-ml-kit/image-labeling';
import { explainLabel, analyzeImage } from '../services/apiService';
import Tts from 'react-native-tts';

const CameraScreen = ({ navigation }) => {
    console.log("🚀 [CAMERA] CameraScreen mounted");
    
    const cameraRef = useRef(null);
    const { hasPermission, requestPermission } = useCameraPermission();
    const device = useCameraDevice('back');

    const [isActive, setIsActive] = React.useState(false);
    const [isProcessing, setIsProcessing] = React.useState(false);
    const [statusText, setStatusText] = React.useState('Auto-scanning active');

    const LOCALE = 'gu-IN';
    const DETECT_INTERVAL_MS = 900;
    const CONFIDENCE_THRESHOLD = 0.7;
    const COOLDOWN_MS = 7000;

    // Refs for values that need to be read inside setInterval callbacks
    // (avoids stale closure — state values would be captured once and never update)
    const isProcessingRef = useRef(false);
    const lastObjectRef = useRef('');

    // Smoothing: require same label twice
    const candidateLabelRef = useRef('');
    const candidateCountRef = useRef(0);

    // Cooldown per label
    const lastSentByLabelRef = useRef({});

    // Activate camera when screen is focused
    useFocusEffect(
        useCallback(() => {
            setIsActive(true);
            console.log("🚀 [CAMERA] Camera initialized and scanning started");
            return () => {
                setIsActive(false);
                // Reset last object when leaving so re-entering speaks again
                lastObjectRef.current = '';
                candidateLabelRef.current = '';
                candidateCountRef.current = 0;
            };
        }, []),
    );

    // Request permission on mount
    React.useEffect(() => {
        if (!hasPermission) {
            requestPermission();
        }
    }, [hasPermission, requestPermission]);

    // ---------- Gujarati Speech ----------
    const speakGujaratiText = (text) => {
        Tts.setDefaultLanguage(LOCALE);
        Tts.setDefaultRate(0.45);
        Tts.stop();
        Tts.speak(text);
    };

    const speakGujaratiLabel = (objectName) => {
        speakGujaratiText(`આ ${objectName} છે`);
    };

    // ---------- Fallback: old image-upload pipeline (kept temporarily) ----------
    const fallbackDetectViaUpload = async () => {
        if (!cameraRef.current) {
            console.log(" [SCAN] Skipping scan because camera is not available");
            return;
        }
        
        if (isProcessingRef.current) {
            console.log("⏳ [SCAN] Skipping scan because processing is already running");
            return;
        }

        try {
            isProcessingRef.current = true;
            setIsProcessing(true);

            console.log("📸 [SCAN] Capturing frame from camera");
            const photo = await cameraRef.current.takePhoto({
                qualityPrioritization: 'speed',
            });
            console.log("✅ [SCAN] Photo captured:", photo.path);

            console.log("📡 [API] Sending image to backend for analysis");
            const result = await analyzeImage(photo.path);
            console.log("📩 [API] Object detected:", result);

            // Only speak if the detected object is different from the last one
            if (result && result.trim() !== lastObjectRef.current) {
                const cleaned = result.trim();
                lastObjectRef.current = cleaned;
                console.log("🔊 [TTS] Speaking Gujarati:", cleaned);
                speakGujaratiLabel(cleaned);
            } else {
                console.log("⚠️ [SCAN] Same object detected, skipping speech");
            }
        } catch (e) {
            console.log("❌ [ERROR] Detection error:", e);
            console.log("❌ [ERROR] Message:", e?.message);
            console.log("❌ [ERROR] Stack:", e?.stack);
        } finally {
            isProcessingRef.current = false;
            setIsProcessing(false);
        }
    };

    // ---------- Primary: ML Kit label detection + /api/explain ----------
    const detectLabelAndExplain = async () => {
        if (!cameraRef.current) {
            console.log("⏳ [MLKIT] Skipping detection because camera is not available");
            return;
        }

        if (isProcessingRef.current) {
            return;
        }

        try {
            isProcessingRef.current = true;
            setIsProcessing(true);

            // Capture a fast photo locally (no upload)
            const photo = await cameraRef.current.takePhoto({
                qualityPrioritization: 'speed',
            });

            const imagePath = photo.path?.startsWith('file://')
                ? photo.path
                : `file://${photo.path}`;

            const labels = await ImageLabeling.label(imagePath);
            const best = Array.isArray(labels)
                ? labels.reduce((acc, cur) =>
                      !acc || (cur?.confidence ?? 0) > (acc?.confidence ?? 0) ? cur : acc,
                  null)
                : null;

            if (!best || !best.text || (best.confidence ?? 0) < CONFIDENCE_THRESHOLD) {
                setStatusText('Move camera closer / better lighting');
                candidateLabelRef.current = '';
                candidateCountRef.current = 0;
                return;
            }

            const labelText = String(best.text).trim();
            const confidence = Number(best.confidence ?? 0);
            console.log(`[MLKIT] Label detected: ${labelText} (${confidence.toFixed(2)})`);

            // Smoothing: require the same label twice consecutively
            if (candidateLabelRef.current === labelText) {
                candidateCountRef.current += 1;
            } else {
                candidateLabelRef.current = labelText;
                candidateCountRef.current = 1;
            }

            if (candidateCountRef.current < 2) {
                setStatusText('Hold steady…');
                return;
            }

            const normalizedLabel = labelText.toLowerCase();
            const now = Date.now();
            const lastSentAt = lastSentByLabelRef.current[normalizedLabel] ?? 0;

            if (now - lastSentAt < COOLDOWN_MS) {
                setStatusText('Auto-scanning active');
                return;
            }

            // Avoid repeating exact last spoken label even if cooldown map missed casing
            if (normalizedLabel === (lastObjectRef.current || '').toLowerCase()) {
                setStatusText('Auto-scanning active');
                return;
            }

            lastSentByLabelRef.current[normalizedLabel] = now;

            // Send label only to backend for explanation
            try {
                const explanation = await explainLabel({
                    label: labelText,
                    confidence,
                    locale: LOCALE,
                });

                lastObjectRef.current = labelText;
                setStatusText(`Detected: ${labelText}`);
                speakGujaratiText(explanation);
            } catch (backendError) {
                console.log("⚠️ [API] /api/explain failed, speaking label locally");
                console.log("⚠️ [API] Message:", backendError?.message);
                lastObjectRef.current = labelText;
                setStatusText(`Detected: ${labelText}`);
                speakGujaratiLabel(labelText);
            }
        } catch (e) {
            console.log("❌ [ERROR] MLKit detection error:", e);
            console.log("❌ [ERROR] Message:", e?.message);

            // If ML Kit isn't linked or fails, keep the old pipeline usable during rollout
            try {
                await fallbackDetectViaUpload();
            } catch (fallbackError) {
                console.log("❌ [ERROR] Fallback upload pipeline failed:", fallbackError);
            }
        } finally {
            isProcessingRef.current = false;
            setIsProcessing(false);
        }
    };

    // ---------- Scanning interval ----------
    React.useEffect(() => {
        if (!isActive || !device) {
            return;
        }

        console.log("🔁 [SCAN] Auto-scanning started");
        const interval = setInterval(() => {
            detectLabelAndExplain();
        }, DETECT_INTERVAL_MS);

        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive, device]);

    // ---------- Render: permission not granted ----------
    if (!hasPermission) {
        return (
            <View style={styles.centeredContainer}>
                <StatusBar barStyle="light-content" backgroundColor="#000" />
                <Text style={styles.permissionIcon}>📷</Text>
                <Text style={styles.permissionTitle}>Camera Access Needed</Text>
                <Text style={styles.permissionText}>
                    We need camera access to scan objects. Please grant permission.
                </Text>
                <TouchableOpacity
                    style={styles.permissionButton}
                    onPress={requestPermission}>
                    <Text style={styles.permissionButtonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // ---------- Render: no camera device ----------
    if (!device) {
        return (
            <View style={styles.centeredContainer}>
                <StatusBar barStyle="light-content" backgroundColor="#000" />
                <Text style={styles.permissionIcon}>⚠️</Text>
                <Text style={styles.permissionTitle}>No Camera Found</Text>
                <Text style={styles.permissionText}>
                    Could not detect a camera on this device.
                </Text>
            </View>
        );
    }

    // ---------- Render: main camera view ----------
    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {/* Camera Preview */}
            <Camera
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                device={device}
                isActive={isActive}
                photo={true}
            />

            {/* Overlay UI */}
            <View style={styles.overlay}>
                {/* Top Bar */}
                <View style={styles.topBar}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.topTitle}>Point at an Object</Text>
                    <View style={styles.backButton} />
                </View>

                {/* Center Viewfinder */}
                <View style={styles.viewfinder}>
                    <View style={[styles.corner, styles.cornerTL]} />
                    <View style={[styles.corner, styles.cornerTR]} />
                    <View style={[styles.corner, styles.cornerBL]} />
                    <View style={[styles.corner, styles.cornerBR]} />
                </View>

                {/* Bottom Status */}
                <View style={styles.bottomBar}>
                    {isProcessing ? (
                        <>
                            <ActivityIndicator
                                size="large"
                                color="#e94560"
                                style={styles.scanningIndicator}
                            />
                            <Text style={styles.hintText}>Scanning...</Text>
                        </>
                    ) : (
                        <>
                            <View style={styles.scanningDot} />
                            <Text style={styles.hintText}>{statusText}</Text>
                        </>
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    centeredContainer: {
        flex: 1,
        backgroundColor: '#1a1a2e',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    permissionIcon: {
        fontSize: 60,
        marginBottom: 20,
    },
    permissionTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 10,
        textAlign: 'center',
    },
    permissionText: {
        fontSize: 15,
        color: '#a0a0b0',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
    },
    permissionButton: {
        backgroundColor: '#e94560',
        paddingVertical: 14,
        paddingHorizontal: 36,
        borderRadius: 25,
    },
    permissionButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'space-between',
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: 20,
    },
    backButton: {
        width: 70,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    topTitle: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.6)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    viewfinder: {
        width: 250,
        height: 250,
        alignSelf: 'center',
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: '#e94560',
    },
    cornerTL: {
        top: 0,
        left: 0,
        borderTopWidth: 3,
        borderLeftWidth: 3,
        borderTopLeftRadius: 12,
    },
    cornerTR: {
        top: 0,
        right: 0,
        borderTopWidth: 3,
        borderRightWidth: 3,
        borderTopRightRadius: 12,
    },
    cornerBL: {
        bottom: 0,
        left: 0,
        borderBottomWidth: 3,
        borderLeftWidth: 3,
        borderBottomLeftRadius: 12,
    },
    cornerBR: {
        bottom: 0,
        right: 0,
        borderBottomWidth: 3,
        borderRightWidth: 3,
        borderBottomRightRadius: 12,
    },
    bottomBar: {
        alignItems: 'center',
        paddingBottom: 50,
    },
    hintText: {
        color: '#ffffffcc',
        fontSize: 14,
        marginTop: 10,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    scanningIndicator: {
        marginBottom: 4,
    },
    scanningDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#4ade80',
        shadowColor: '#4ade80',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 6,
        elevation: 4,
    },
});

export default CameraScreen;
