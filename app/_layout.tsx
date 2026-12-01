import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { ApiRequestError } from '../src/api/client';

import {
    Stack,
    usePathname,
    router,
} from 'expo-router';

import {
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';

import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeProvider } from '../src/context/ThemeContext';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: (failureCount, error) => {
                if (
                    error instanceof ApiRequestError &&
                    error.status === 401
                ) {
                    return false;
                }

                return failureCount < 2;
            },
        },
        mutations: {
            retry: false,
        },
    },
});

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
        } else if (
            isAuthenticated &&
            pathname === '/login'
        ) {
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
                <QueryClientProvider client={queryClient}>
                    <AuthProvider>
                        <RootNavigator />
                    </AuthProvider>
                </QueryClientProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}