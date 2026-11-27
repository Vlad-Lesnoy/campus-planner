import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../src/auth/AuthContext';
import { ApiError } from '../src/api/auth';
import { useTheme } from '../src/context/ThemeContext';
import { Screen } from '../src/components/ui/Screen';
import { AppInput } from '../src/components/ui/AppInput';
import { AppButton } from '../src/components/ui/AppButton';
import { colors } from '../src/theme/colors';
import { spacing } from '../src/theme/spacing';

export default function LoginScreen() {
    const { signIn } = useAuth();
    const { theme } = useTheme();
    const palette = colors[theme];

    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleLogin = async () => {
        setError('');

        if (!login.trim() || !password) {
            setError('Заполни логин и пароль.');
            return;
        }

        try {
            setIsSubmitting(true);

            await signIn({
                login: login.trim(),
                password,
            });
        } catch (err) {
            console.log('ОШИБКА АВТОРИЗАЦИИ:', err);

            if (err instanceof ApiError) {
                setError(`Ошибка сервера (${err.status}): ${err.message}`);
            } else if (err instanceof Error) {
                setError(`Ошибка: ${err.message}`);
            } else {
                setError('Произошла неизвестная ошибка.');
            }
        }
    };

    return (
        <Screen>
            <View style={styles.header}>
                <Text style={[styles.title, { color: palette.text }]}>
                    Campus Planner
                </Text>

                <Text style={{ color: palette.secondaryText }}>
                    Войди в аккаунт, чтобы продолжить
                </Text>
            </View>

            <AppInput
                label="Логин"
                value={login}
                onChangeText={setLogin}
                placeholder="Введи логин"
                autoCapitalize="none"
            />

            <AppInput
                label="Пароль"
                value={password}
                onChangeText={setPassword}
                placeholder="Введи пароль"
                autoCapitalize="none"
                secureTextEntry
            />

            {error ? (
                <Text style={{ color: palette.danger }}>
                    {error}
                </Text>
            ) : null}

            <AppButton
                title={isSubmitting ? 'Выполняется вход...' : 'Войти'}
                onPress={handleLogin}
                disabled={isSubmitting}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
});