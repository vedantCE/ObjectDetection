import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Page4() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Interactive UI</Text>
            <Text style={styles.body}>
                Gestures like swiping and tapping turn a static screen into an
                interactive experience. When the UI responds immediately, it
                feels natural and fun to explore.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 28,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#ffffff',
        textAlign: 'center',
        marginBottom: 16,
    },
    body: {
        fontSize: 15,
        lineHeight: 22,
        color: '#ffffffcc',
        textAlign: 'center',
        maxWidth: 520,
    },
});
