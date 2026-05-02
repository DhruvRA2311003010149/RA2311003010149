import { Log } from "./logger";

const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJkejcyMDQrMUBzcm1pc3QuZWR1LmluIiwiZXhwIjoxNzc3NzAyNTkyLCJpYXQiOjE3Nzc3MDE2OTIsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwMTM1M2I4MS1hNTY3LTQ2NzQtOThmMi1kYTgxZGY1NDNhNmEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJkaHJ1diIsInN1YiI6ImM0Y2RjOTA0LTAzYjYtNDVjYy04ZTdlLTRmNDNmY2U5NDRkYiJ9LCJlbWFpbCI6ImR6NzIwNCsxQHNybWlzdC5lZHUuaW4iLCJuYW1lIjoiZGhydXYiLCJyb2xsTm8iOiIxNDkiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiJjNGNkYzkwNC0wM2I2LTQ1Y2MtOGU3ZS00ZjQzZmNlOTQ0ZGIiLCJjbGllbnRTZWNyZXQiOiJKVVFLa0hTZUVnd2d6WGZwIn0.qc-MDc8qyBf2I0dXUsgUwlB-VdEOjfrtk5LIrDLvnMA";

const BASE_URL = "/evaluation-service";

export async function fetchNotifications({ page = 1, limit = 10, notification_type = "" } = {}) {
  await Log("frontend", "info", "api", `Fetching notifications page=${page} limit=${limit} type=${notification_type}`);
  try {
    let url = `${BASE_URL}/notifications?page=${page}&limit=${limit}`;
    if (notification_type) url += `&notification_type=${notification_type}`;

    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      await Log("frontend", "error", "api", `API error: ${response.status}`);
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    await Log("frontend", "info", "api", `Fetched ${data.notifications.length} notifications successfully`);
    return data;
  } catch (err) {
    await Log("frontend", "fatal", "api", `Fetch failed: ${err.message}`);
    throw err;
  }
}

export function calculateScore(notification) {
  const weights = { Placement: 3, Result: 2, Event: 1 };
  const typeWeight = weights[notification.Type] || 0;
  const recency = new Date(notification.Timestamp).getTime() / 1e12;
  return typeWeight * 1000 + recency;
}

export function getTopN(notifications, n = 10) {
  return [...notifications]
    .map(n => ({ ...n, score: calculateScore(n) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}