import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    SafeAreaView,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import Tts from 'react-native-tts';
import { analyzeImage } from '../services/apiService';

const ResultScreen = ({ route, navigation }) => {
    const { photoPath } = route.params;
    const [explanation, setExplanation] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Initialize TTS
    useEffect(() => {
        Tts.setDefaultLanguage('en-US');
        Tts.setDefaultRate(0.45);
        Tts.setDefaultPitch(1.1);

        const startListener = Tts.addEventListener('tts-start', () =>
            setIsSpeaking(true),
        );
        const finishListener = Tts.addEventListener('tts-finish', () =>
            setIsSpeaking(false),
        );
        const cancelListener = Tts.addEventListener('tts-cancel', () =>
            setIsSpeaking(false),
        );

        return () => {
            Tts.stop();
            startListener?.remove();
            finishListener?.remove();
            cancelListener?.remove();
        };
    }, []);

    // Analyze image on mount
    useEffect(() => {
        const analyze = async () => {
            try {
                setLoading(true);
                setError(null);
                const result = await analyzeImage(photoPath);
                setExplanation(result);

                // Auto-speak the result
                setTimeout(() => {
                    Tts.speak(result);
                }, 500);
            } catch (err) {
                setError(err.message || 'Failed to analyze the image.');
            } finally {
                setLoading(false);
            }
        };

        analyze();
    }, [photoPath]);

    const handleSpeak = () => {
        if (isSpeaking) {
            Tts.stop();
        } else if (explanation) {
            Tts.speak(explanation);
        }
    };

    const handleScanAgain = () => {
        Tts.stop();
        navigation.navigate('Camera');
    };

    const handleGoHome = () => {
        Tts.stop();
        navigation.navigate('Home');
    };

    // Loading state
    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#e94560" />
                    <Text style={styles.loadingText}>🧠 Analyzing your image...</Text>
                    <Text style={styles.loadingSubtext}>
                        Gemini AI is identifying the object
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    // Error state
    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
                <View style={styles.loadingContainer}>
                    <Text style={styles.errorIcon}>❌</Text>
                    <Text style={styles.errorTitle}>Oops!</Text>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={() => navigation.navigate('Camera')}>
                        <Text style={styles.retryButtonText}>Try Again</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.homeLink} onPress={handleGoHome}>
                        <Text style={styles.homeLinkText}>Go Home</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Success — show explanation
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerIcon}>✅</Text>
                    <Text style={styles.headerTitle}>Object Identified!</Text>
                </View>

                {/* Explanation Card */}
                <View style={styles.explanationCard}>
                    <Text style={styles.explanationLabel}>📖 Here's what I found:</Text>
                    <Text style={styles.explanationText}>{explanation}</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionsContainer}>
                    {/* Speak / Stop Button */}
                    <TouchableOpacity
                        id="speak-button"
                        style={[
                            styles.actionButton,
                            isSpeaking ? styles.stopButton : styles.speakButton,
                        ]}
                        onPress={handleSpeak}
                        activeOpacity={0.8}>
                        <Text style={styles.actionButtonText}>
                            {isSpeaking ? '⏹️ Stop Speaking' : '🔊 Speak Again'}
                        </Text>
                    </TouchableOpacity>

                    {/* Scan Again Button */}
                    <TouchableOpacity
                        id="scan-again-button"
                        style={[styles.actionButton, styles.scanAgainButton]}
                        onPress={handleScanAgain}
                        activeOpacity={0.8}>
                        <Text style={styles.actionButtonText}>📸 Scan Again</Text>
                    </TouchableOpacity>

                    {/* Home Button */}
                    <TouchableOpacity
                        id="home-button"
                        style={styles.homeLinkBottom}
                        onPress={handleGoHome}>
                        <Text style={styles.homeLinkBottomText}>🏠 Back to Home</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a2e',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 40,
        alignItems: 'center',
    },
    // Loading
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    loadingText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#ffffff',
        marginTop: 24,
        textAlign: 'center',
    },
    loadingSubtext: {
        fontSize: 14,
        color: '#a0a0b0',
        marginTop: 8,
        textAlign: 'center',
    },
    // Error
    errorIcon: {
        fontSize: 56,
        marginBottom: 16,
    },
    errorTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#e94560',
        marginBottom: 10,
    },
    errorText: {
        fontSize: 15,
        color: '#a0a0b0',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
    },
    retryButton: {
        backgroundColor: '#e94560',
        paddingVertical: 14,
        paddingHorizontal: 40,
        borderRadius: 25,
        marginBottom: 16,
    },
    retryButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    homeLink: {
        paddingVertical: 10,
    },
    homeLinkText: {
        fontSize: 14,
        color: '#a0a0b0',
        textDecorationLine: 'underline',
    },
    // Header
    header: {
        alignItems: 'center',
        marginBottom: 30,
    },
    headerIcon: {
        fontSize: 56,
        marginBottom: 12,
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: '#ffffff',
        letterSpacing: 0.5,
    },
    // Explanation Card
    explanationCard: {
        backgroundColor: '#16213e',
        borderRadius: 20,
        padding: 24,
        width: '100%',
        borderWidth: 1,
        borderColor: '#0f3460',
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    explanationLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#e94560',
        marginBottom: 12,
    },
    explanationText: {
        fontSize: 17,
        color: '#e0e0e0',
        lineHeight: 28,
        letterSpacing: 0.3,
    },
    // Actions
    actionsContainer: {
        width: '100%',
        alignItems: 'center',
    },
    actionButton: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 28,
        alignItems: 'center',
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    speakButton: {
        backgroundColor: '#0f3460',
        borderWidth: 1,
        borderColor: '#1a5276',
    },
    stopButton: {
        backgroundColor: '#c0392b',
    },
    scanAgainButton: {
        backgroundColor: '#e94560',
    },
    actionButtonText: {
        fontSize: 17,
        fontWeight: '700',
        color: '#ffffff',
        letterSpacing: 0.5,
    },
    homeLinkBottom: {
        marginTop: 8,
        paddingVertical: 10,
    },
    homeLinkBottomText: {
        fontSize: 15,
        color: '#a0a0b0',
        fontWeight: '600',
    },
});

export default ResultScreen;
