export function getRouteParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    filter: params.get("filter") || "all",
    q: params.get("q") || "",
    decade: params.get("decade") || ""
  };
}

export function syncUrlParams({ filter, q }) {
  const url = new URL(window.location.href);
  if (filter && filter !== "all") url.searchParams.set("filter", filter);
  else url.searchParams.delete("filter");

  if (q) url.searchParams.set("q", q);
  else url.searchParams.delete("q");

  window.history.replaceState({}, "", url.toString());
}