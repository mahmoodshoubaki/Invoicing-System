import { USD_TO_SAR_RATE } from './appConfig';

// EPM amounts (project value, revenue, WIP, VAT value) are in this currency; formatCurrency converts from it.
export const BASE_CURRENCY = 'USD';

// BOQ costs, invoice amounts and collections are stored in this currency and shown as they are, never converted.
export const INVOICING_CURRENCY = 'SAR';

export const Currencies = [
  { Key: "SAR", symbol: "\u{20C1}", name: "Saudi Riyal", rate: USD_TO_SAR_RATE },
  { Key: "USD", symbol: "$", name: "US Dollar", rate: 1 },
];
export const Currencies_LIST = Currencies;
