// Each release contains only changes from the preceding exported forecast.
// Replay in date order and copy the values only for selected dates.
function collectReleases(releases, dates, selected, snapshots) {
  if (!releases) return;
  const values = Array(dates.length).fill(null);
  for (const date of Object.keys(releases).sort()) {
    const { as_of, changes } = releases[date];
    for (let i = 0; i < changes.length; i += 2) {
      values[changes[i]] = changes[i + 1];
    }
    if (!selected.has(date) || snapshots.has(date)) continue;
    const end = values.findLastIndex((value) => value != null) + 1;
    if (!end) continue;
    snapshots.set(date, { as_of, dates, raw: values.slice(0, end) });
    if (snapshots.size === selected.size) break;
  }
}

export function buildVintageTraces({
  source,
  target,
  dates,
  selectedDates,
  observed,
  transformY,
  formatValue,
  valueFormat = "%{y}",
  valueSuffix = "",
}) {
  if (!source || !selectedDates.length) return [];
  const selected = new Set(selectedDates);
  const snapshots = new Map();
  const pending = source.pendingVintages;
  collectReleases(
    source.ground_truth_vintages?.[target],
    dates,
    selected,
    snapshots,
  );
  if (pending && snapshots.size < selected.size) {
    collectReleases(
      pending.ground_truth_vintages[target],
      pending.dates,
      selected,
      snapshots,
    );
  }
  const traces = [];
  for (const date of [...snapshots.keys()].sort()) {
    const { as_of, dates: axis, raw } = snapshots.get(date);
    const color = `hsl(${(184 + traces.length * 137.508) % 360}, 78%, 42%)`;
    const name = `Vintage ${date} (as of ${as_of})`;
    const value = formatValue
      ? "%{text}"
      : valueFormat.replace("%{y", "%{customdata");
    traces.push({
      name,
      x: axis.slice(0, raw.length),
      y: transformY ? raw.map((v) => (v == null ? null : transformY(v))) : raw,
      customdata: raw,
      text: formatValue
        ? raw.map((v) => (v == null ? "" : formatValue(v)))
        : undefined,
      type: "scatter",
      mode: "lines+markers",
      line: { ...observed.line, color, dash: "dash" },
      marker: { ...observed.marker, color, symbol: "diamond" },
      showlegend: true,
      hovertemplate: `<b>${name}</b><br>Date: %{x}<br>Value: <b>${value}${valueSuffix}</b><extra></extra>`,
    });
  }
  return traces;
}
