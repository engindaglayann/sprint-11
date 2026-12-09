import axios from "axios";

const TOKEN_KEY = "token";

export function getStoredToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
}

export function removeStoredToken(): void {
    localStorage.removeItem(TOKEN_KEY);
}

const client = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

client.interceptors.request.use((config) => {
    const token = getStoredToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

/**
 * Yakalanan API hatasını kullanıcıya gösterilecek tek bir Türkçe cümleye çevirir.
 */
export function getApiErrorMessage(err: unknown): string {
    if (!axios.isAxiosError(err)) {
        return "Beklenmeyen bir hata oluştu.";
    }
    if (!err.response) {
        return "Sunucuya ulaşılamadı.";
    }
    const { status, data } = err.response;
    if (status === 401) {
        return "Giriş yapmalısınız.";
    }
    if (status === 403) {
        return "Bu etkinlik size ait değil.";
    }
    if (status === 404) {
        return "Kayıt bulunamadı.";
    }
    const backendMessage =
        typeof data === "object" &&
        data !== null &&
        "error" in data &&
        typeof (data as { error?: { message?: unknown } }).error?.message === "string"
            ? (data as { error: { message: string } }).error.message
            : undefined;
    return backendMessage || "İstek başarısız oldu.";
}

export default client;
