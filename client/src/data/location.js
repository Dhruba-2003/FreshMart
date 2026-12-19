import { defaultLocation } from '../../../shared/india.mjs'
export function deliveryLocation() {
  const saved = localStorage.getItem('freshmart_location')
  return saved && saved !== 'New York, 10001' ? saved : defaultLocation
}
