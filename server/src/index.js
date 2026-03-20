import cors from "cors";
import express from "express";
import { config, hasAiStudioConfiguration, hasAwsS3Configuration } from "./config.js";
import { listObjects, testBucketAccess } from "./services/awsS3Service.js";
import { describeImage, generateText } from "./services/aiStudioService.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: config.clientOrigin
    })
  );
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "api-playground",
      timestamp: new Date().toISOString()
    });
  });

  app.get("/api/integrations", (_req, res) => {
    res.json({
      awsS3: {
        configured: hasAwsS3Configuration(),
        region: config.awsRegion,
        bucket: config.awsS3Bucket || null
      },
      googleAiStudio: {
        configured: hasAiStudioConfiguration(),
        defaultModel: config.geminiModel
      }
    });
  });

  app.get("/api/aws/s3/test", async (_req, res, next) => {
    try {
      const result = await testBucketAccess();
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/aws/s3/objects", async (req, res, next) => {
    try {
      const result = await listObjects(req.query.bucket);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/google/ai-studio/generate", async (req, res, next) => {
    try {
      const result = await generateText(req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/google/ai-studio/describe-image", async (req, res, next) => {
    try {
      const result = await describeImage(req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _req, res, _next) => {
    res.status(400).json({
      error: error.message || "Unexpected error"
    });
  });

  return app;
}

export function startServer(port = config.port) {
  const app = createApp();

  const server = app.listen(port, () => {
    const address = server.address();
    const resolvedPort =
      typeof address === "object" && address !== null ? address.port : port;
    console.log(`API server listening on http://localhost:${resolvedPort}`);
  });

  return server;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  startServer();
}
