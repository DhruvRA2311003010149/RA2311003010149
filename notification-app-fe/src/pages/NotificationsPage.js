import React, { useEffect, useState, useCallback } from "react";
import {
  Box, Typography, Card, CardContent, Chip, CircularProgress,
  Alert, Select, MenuItem, FormControl, InputLabel,
  Pagination, Badge, Tooltip
} from "@mui/material";
import FiberNewIcon from "@mui/icons-material/FiberNew";
import { fetchNotifications } from "../api";
import { Log } from "../logger";

const TYPE_COLORS = {
  Placement: "success",
  Result: "warning",
  Event: "info"
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterType, setFilterType] = useState("");
  const [viewedIds, setViewedIds] = useState(() => {
    const saved = localStorage.getItem("viewedIds");
    return saved ? JSON.parse(saved) : [];
  });

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");
    await Log("frontend", "info", "page", `Loading notifications page=${page} filter=${filterType}`);
    try {
      const data = await fetchNotifications({ page, limit: 10, notification_type: filterType });
      setNotifications(data.notifications || []);
      setTotalPages(Math.ceil((data.total || data.notifications.length) / 10) || 1);
    } catch (err) {
      setError("Failed to load notifications. Please try again.");
      await Log("frontend", "error", "page", `Failed to load notifications: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [page, filterType]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAsViewed = async (id) => {
    if (!viewedIds.includes(id)) {
      const updated = [...viewedIds, id];
      setViewedIds(updated);
      localStorage.setItem("viewedIds", JSON.stringify(updated));
      await Log("frontend", "info", "component", `Notification marked as viewed: ${id}`);
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        All Notifications
      </Typography>

      {/* Filter */}
      <FormControl sx={{ mb: 3, minWidth: 200 }}>
        <InputLabel>Filter by Type</InputLabel>
        <Select
          value={filterType}
          label="Filter by Type"
          onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Placement">Placement</MenuItem>
          <MenuItem value="Result">Result</MenuItem>
          <MenuItem value="Event">Event</MenuItem>
        </Select>
      </FormControl>

      {/* Error */}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Loading */}
      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {notifications.length === 0 ? (
            <Alert severity="info">No notifications found.</Alert>
          ) : (
            notifications.map((n) => {
              const isNew = !viewedIds.includes(n.ID);
              return (
                <Card
                  key={n.ID}
                  onClick={() => markAsViewed(n.ID)}
                  sx={{
                    mb: 2,
                    cursor: "pointer",
                    border: isNew ? "2px solid #1a237e" : "1px solid #e0e0e0",
                    backgroundColor: isNew ? "#f3f4ff" : "#fff",
                    transition: "all 0.2s",
                    "&:hover": { boxShadow: 4 }
                  }}
                >
                  <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Box>
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        {isNew && (
                          <Tooltip title="New">
                            <FiberNewIcon color="primary" />
                          </Tooltip>
                        )}
                        <Typography variant="h6" fontWeight={isNew ? 700 : 400}>
                          {n.Message}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {n.Timestamp}
                      </Typography>
                    </Box>
                    <Chip
                      label={n.Type}
                      color={TYPE_COLORS[n.Type] || "default"}
                      size="small"
                    />
                  </CardContent>
                </Card>
              );
            })
          )}

          {/* Pagination */}
          <Box display="flex" justifyContent="center" mt={4}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, val) => setPage(val)}
              color="primary"
            />
          </Box>
        </>
      )}
    </Box>
  );
}