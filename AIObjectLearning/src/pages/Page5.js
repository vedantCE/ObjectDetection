import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Page5() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>The End</Text>
            <Text style={styles.body}>
                Thanks for flipping through! You can swipe back anytime to
                revisit a page and keep learning.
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
