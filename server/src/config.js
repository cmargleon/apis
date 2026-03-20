import dotenv from "dotenv";

dotenv.config({ path: process.env.DOTENV_CONFIG_PATH || "../.env" });
dotenv.config();

export const config = {
  port: Number.parseInt(process.env.PORT || "3001", 10),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  awsRegion: process.env.AWS_REGION || "us-east-1",
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID,
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  awsSessionToken: process.env.AWS_SESSION_TOKEN,
  awsS3Bucket: process.env.AWS_S3_BUCKET,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite-preview"
};

export function hasAwsCredentials() {
  return Boolean(config.awsAccessKeyId && config.awsSecretAccessKey && config.awsRegion);
}

export function hasAwsS3Configuration() {
  return Boolean(hasAwsCredentials() && config.awsS3Bucket);
}

export function hasAiStudioConfiguration() {
  return Boolean(config.geminiApiKey);
}
