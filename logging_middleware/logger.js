const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJkejcyMDQrMUBzcm1pc3QuZWR1LmluIiwiZXhwIjoxNzc3NzAwODM2LCJpYXQiOjE3Nzc2OTk5MzYsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwNTBmMmU5NS1kZTUzLTRhMjUtODdjMi1iODY4MTE5YWZhNDIiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJkaHJ1diIsInN1YiI6ImM0Y2RjOTA0LTAzYjYtNDVjYy04ZTdlLTRmNDNmY2U5NDRkYiJ9LCJlbWFpbCI6ImR6NzIwNCsxQHNybWlzdC5lZHUuaW4iLCJuYW1lIjoiZGhydXYiLCJyb2xsTm8iOiIxNDkiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiJjNGNkYzkwNC0wM2I2LTQ1Y2MtOGU3ZS00ZjQzZmNlOTQ0ZGIiLCJjbGllbnRTZWNyZXQiOiJKVVFLa0hTZUVnd2d6WGZwIn0.I2S5jy76Z4E0fDcJpGdKST6kio0S9G-2V6N7uS7vpd0";

const LOG_API = "http://20.207.122.201/evaluation-service/logs";

async function Log(stack, level, pkg, message) {
  try {
    const response = await fetch(LOG_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${ACCESS_TOKEN}`
      },
      body: JSON.stringify({
        stack: stack,
        level: level,
        package: pkg,
        message: message
      })
    });
    const data = await response.json();
    return data;
  } catch (err) {
    // silent fail
  }
}

module.exports = { Log };