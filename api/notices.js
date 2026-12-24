const repository = "charmacist117/NutritionSupplement";
const runsUrl = `https://api.github.com/repos/${repository}/actions/workflows/product-types.yml/runs?branch=main&status=completed&per_page=20`;

export async function loadNotices() {
  const response = await fetch(runsUrl, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error("갱신 기록을 불러오지 못했습니다.");
  const { workflow_runs: runs } = await response.json();
  const statuses = { success: "완료", failure: "실패", cancelled: "취소", timed_out: "시간 초과", skipped: "건너뜀" };
  return runs.map((run) => ({
    title: "건강기능식품 전체 유형 갱신",
    status: statuses[run.conclusion] || "종료",
    date: run.updated_at,
    url: `https://github.com/${repository}/actions/runs/${run.id}`
  }));
}

export default async function handler(request, response) {
  if (request.method !== "GET") return response.status(405).json({ error: "Method not allowed" });
  try {
    const notices = await loadNotices();
    response.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return response.status(200).json({ notices });
  } catch {
    return response.status(502).json({ error: "갱신 기록을 불러오지 못했습니다." });
  }
}
