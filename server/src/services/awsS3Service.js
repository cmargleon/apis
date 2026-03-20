import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { config, hasAwsCredentials, hasAwsS3Configuration } from "../config.js";

function buildClient() {
  if (!hasAwsCredentials()) {
    throw new Error("Faltan credenciales AWS en las variables de entorno.");
  }

  return new S3Client({
    region: config.awsRegion,
    credentials: {
      accessKeyId: config.awsAccessKeyId,
      secretAccessKey: config.awsSecretAccessKey,
      sessionToken: config.awsSessionToken
    }
  });
}

export async function testBucketAccess() {
  if (!hasAwsS3Configuration()) {
    throw new Error("Falta AWS_S3_BUCKET o las credenciales AWS en las variables de entorno.");
  }

  const client = buildClient();
  const response = await client.send(
    new ListObjectsV2Command({
      Bucket: config.awsS3Bucket,
      MaxKeys: 1
    })
  );

  return {
    bucket: config.awsS3Bucket,
    accessible: true,
    objectCountHint: response.KeyCount || 0
  };
}

export async function listObjects(bucket) {
  const resolvedBucket = bucket || config.awsS3Bucket;

  if (!resolvedBucket) {
    throw new Error("Configura AWS_S3_BUCKET o envía el parámetro 'bucket'.");
  }

  const client = buildClient();
  const response = await client.send(
    new ListObjectsV2Command({
      Bucket: resolvedBucket,
      MaxKeys: 50
    })
  );

  return {
    bucket: resolvedBucket,
    objects: (response.Contents || []).map((item) => ({
      key: item.Key,
      size: item.Size,
      lastModified: item.LastModified?.toISOString() || null
    }))
  };
}
