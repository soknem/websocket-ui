/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok.io",
    "https://websocket-ui-sigma.vercel.app",
    "https://been-griffin-mystery-phentermine.trycloudflare.com"
  ],
  async rewrites() {
    return [
      // Forward HTTP API requests to local Spring Boot
      {
        source: "/api/:path*",
        destination: "http://localhost:9999/api/:path*",
      },
      // Forward WebSocket / SockJS handshake requests to local Spring Boot
      {
        source: "/ws/:path*",
        destination: "http://localhost:9999/ws/:path*",
      },
    ];
  },
};

module.exports = nextConfig;