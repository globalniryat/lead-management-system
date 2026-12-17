import { useSearchParams } from 'react-router-dom';
import { DEFAULT_PER_PAGE, PER_PAGE_OPTIONS } from '../utils/constants';

// List state (page, page size and any filters) lives in the URL so lists can be bookmarked and survive a refresh.
export default function useListParams() {
  const [params, setParams] = useSearchParams();

  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const requestedPerPage = Number(params.get('per_page'));
  const perPage = PER_PAGE_OPTIONS.includes(requestedPerPage) ? requestedPerPage : DEFAULT_PER_PAGE;

  // Empty values remove the key. Changing anything except the page itself returns to page 1.
  const updateParams = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (Object.keys(patch).some((key) => key !== 'page')) next.delete('page');
    setParams(next, { replace: true });
  };

  const resetParams = () => setParams(new URLSearchParams(), { replace: true });

  return { params, page, perPage, updateParams, resetParams };
}
