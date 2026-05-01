import React, { useMemo } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import FlipBook from '../components/FlipBook';

import Page1 from '../pages/Page1';
import Page2 from '../pages/Page2';
import Page3 from '../pages/Page3';
import Page4 from '../pages/Page4';
import Page5 from '../pages/Page5';

export default function FlipBookScreen({ navigation }) {
    const pages = useMemo(
        () => [
            { backgroundColor: '#1a1a2e', render: () => <Page1 /> },
            { backgroundColor: '#16213e', render: () => <Page2 /> },
            { backgroundColor: '#0f3460', render: () => <Page3 /> },
            { backgroundColor: '#2a2a5a', render: () => <Page4 /> },
            { backgroundColor: '#e94560', render: () => <Page5 /> },
        ],
        [],
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {/* Top bar */}
            <View style={styles.topBar}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.topTitle}>Flipbook</Text>
                <View style={styles.backButton} />
            </View>

            <FlipBook pages={pages} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    topBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 10,
        paddingHorizontal: 16,
        paddingBottom: 10,
        backgroundColor: 'rgba(0,0,0,0.35)',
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
    },
});
