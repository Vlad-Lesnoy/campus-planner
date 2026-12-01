import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import { useQueryClient } from '@tanstack/react-query';

import {
    signIn as apiSignIn,
    getCurrentUser,
    ApiError,
    type User,
    type LoginCredentials,
} from '../api/auth';

import {
    saveToken,
    readToken,
    removeToken,
} from './authStorage';

interface AuthContextType {
    user: User | null;
    accessToken: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    signIn: (credentials: LoginCredentials) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const queryClient = useQueryClient();

    useEffect(() => {
        let mounted = true;

        async function restoreSession() {
            try {
                const token = await readToken();

                if (!token) {
                    return;
                }

                const response = await getCurrentUser(token);

                if (mounted) {
                    setAccessToken(token);
                    setUser(response.user);
                }
            } catch (error) {
                if (error instanceof ApiError && error.status === 401) {
                    await removeToken();
                } else {
                    console.error('Не удалось восстановить сессию:', error);
                }
            } finally {
                if (mounted) {
                    setIsLoading(false);
                }
            }
        }

        void restoreSession();

        return () => {
            mounted = false;
        };
    }, []);

    const signIn = useCallback(
        async (credentials: LoginCredentials) => {
            const response = await apiSignIn(credentials);

            await saveToken(response.accessToken);

            setAccessToken(response.accessToken);
            setUser(response.user);
        },
        []
    );

    const signOut = useCallback(async () => {
        try {
            await removeToken();
        } finally {
            queryClient.clear();
            setAccessToken(null);
            setUser(null);
        }
    }, [queryClient]);

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                isLoading,
                isAuthenticated: Boolean(user && accessToken),
                signIn,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth должен использоваться внутри AuthProvider');
    }

    return context;
}