const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJkejcyMDQrMUBzcm1pc3QuZWR1LmluIiwiZXhwIjoxNzc3NzAyNTkyLCJpYXQiOjE3Nzc3MDE2OTIsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwMTM1M2I4MS1hNTY3LTQ2NzQtOThmMi1kYTgxZGY1NDNhNmEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJkaHJ1diIsInN1YiI6ImM0Y2RjOTA0LTAzYjYtNDVjYy04ZTdlLTRmNDNmY2U5NDRkYiJ9LCJlbWFpbCI6ImR6NzIwNCsxQHNybWlzdC5lZHUuaW4iLCJuYW1lIjoiZGhydXYiLCJyb2xsTm8iOiIxNDkiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiJjNGNkYzkwNC0wM2I2LTQ1Y2MtOGU3ZS00ZjQzZmNlOTQ0ZGIiLCJjbGllbnRTZWNyZXQiOiJKVVFLa0hTZUVnd2d6WGZwIn0.qc-MDc8qyBf2I0dXUsgUwlB-VdEOjfrtk5LIrDLvnMA";

const LOG_API = "/evaluation-service/logs";

export async function Log(stack, level, pkg, message) {
  try {
    const response = await fetch(LOG_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${ACCESS_TOKEN}`
      },
      body: JSON.stringify({ stack, level, package: pkg, message })
    });
    const data = await response.json();
    return data;
  } catch (err) {
    // silent fail
  }
}