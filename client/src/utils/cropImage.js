export const getCroppedImg = async (imageSrc, cropAreaPixels) => {
  const image = new Image();
  image.src = imageSrc;

  await new Promise(resolve => (image.onload = resolve));

  const canvas = document.createElement("canvas");
  canvas.width = cropAreaPixels.width;
  canvas.height = cropAreaPixels.height;

  const ctx = canvas.getContext("2d");

  ctx.drawImage(
    image,
    cropAreaPixels.x,
    cropAreaPixels.y,
    cropAreaPixels.width,
    cropAreaPixels.height,
    0,
    0,
    cropAreaPixels.width,
    cropAreaPixels.height
  );

  return new Promise(resolve => {
    canvas.toBlob(blob => {
      resolve(new File([blob], "profile.jpg", { type: "image/jpeg" }));
    }, "image/jpeg");
  });
};
