export async function api(path, { method = "GET", body, keepalive = false } = {}) {
  const response = await fetch(path, {
    method,
    credentials: "include",
    keepalive,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const type = response.headers.get("content-type") || "";
  const data = type.includes("application/json") ? await response.json() : null;
  if (!response.ok) {
    const error = new Error(data?.error || "Request failed");
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function downloadCertificate(number, lang = "en") {
  const response = await fetch(`/api/certificates/${encodeURIComponent(number)}/pdf?lang=${lang === "zh" ? "zh" : "en"}`, { credentials: "include" });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Could not download the certificate.");
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${number}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
