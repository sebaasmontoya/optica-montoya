import { business } from './contact';

function directionsTo(address: string, city: string) {
  const url = new URL('https://www.google.com/maps/dir/');
  url.search = new URLSearchParams({ api: '1', destination: address + ', ' + city + ', Colombia' }).toString();
  return url.href;
}

const cartagoAddress = 'Carrera 4 #8-66';
const cartagoCity = 'Cartago, Valle del Cauca';

export const locations = [
  {
    name: 'Pereira',
    whatsapp: 'https://wa.me/573182123675',
    city: business.city,
    address: business.address,
    hours: business.hours,
    directions: directionsTo(business.address, business.city),
    position: { lat: 4.8160405, lng: -75.6965018 },
    markerLabel: 'Óptica Montoya · Pereira',
    zoom: 18,
  },
  {
    name: 'Cartago',
    phone: { display: '316 356 9443', international: '+573163569443' },
    whatsapp: 'https://wa.me/573163569443',
    city: cartagoCity,
    address: cartagoAddress,
    hours: business.hours,
    directions: directionsTo(cartagoAddress, cartagoCity),
    position: { lat: 4.7454, lng: -75.91247 },
    markerLabel: 'Cartago · ubicación aproximada en la ciudad',
    zoom: 13,
  },
];
