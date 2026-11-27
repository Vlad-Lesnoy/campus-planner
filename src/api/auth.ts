export interface User {
    id: string;
    login: string;
    name: string;
}

export interface LoginCredentials {
    login: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    expiresIn: number;
    user: User;
}

export interface UserResponse {
    user: User;
}

interface ApiErrorResponse {
    error?: string;
}

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

const API_URL = process.env.EXPO_PUBLIC_API_URL;

function getApiUrl(): string {
    if (!API_URL) {
        throw new Error('Не задан адрес API. Проверь файл .env');
    }

    return API_URL.replace(/\/$/, '');
}

async function parseResponse<T>(response: Response): Promise<T> {
    let data: unknown;

    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const errorData = data as ApiErrorResponse | null;

        throw new ApiError(
            errorData?.error || `Ошибка сервера: ${response.status}`,
            response.status
        );
    }

    return data as T;
}

export async function signIn(
    credentials: LoginCredentials
): Promise<LoginResponse> {
    const response = await fetch(`${getApiUrl()}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
    });

    return parseResponse<LoginResponse>(response);
}

export async function getCurrentUser(
    token: string
): Promise<UserResponse> {
    const response = await fetch(`${getApiUrl()}/auth/me`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return parseResponse<UserResponse>(response);
}