import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'campus_planner_access_token';

export async function saveToken(token: string): Promise<void> {
    if (!TOKEN_KEY || !token) {
        throw new Error('Не удалось сохранить токен: ключ или токен пустой');
    }

    await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function readToken(): Promise<string | null> {
    return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function removeToken(): Promise<void> {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
}