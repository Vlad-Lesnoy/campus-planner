const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiRequestError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiRequestError';
        this.status = status;
    }
}

function getApiUrl(): string {
    if (!API_URL) {
        throw new Error(
            'Не задан адрес API. Проверь файл .env'
        );
    }

    return API_URL.replace(/\/$/, '');
}

export async function apiRequest<T>(
    path: string,
    token: string,
    options: RequestInit = {}
): Promise<T> {
    const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
        ...(options.headers as Record<string, string> | undefined),
    };

    if (options.body) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(
        `${getApiUrl()}${path}`,
        {
            ...options,
            headers,
        }
    );

    if (response.status === 204) {
        return undefined as T;
    }

    let data: unknown = null;

    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const errorData = data as { error?: string } | null;

        throw new ApiRequestError(
            errorData?.error ||
            `Ошибка сервера: ${response.status}`,
            response.status
        );
    }

    return data as T;
}