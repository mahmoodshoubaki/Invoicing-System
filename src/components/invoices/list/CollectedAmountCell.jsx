import { collectedSoFar, hasCollection } from '@/models/invoice';
import { CHROME } from '@/theme/vizPalette';
import { formatRiyal } from '@/utils/formatters';

/**
 * @param {{ invoice: Object }} props
 */
export default function CollectedAmountCell({ invoice }) {
  if (!hasCollection(invoice)) {
    return <span className="text-sm" style={{ color: CHROME.textMuted }}>—</span>;
  }
  return (
    <span className="text-sm tabular-nums" style={{ color: CHROME.textSecondary }}>
      {formatRiyal(collectedSoFar(invoice))}
    </span>
  );
}
