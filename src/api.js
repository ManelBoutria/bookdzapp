// The backend built in the previous labs (hosted on Render)
export const API_URL = "https://bookdz-api-1.onrender.com";

// One helper for every request to the REST API
export async function api(path, { method = "GET", body, token } = {}) {
  const controller = new AbortController();
  // The free server can take up to a minute to wake up
  const timer = setTimeout(() => controller.abort(), 60000);

  try {
    const res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.message || "Something went wrong");
      error.status = res.status;
      throw error;
    }
    return data;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("The server took too long to answer. Please try again.");
    }
    if (err instanceof TypeError) {
      throw new Error("Network error. Check your internet connection.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
