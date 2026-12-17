export function withCurrentStatus(statuses, id, name) {
  if (!id || statuses.some((status) => String(status.id) === String(id))) return statuses;
  return [{ id, name }, ...statuses];
}
