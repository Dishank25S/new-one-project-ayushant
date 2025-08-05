/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    CHROMADB_HOST: process.env.CHROMADB_HOST || 'localhost',
    CHROMADB_PORT: process.env.CHROMADB_PORT || '8000',
    JWT_SECRET: process.env.JWT_SECRET || 'your-jwt-secret-key-change-in-production',
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  },
}

module.exports = nextConfig
