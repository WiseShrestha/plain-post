import { targetSize, resizeToJpeg } from "./resize";

it("scales a large landscape photo down to 1600 on the long side", () =>
  expect(targetSize(4000, 3000, 1600)).toEqual({ w: 1600, h: 1200 }));
it("scales a portrait photo by its height", () => expect(targetSize(3000, 4000, 1600)).toEqual({ w: 1200, h: 1600 }));
it("leaves a small photo unchanged", () => expect(targetSize(800, 600, 1600)).toEqual({ w: 800, h: 600 }));

it("reports undecodable when the browser cannot decode the image", async () => {
  vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("HEIC")));
  expect(await resizeToJpeg(new Blob(["x"]))).toEqual({ error: "undecodable" });
  vi.unstubAllGlobals();
});
