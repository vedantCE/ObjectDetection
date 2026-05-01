import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    SafeAreaView,
} from 'react-native';

const HomeScreen = ({ navigation }) => {
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />

            <View style={styles.content}>
                {/* Header Icon */}
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>🔍</Text>
                </View>

                {/* Title */}
                <Text style={styles.title}>AI Object Learning</Text>
                <Text style={styles.subtitle}>
                    Point your camera at any object and let AI teach you about it!
                </Text>

                {/* Feature Cards */}
                <View style={styles.featuresContainer}>
                    <View style={styles.featureCard}>
                        <Text style={styles.featureIcon}>📷</Text>
                        <Text style={styles.featureText}>Capture</Text>
                    </View>
                    <View style={styles.featureCard}>
                        <Text style={styles.featureIcon}>🧠</Text>
                        <Text style={styles.featureText}>Analyze</Text>
                    </View>
                    <View style={styles.featureCard}>
                        <Text style={styles.featureIcon}>🔊</Text>
                        <Text style={styles.featureText}>Listen</Text>
                    </View>
                </View>

                {/* Scan Button */}
                <TouchableOpacity
                    id="scan-object-button"
                    style={styles.scanButton}
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('Camera')}>
                    <Text style={styles.scanButtonText}>📸 Scan Object</Text>
                </TouchableOpacity>

                {/* Flipbook Button */}
                <TouchableOpacity
                    id="open-flipbook-button"
                    style={styles.flipButton}
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('FlipBook')}>
                    <Text style={styles.flipButtonText}>📖 Open Flipbook</Text>
                </TouchableOpacity>

                {/* Footer */}
                <Text style={styles.footer}>Powered by Google Gemini AI</Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a2e',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 30,
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#16213e',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 2,
        borderColor: '#0f3460',
        shadowColor: '#e94560',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 10,
    },
    icon: {
        fontSize: 48,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#ffffff',
        textAlign: 'center',
        marginBottom: 10,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 16,
        color: '#a0a0b0',
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
        paddingHorizontal: 10,
    },
    featuresContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginBottom: 50,
    },
    featureCard: {
        backgroundColor: '#16213e',
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 22,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#0f3460',
        minWidth: 90,
    },
    featureIcon: {
        fontSize: 28,
        marginBottom: 8,
    },
    featureText: {
        fontSize: 13,
        color: '#a0a0b0',
        fontWeight: '600',
    },
    scanButton: {
        backgroundColor: '#e94560',
        paddingVertical: 18,
        paddingHorizontal: 50,
        borderRadius: 30,
        shadowColor: '#e94560',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    scanButtonText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#ffffff',
        letterSpacing: 1,
    },
    flipButton: {
        marginTop: 14,
        backgroundColor: '#16213e',
        paddingVertical: 14,
        paddingHorizontal: 46,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: '#0f3460',
    },
    flipButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#ffffff',
        letterSpacing: 0.5,
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        fontSize: 12,
        color: '#505060',
    },
});

export default HomeScreen;
