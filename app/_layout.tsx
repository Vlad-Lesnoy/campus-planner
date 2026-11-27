import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import {
    Stack,
    usePathname,
    router,
} from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { TasksProvider } from '../src/context/TasksContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';

function RootNavigator() {
    const { isLoading, isAuthenticated } = useAuth();
    const pathname = usePathname();

    const shouldRedirect =
        !isLoading &&
        (
            (!isAuthenticated && pathname !== '/login') ||
            (isAuthenticated && pathname === '/login')
        );

    useEffect(() => {
        if (isLoading) {
            return;
        }

        if (!isAuthenticated && pathname !== '/login') {
            router.replace('/login');
        } else if (isAuthenticated && pathname === '/login') {
            router.replace('/');
        }
    }, [isLoading, isAuthenticated, pathname]);

    if (isLoading || shouldRedirect) {
        return (
            <View
                style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: '#F5F7FB',
                },
                headerTintColor: '#182230',
                contentStyle: {
                    backgroundColor: '#F5F7FB',
                },
            }}
        >
            <Stack.Screen
                name="login"
                options={{
                    title: 'Вход',
                    headerShown: false,
                }}
            />

            <Stack.Screen
                name="index"
                options={{
                    title: 'Campus Planner',
                }}
            />

            <Stack.Screen
                name="settings"
                options={{
                    title: 'Настройки',
                }}
            />

            <Stack.Screen
                name="task/new"
                options={{
                    title: 'Новая задача',
                }}
            />

            <Stack.Screen
                name="task/[id]"
                options={{
                    title: 'Подробности задачи',
                }}
            />

            <Stack.Screen
                name="task/edit/[id]"
                options={{
                    title: 'Редактирование задачи',
                }}
            />
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemeProvider>
                <TasksProvider>
                    <AuthProvider>
                        <RootNavigator />
                    </AuthProvider>
                </TasksProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}