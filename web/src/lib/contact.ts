/** wa.me needs digits only, with country code and without plus or zeros in front. */
export const whatsappLink = (phone: string, message: string) =>
  `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
export const telLink = (phone: string) => `tel:+${phone.replace(/\D/g, '')}`
export const formatPrice = (cents: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100)
export const formatDuration = (minutes: number) =>
  minutes % 60
    ? `${Math.floor(minutes / 60)}h ${minutes % 60}m`
    : `${minutes / 60} ${minutes === 60 ? 'hour' : 'hours'}`
