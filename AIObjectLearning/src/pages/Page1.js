import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Page1() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Welcome to the Flipbook</Text>
            <Text style={styles.subtitle}>Swipe to explore</Text>
            <Text style={styles.body}>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus
                facilisis, risus in dignissim placerat, neque lorem malesuada
                urna, in blandit sem lorem sit amet nulla.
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
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ffffffcc',
        textAlign: 'center',
        marginBottom: 18,
    },
    body: {
        fontSize: 15,
        lineHeight: 22,
        color: '#ffffffcc',
        textAlign: 'center',
        maxWidth: 520,
    },
});
