const { Log } = require("../logging_middleware/logger");

const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJkejcyMDQrMUBzcm1pc3QuZWR1LmluIiwiZXhwIjoxNzc3NzAwODM2LCJpYXQiOjE3Nzc2OTk5MzYsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwNTBmMmU5NS1kZTUzLTRhMjUtODdjMi1iODY4MTE5YWZhNDIiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJkaHJ1diIsInN1YiI6ImM0Y2RjOTA0LTAzYjYtNDVjYy04ZTdlLTRmNDNmY2U5NDRkYiJ9LCJlbWFpbCI6ImR6NzIwNCsxQHNybWlzdC5lZHUuaW4iLCJuYW1lIjoiZGhydXYiLCJyb2xsTm8iOiIxNDkiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiJjNGNkYzkwNC0wM2I2LTQ1Y2MtOGU3ZS00ZjQzZmNlOTQ0ZGIiLCJjbGllbnRTZWNyZXQiOiJKVVFLa0hTZUVnd2d6WGZwIn0.I2S5jy76Z4E0fDcJpGdKST6kio0S9G-2V6N7uS7vpd0";

const NOTIFICATIONS_API = "http://20.207.122.201/evaluation-service/notifications";

// Weight map: Placement > Result > Event
const TYPE_WEIGHT = {
  Placement: 3,
  Result: 2,
  Event: 1
};

// Calculate priority score based on type weight and recency
function calculateScore(notification) {
  const typeWeight = TYPE_WEIGHT[notification.Type] || 0;
  const timestamp = new Date(notification.Timestamp).getTime();
  // Normalize timestamp to a small number
  const recencyScore = timestamp / 1e12;
  return typeWeight * 1000 + recencyScore;
}

// Min-Heap implementation to maintain top N notifications
class MinHeap {
  constructor(maxSize) {
    this.heap = [];
    this.maxSize = maxSize;
  }

  size() {
    return this.heap.length;
  }

  // Get score of root (minimum)
  peek() {
    return this.heap[0];
  }

  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].score <= this.heap[i].score) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.heap[left].score < this.heap[smallest].score) smallest = left;
      if (right < n && this.heap[right].score < this.heap[smallest].score) smallest = right;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }

  // Add notification and maintain only top N
  add(notification) {
    const score = calculateScore(notification);
    if (this.size() < this.maxSize) {
      this.push({ ...notification, score });
    } else if (score > this.peek().score) {
      this.pop();
      this.push({ ...notification, score });
    }
  }

  // Get top N sorted by score descending
  getTopN() {
    return [...this.heap]
      .sort((a, b) => b.score - a.score);
  }
}

// Fetch notifications from API
async function fetchNotifications() {
  await Log("frontend", "info", "api", "Fetching notifications from API");
  try {
    const response = await fetch(NOTIFICATIONS_API, {
      headers: {
        "Authorization": `Bearer ${ACCESS_TOKEN}`
      }
    });
    if (!response.ok) {
      await Log("frontend", "error", "api", `Failed to fetch notifications: ${response.status}`);
      throw new Error(`HTTP error: ${response.status}`);
    }
    const data = await response.json();
    await Log("frontend", "info", "api", `Successfully fetched ${data.notifications.length} notifications`);
    return data.notifications;
  } catch (err) {
    await Log("frontend", "fatal", "api", `Exception fetching notifications: ${err.message}`);
    throw err;
  }
}

// Main function to get top N priority notifications
async function getTopNNotifications(n = 10) {
  await Log("frontend", "info", "utils", `Starting priority inbox computation for top ${n} notifications`);

  const notifications = await fetchNotifications();
  const heap = new MinHeap(n);

  for (const notification of notifications) {
    heap.add(notification);
    await Log("frontend", "debug", "utils", `Processed notification ID: ${notification.ID} Type: ${notification.Type}`);
  }

  const topN = heap.getTopN();
  await Log("frontend", "info", "utils", `Priority inbox computed successfully with ${topN.length} notifications`);

  return topN;
}

// Run
(async () => {
  try {
    const top10 = await getTopNNotifications(10);
    console.log("\n========== TOP 10 PRIORITY NOTIFICATIONS ==========\n");
    top10.forEach((n, i) => {
      console.log(`${i + 1}. [${n.Type}] ${n.Message}`);
      console.log(`   ID: ${n.ID}`);
      console.log(`   Time: ${n.Timestamp}`);
      console.log(`   Score: ${n.score.toFixed(4)}`);
      console.log("");
    });
  } catch (err) {
    console.error("Error:", err.message);
  }
})();