// 사진을 서버로 보내기 전에 휴대폰(브라우저) 안에서 작게 줄인다
// - 긴 변 1568px 이하(Claude가 이보다 큰 사진은 어차피 줄여서 읽음), JPEG
// - 서버로 보낼 수 있는 크기(1MB 미만)가 될 때까지 화질을 낮춘다
// 줄인 사진은 이 화면의 메모리에만 있고, 화면을 떠나면 사라진다

const MAX_SIDE = 1568;
const MAX_BYTES = 900 * 1024;
const QUALITIES = [0.85, 0.7, 0.55, 0.4];

export async function resizePhoto(file: File): Promise<Blob> {
  // imageOrientation: 휴대폰 사진의 회전 정보대로 똑바로 세운다
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    let scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    // 화질을 다 낮춰도 크면 크기를 줄여서 다시
    for (let round = 0; round < 3; round++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas를 쓸 수 없어요");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of QUALITIES) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
        if (blob && blob.size <= MAX_BYTES) return blob;
      }
      scale *= 0.75;
    }
    throw new Error("사진이 너무 커요");
  } finally {
    bitmap.close();
  }
}
