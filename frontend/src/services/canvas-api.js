export async function loadCanvas() {
  const response = await fetch("/api/canvas");
  return response.json();
}

export async function saveCanvas(canvas) {
  const response = await fetch("/api/canvas", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(canvas)
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "저장 실패");
  }

  return payload;
}
