import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import express from "express";
import { errorHandler } from "../src/middleware/error.middleware.js";
import {
  MAX_EVENT_GALLERY_IMAGES,
  uploadEventImages,
} from "../src/middleware/image-upload.middleware.js";

// Exercises only the multipart parsing and limits; Cloudinary is not involved.
const app = express();
app.post("/upload", uploadEventImages, (req, res) => {
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  res.json({
    cover: files?.image?.length ?? 0,
    gallery: files?.images?.length ?? 0,
    title: req.body?.title ?? null,
  });
});
app.use(errorHandler);

let server: Server;
let baseUrl = "";

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

function buildForm(galleryCount: number, withCover: boolean): FormData {
  const form = new FormData();
  form.append("title", "Community Art Day");
  const png = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], { type: "image/png" });
  if (withCover) form.append("image", png, "cover.png");
  for (let index = 0; index < galleryCount; index += 1) {
    form.append("images", png, `gallery-${index}.png`);
  }
  return form;
}

describe("event image upload", () => {
  it("accepts a cover and the maximum number of gallery images", async () => {
    const response = await fetch(`${baseUrl}/upload`, {
      method: "POST",
      body: buildForm(MAX_EVENT_GALLERY_IMAGES, true),
    });
    assert.equal(response.status, 200);
    const body = (await response.json()) as { cover: number; gallery: number; title: string };
    assert.equal(body.cover, 1);
    assert.equal(body.gallery, MAX_EVENT_GALLERY_IMAGES);
    assert.equal(body.title, "Community Art Day");
  });

  it("accepts an event with no images at all", async () => {
    const response = await fetch(`${baseUrl}/upload`, {
      method: "POST",
      body: buildForm(0, false),
    });
    assert.equal(response.status, 200);
  });

  it("rejects more gallery images than the maximum with a 400", async () => {
    const response = await fetch(`${baseUrl}/upload`, {
      method: "POST",
      body: buildForm(MAX_EVENT_GALLERY_IMAGES + 1, false),
    });
    assert.equal(response.status, 400);
  });
});
