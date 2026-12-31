require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const { verifyEmailTransport } = require("./services/email.service");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} 🎉🎉`);
      verifyEmailTransport().then(
        () => console.info("Email SMTP connection verified."),
        (error) => {
          console.warn("Email SMTP verification failed:", {
            message: error.message,
            code: error.code,
            responseCode: error.responseCode,
            command: error.command,
          });
        },
      );
    });
  } catch (error) {
    console.error("Server startup failed");
    process.exit(1);
  }
};

startServer();