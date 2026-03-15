export function formatViews(count: number): string {
  if (count >= 10000000) {
    return `${(count / 10000000).toFixed(1)}Cr views`;
  }
  if (count >= 100000) {
    return `${(count / 100000).toFixed(1)}L views`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K views`;
  }
  return `${count} views`;
}

export function formatSubscribers(count: number): string {
  if (count >= 10000000) {
    return `${(count / 10000000).toFixed(1)}Cr`;
  }
  if (count >= 100000) {
    return `${(count / 100000).toFixed(1)}L`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return `${count}`;
}
