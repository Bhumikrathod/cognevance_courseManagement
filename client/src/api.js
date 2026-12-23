// One helper for all calls to the backend
const API_URL = import.meta.env.VITE_API_URL;

export async function api(path, { method = "GET", body, token } = {}) {
    let res;
    try {
        res = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                "Content-Type": "application/json",
                // Send the login token when we have one
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error("Could not reach the server. Please try again.");
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    return data;
}