import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Page2() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Learning React Native</Text>
            <Text style={styles.body}>
                React Native lets you build mobile apps using JavaScript and
                React. You write UI components once and run them on Android and
                iOS, which makes development faster and easier.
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
