import { listStatuses } from '../api/statuses';
import useFetch from './useFetch';

export default function useStatuses() {
  const { data, loading, error } = useFetch(listStatuses, ['statuses']);
  return { statuses: data ?? [], loading, error };
}
