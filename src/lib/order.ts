import { BRAND_CONTACTS, CreationItem, PRICE_LABEL } from '../data/chibiData';
import { logMessage } from './api';

// wa.me links carry text only, so the photo goes as a link that WhatsApp previews.
export const orderOnWhatsApp = (item: CreationItem) => {
  const text = [
    'Hi Chibs & Co.! I would like to order this:',
    '',
    `*${item.name}*`,
    `Category: ${item.categoryLabel}`,
    `Price: ${PRICE_LABEL}`,
    item.description,
    '',
    `Photo: ${new URL(item.image, window.location.origin).href}`,
  ].join('\n');
  window.open(`https://wa.me/${BRAND_CONTACTS.whatsappRaw}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  logMessage('whatsapp', text);
};
