const { Log } = require("./logger");

async function test() {
  const result = await Log("frontend", "info", "utils", "Logging middleware initialized successfully");
  console.log("Log result:", result);
}

test();