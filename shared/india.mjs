export const freeDeliveryPaise = 49900
export const deliveryFeePaise = 3500
export const defaultLocation = 'Bengaluru, 560001'
export const toPaise = value => Math.round(Number(String(value ?? 0).replace(/[\u20b9,]/g, '')) * 100)
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})
export const formatPaise = value => rupees.format(value / 100)
