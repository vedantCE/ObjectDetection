import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Page3() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Animations in Apps</Text>
            <Text style={styles.body}>
                Animations make interfaces feel alive. Smooth transitions help
                users understand what changed and where to look next, improving
                clarity and making the experience more enjoyable.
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
