const formatter = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 6 });
export const digits = (value) => String(value ?? '').replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[digit]);
export const quantity = (value) => (value == null || value === '' ? '—' : formatter.format(value));
export function numericText(value) {
  return String(value)
    .replace(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
    .replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
    .replace(/[٬,]/g, '')
    .replace(/٫/g, '.');
}
export function editableQuantity(value) {
  const [whole, fraction] = String(value ?? '').split('.');
  return (whole ? quantity(whole) : '') + (fraction === undefined ? '' : '٫' + digits(fraction));
}
