import React, { useEffect, useState } from "react";
import {
  Box, Typography, Card, CardContent, Chip,
  CircularProgress, Alert, Select, MenuItem,
  FormControl, InputLabel, Slider
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { fetchNotifications, getTopN } from "../api";
import { Log } from "../logger";

const TYPE_COLORS = {
  Placement: "success",
  Result: "warning",
  Event: "info"
};

const RANK_COLORS = ["#FFD700", "#C0C0C0", "#CD7F32"];

export default function PriorityPage() {
  const [allNotifications, setAllNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [topN, setTopN] = useState(10);
  const [filterType, setFilterType] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      await Log("frontend", "info", "page", "Loading priority inbox");
      try {
     const data = await fetchNotifications({ page: 1, limit: 10, notification_type: "" });
        const notifs = data.notifications || data || [];
        setAllNotifications(notifs);
        await Log("frontend", "info", "page", `Loaded ${notifs.length} notifications`);
      } catch (err) {
        setError("Failed to load notifications: " + err.message);
        await Log("frontend", "error", "page", `Priority page load failed: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = filterType
    ? allNotifications.filter(n => n.Type === filterType)
    : allNotifications;

  const priorityList = getTopN(filtered, topN);

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} mb={1}>
        🏆 Priority Inbox
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Top notifications ranked by type weight (Placement &gt; Result &gt; Event) and recency
      </Typography>

      <Box display="flex" gap={3} alignItems="center" mb={4} flexWrap="wrap">
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={filterType}
            label="Filter by Type"
            onChange={(e) => setFilterType(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Placement">Placement</MenuItem>
            <MenuItem value="Result">Result</MenuItem>
            <MenuItem value="Event">Event</MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ minWidth: 250 }}>
          <Typography variant="body2" mb={1}>Top N: <strong>{topN}</strong></Typography>
          <Slider
            value={topN}
            min={5}
            max={20}
            step={5}
            marks
            onChange={(e, val) => setTopN(val)}
            valueLabelDisplay="auto"
          />
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}>
          <CircularProgress />
        </Box>
      ) : priorityList.length === 0 ? (
        <Alert severity="info">No notifications found.</Alert>
      ) : (
        priorityList.map((n, index) => (
          <Card
            key={n.ID}
            sx={{
              mb: 2,
              border: index < 3 ? `2px solid ${RANK_COLORS[index]}` : "1px solid #e0e0e0",
              backgroundColor: index < 3 ? "#fffde7" : "#fff",
              "&:hover": { boxShadow: 4 }
            }}
          >
            <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box display="flex" alignItems="center" gap={2}>
                <Typography variant="h5" fontWeight={700} sx={{ minWidth: 40 }}>
                  {index < 3
                    ? <EmojiEventsIcon sx={{ color: RANK_COLORS[index] }} />
                    : `#${index + 1}`}
                </Typography>
                <Box>
                  <Typography variant="h6" fontWeight={600}>{n.Message}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {n.Timestamp} &nbsp;|&nbsp; Score: {n.score.toFixed(2)}
                  </Typography>
                </Box>
              </Box>
              <Chip label={n.Type} color={TYPE_COLORS[n.Type] || "default"} />
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}