import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getEnv(name: string) {
  const v = process.env[name];
  if (!v) {
    if (process.env.NODE_ENV === "production") console.warn(`${name} is not set`);
    return "MISSING";
  }
  return v;
}

const endpoint = getEnv("MINIO_ENDPOINT");
const bucket = getEnv("MINIO_BUCKET");

export const s3 = new S3Client({
  endpoint,
  forcePathStyle: true,
  region: "us-east-1",
  credentials: {
    accessKeyId: getEnv("MINIO_ACCESS_KEY"),
    secretAccessKey: getEnv("MINIO_SECRET_KEY"),
  },
});

export async function signUploadUrl(params: { key: string; contentType: string; expiresIn?: number }) {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: params.key,
    ContentType: params.contentType,
  });
  const url = await getSignedUrl(s3, command, { expiresIn: params.expiresIn ?? 900 });
  return { url };
}

export async function signDownloadUrl(params: { key: string; expiresIn?: number }) {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: params.key,
  });
  const url = await getSignedUrl(s3, command, { expiresIn: params.expiresIn ?? 900 });
  return { url };
}

export const storageConfig = { bucket };

