const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://cors-cli.vercel.app",
  "https://cors-ad.vercel.app",
];

const createCorsOptions = (env = process.env) => {
  const allowedOrigins = [
    ...defaultAllowedOrigins,
    env.CLIENT_URL,
    env.ADMIN_URL,
  ].filter(Boolean);

  return {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  };
};

module.exports = { createCorsOptions };
