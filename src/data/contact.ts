const whatsappNumber = import.meta.env.PUBLIC_WHATSAPP_NUMBER?.trim();

export const business: {
  address: string;
  city: string;
  hours: string[];
  directions: string;
  whatsapp?: string;
} = {
  address: 'Calle 22 #5-67',
  city: 'Pereira, Risaralda',
  hours: ['Lunes a viernes · 8:00 a. m. a 5:00 p. m.', 'Sábado · 8:00 a. m. a 12:00 p. m.'],
  directions: 'https://www.google.com/maps/search/?api=1&query=Calle%2022%20%235-67%2C%20Pereira%2C%20Colombia',
  whatsapp: typeof whatsappNumber === 'string' && /^[1-9]\d{6,14}$/.test(whatsappNumber) ? whatsappNumber : undefined,
};
