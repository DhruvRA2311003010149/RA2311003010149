# Stage 1

## Priority Inbox - Notification System Design

### Approach Overview
The Priority Inbox displays the top N most important unread notifications using a combination of type weight and recency score.

### Priority Scoring Formula
Each notification is assigned a score:

score = (typeWeight * 1000) + (timestamp / 1e12)

Type Weights:
- Placement = 3 (highest)
- Result = 2
- Event = 1 (lowest)

Recency is added as a decimal so that among same-type notifications, newer ones rank higher.

### Data Structure — Min-Heap
To efficiently maintain the top N notifications as new ones arrive:
- A Min-Heap of size N is maintained
- For each new notification:
  - If heap size < N → push directly
  - If new score > heap root (minimum) → pop root, push new notification
- This ensures O(log N) insertion and O(N log N) final sort

### Why Min-Heap?
- Efficient: O(log N) per insertion vs O(N log N) for sorting all notifications
- Scalable: Works efficiently even as thousands of new notifications arrive
- Always maintains exactly the top N notifications in memory

### Handling New Notifications
As new notifications arrive in real-time:
- Each new notification is passed through the heap's add() method
- The heap automatically evicts the lowest priority notification if needed
- This ensures the top N list is always up to date without reprocessing all notifications

### Output
Top 10 notifications sorted by priority score (descending), showing Type, Message, Timestamp, and Score.