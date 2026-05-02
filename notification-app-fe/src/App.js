import React from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button, Box, Container } from "@mui/material";
import NotificationsPage from "./pages/NotificationsPage";
import PriorityPage from "./pages/PriorityPage";
import { Log } from "./logger";

function NavBar() {
  const location = useLocation();
  return (
    <AppBar position="fixed" sx={{ backgroundColor: "#1a237e" }}>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
          📢 Campus Notifications
        </Typography>
        <Button
          component={Link}
          to="/"
          sx={{
            color: "white",
            fontWeight: location.pathname === "/" ? 700 : 400,
            borderBottom: location.pathname === "/" ? "2px solid white" : "none",
            borderRadius: 0,
            mr: 2
          }}
        >
          All Notifications
        </Button>
        <Button
          component={Link}
          to="/priority"
          sx={{
            color: "white",
            fontWeight: location.pathname === "/priority" ? 700 : 400,
            borderBottom: location.pathname === "/priority" ? "2px solid white" : "none",
            borderRadius: 0
          }}
        >
          Priority Inbox
        </Button>
      </Toolbar>
    </AppBar>
  );
}

export default function App() {
  React.useEffect(() => {
    Log("frontend", "info", "page", "Campus Notifications app initialized");
  }, []);

  return (
    <BrowserRouter>
      <NavBar />
      <Box sx={{ mt: 8 }}>
        <Container maxWidth="lg">
          <Routes>
            <Route path="/" element={<NotificationsPage />} />
            <Route path="/priority" element={<PriorityPage />} />
          </Routes>
        </Container>
      </Box>
    </BrowserRouter>
  );
}