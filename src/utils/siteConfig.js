export const publicSiteConfig = {
  phone: import.meta.env.VITE_CONTACT_PHONE || '',
  email: import.meta.env.VITE_CONTACT_EMAIL || '',
  address: import.meta.env.VITE_CONTACT_ADDRESS || '',
  facebook: import.meta.env.VITE_FACEBOOK_URL || '',
  instagram: import.meta.env.VITE_INSTAGRAM_URL || '',
  whatsapp: import.meta.env.VITE_WHATSAPP_URL || '',
  analyticsId: import.meta.env.VITE_GA_MEASUREMENT_ID || ''
};
