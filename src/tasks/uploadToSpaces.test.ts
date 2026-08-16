import { describe, it, expect, vi, afterEach } from "vitest";
import type aws from "aws-sdk";
import fs from "fs";
import { Readable } from "stream";
import { putPublicFile, createSpacesClient } from "./uploadToSpaces.js";

describe("createSpacesClient", () => {
    const saved = { ...process.env };
    afterEach(() => { process.env = { ...saved }; });

    it("forces path-style + sigv4 when S3_FORCE_PATH_STYLE=true, even for a non-MinIO-looking endpoint", () => {
        process.env.DO_SPACES_ENDPOINT = "https://storage.tunnel.example.org";
        process.env.S3_FORCE_PATH_STYLE = "true";

        const client = createSpacesClient();

        expect(client.config.s3ForcePathStyle).toBe(true);
        expect(client.config.signatureVersion).toBe("v4");
    });

    it("does not force path-style when neither the MinIO heuristic nor S3_FORCE_PATH_STYLE apply", () => {
        process.env.DO_SPACES_ENDPOINT = "https://fra1.digitaloceanspaces.com";
        delete process.env.S3_FORCE_PATH_STYLE;

        const client = createSpacesClient();

        expect(client.config.s3ForcePathStyle).toBeFalsy();
    });
});

describe("putPublicFile", () => {
    afterEach(() => vi.restoreAllMocks());

    it("uploads the file stream to the given key as public-read with a derived content-type", async () => {
        const stream = Readable.from(["data"]) as unknown as fs.ReadStream;
        vi.spyOn(fs, "createReadStream").mockReturnValue(stream);
        const upload = vi.fn(() => ({ promise: () => Promise.resolve() }));
        const fakeClient = { upload } as unknown as aws.S3;

        await putPublicFile(fakeClient, "my-bucket", "uploads/a.mp4", "/tmp/a.mp4");

        expect(fs.createReadStream).toHaveBeenCalledWith("/tmp/a.mp4");
        expect(upload).toHaveBeenCalledOnce();
        expect(upload).toHaveBeenCalledWith(
            expect.objectContaining({
                Bucket: "my-bucket",
                Key: "uploads/a.mp4",
                ACL: "public-read",
                ContentType: "video/mp4",
                Body: stream,
            }),
        );
    });

    it("throws (without touching the filesystem) when the content-type can't be derived", async () => {
        const createReadStream = vi.spyOn(fs, "createReadStream");
        const upload = vi.fn(() => ({ promise: () => Promise.resolve() }));
        const fakeClient = { upload } as unknown as aws.S3;

        await expect(putPublicFile(fakeClient, "my-bucket", "k", "/tmp/no-extension")).rejects.toThrow(
            /Content type/,
        );
        expect(createReadStream).not.toHaveBeenCalled();
        expect(upload).not.toHaveBeenCalled();
    });
});
