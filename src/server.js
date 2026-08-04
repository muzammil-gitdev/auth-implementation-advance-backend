import config from "./config/config.js";
import app from "./app.js";
import connectDB from "./config/db.js";

const port = config.PORT;
connectDB();
app.listen(port, () => {
  console.log("Server Connection Successful ✅ PORT=", port);
});
