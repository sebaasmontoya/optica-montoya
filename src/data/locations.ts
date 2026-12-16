import { business } from './contact';

const directions = new URL('https://www.google.com/maps/dir/');
directions.search = new URLSearchParams({
  api: '1', destination: business.address + ', ' + business.city + ', Colombia',
}).toString();
export const locations = [
  {
    name: 'Pereira',
    city: business.city,
    address: business.address,
    hours: business.hours,
    directions: directions.href,
    demo: false,
    position: { lat: 4.8160405, lng: -75.6965018 },
    markerLabel: 'Óptica Montoya · Pereira',
    zoom: 18,
  },
  {
    name: 'Cartago',
    phone: { display: '316 356 9443', international: '+573163569443' },
    city: 'Cartago, Valle del Cauca',
    address: 'Avenida de la Óptica #00-00',
    hours: ['Lunes a viernes · 9:00 a. m. a 6:00 p. m.', 'Sábado · 9:00 a. m. a 1:00 p. m.'],
    directions: undefined,
    demo: true,
    position: { lat: 4.7454, lng: -75.91247 },
    markerLabel: 'Cartago · referencia de la ciudad, sede por confirmar',
    zoom: 13,
  },
];
