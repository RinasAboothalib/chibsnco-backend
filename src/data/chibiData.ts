import blackRedCouple from '../assets/instagram/couple-black-red-florals.jpg';
import sacredPair from '../assets/instagram/sacred-heart-and-our-lady.jpg';
import sacredPairHome from '../assets/instagram/sacred-pair-home-display.jpg';
import christmasTree from '../assets/instagram/christmas-little-tree.jpg';
import christmasOrnaments from '../assets/instagram/christmas-ornaments.jpg';
import christmasSantas from '../assets/instagram/christmas-santa-squad.jpg';
import christmasElves from '../assets/instagram/christmas-elves.jpg';
import christmasClaus from '../assets/instagram/christmas-claus.jpg';
import instaNativity from '../assets/instagram/nativity-set.jpg';
import instaFloralCouple from '../assets/instagram/floral-couple.jpg';
import instaFamilyBox from '../assets/instagram/family-gift-box.jpg';
import instaBrideGroom from '../assets/instagram/bride-and-groom.jpg';
import instaCouplePet from '../assets/instagram/couple-with-pet.jpg';
import instaWeddingBox from '../assets/instagram/wedding-gift-box.jpg';
import instaCats from '../assets/instagram/cat-companions.jpg';
import instaCakeDoll from '../assets/instagram/cake-keepsake.jpg';
import seed from './seed.json';

export interface CreationItem {
  id: string;
  name: string;
  category: 'couples' | 'weddings' | 'graduation' | 'families' | 'pets' | 'gifts' | 'christmas';
  categoryLabel: string;
  description: string;
  image: string;
  images?: string[]; // extra photos shown after the main one
  badge?: string;
  suggestedPrompt: string;
  fit?: 'contain';
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  fit?: 'contain'; // show the whole photo instead of cropping to the card
}

export interface GiftMoment {
  id: string;
  title: string;
  description: string;
  popularFor: string;
  icon: string;
}

// Bundled image assets via Vite ES imports
import logoImg from '../assets/images/chibs_logo_badge_1790424045068.jpg';
import heroImg from '../assets/images/hero_sweet_chibis_1790422314987.jpg';
import couplesImg from '../assets/images/chibi_couples_family_1790422327832.jpg';
import artistStudioImg from '../assets/images/chibi_artist_studio_1790422338113.jpg';
import workspaceImg from '../assets/images/chibi_desk_workspace_1790422349719.jpg';
import giftBoxImg from '../assets/images/chibi_gift_arrangement_1790422361236.jpg';
import workshopImg from '../assets/images/chibi_creative_workshop_1790422377531.jpg';
import petCompanionImg from '../assets/images/chibi_pet_companion_1790422390860.jpg';
import familyPortraitImg from '../assets/images/chibi_family_portrait_1790422402697.jpg';

export type ContactSettings = { whatsapp: string; email: string; instagram: string };

// Everything derived from the three values the dashboard can change.
const contactFields = ({ whatsapp, email, instagram }: ContactSettings) => {
  const raw = whatsapp.replace(/\D/g, '');
  return {
    instagramHandle: `@${instagram}`,
    instagramUrl: `https://www.instagram.com/${instagram}/`,
    whatsappNumber: whatsapp,
    whatsappRaw: raw,
    whatsappUrl: `https://wa.me/${raw}`,
    email,
    emailUrl: `mailto:${email}`,
    callUrl: `tel:+${raw}`,
  };
};

export const BRAND_CONTACTS = {
  name: 'CHIBS & CO.',
  tagline: 'Hand-painted wooden dolls, made with love.',
  ...contactFields(seed.settings),
  logo: logoImg,
};
export const applyContacts = (s: ContactSettings) => Object.assign(BRAND_CONTACTS, contactFields(s));

// Image assets generated for the brand
export const IMAGES = {
  logo: logoImg,
  hero: heroImg,
  couples: couplesImg,
  artistStudio: artistStudioImg,
  workspace: workspaceImg,
  giftBox: giftBoxImg,
  workshop: workshopImg,
  petCompanion: petCompanionImg,
  familyPortrait: familyPortraitImg,
};

// Uploaded photos are URLs; built-in ones are stored by key so the bundler can keep hashing them.
const BUILTIN_IMAGES: Record<string, string> = { ...IMAGES, blackRedCouple, sacredPair, sacredPairHome, christmasTree, christmasOrnaments, christmasSantas, christmasElves, christmasClaus, instaNativity, instaFloralCouple, instaFamilyBox, instaBrideGroom, instaCouplePet, instaWeddingBox, instaCats, instaCakeDoll };
export const imageSrc = (image: string) => BUILTIN_IMAGES[image] ?? image;

export const CATEGORY_LABELS: Record<CreationItem['category'], string> = {
  weddings: 'Weddings',
  graduation: 'Graduation',
  couples: 'Couples',
  families: 'Families',
  pets: 'Pets',
  gifts: 'Gift Sets',
  christmas: 'Christmas',
};

// Shapes stored by the server. seed.json fills a new database and is the fallback when the server is unreachable.
export type CreationRow = {
  id?: number; name: string; category: string; description: string; image_url: string; images?: string[]; badge: string; prompt: string;
};
export type PhotoRow = {
  id?: number; title: string; subtitle: string; category: string; image_url: string; fit: string | null;
};

export const toCreation = (r: CreationRow, i: number): CreationItem => ({
  id: `creation-${r.id ?? i}`,
  name: r.name,
  category: r.category as CreationItem['category'],
  categoryLabel: CATEGORY_LABELS[r.category as CreationItem['category']] ?? r.category,
  description: r.description,
  image: imageSrc(r.image_url),
  images: r.images?.map(imageSrc),
  badge: r.badge || undefined,
  suggestedPrompt: r.prompt,
  // Instagram photos are tall: show them whole instead of cropping to the card
  fit: /^(christmas|insta|blackRed|sacred)/.test(r.image_url) ? 'contain' : undefined,
});
export const toGalleryItem = (r: PhotoRow, i: number): GalleryItem => ({
  id: `gal-${r.id ?? i}`,
  title: r.title,
  subtitle: r.subtitle,
  category: r.category,
  image: imageSrc(r.image_url),
  fit: r.fit === 'contain' ? 'contain' : undefined,
});

export const CREATIONS_DATA = seed.creations.map(toCreation).reverse(); // newest first, like the server
export const GALLERY_ITEMS = seed.gallery.map(toGalleryItem);

export const GIFT_MOMENTS: GiftMoment[] = [
  {
    id: 'birthday',
    title: 'Birthday Surprise',
    description: 'Celebrate their unique style, hobbies, and favorite colors in a charming miniature wooden doll.',
    popularFor: 'Friends & Family',
    icon: 'Cake',
  },
  {
    id: 'anniversary',
    title: 'Anniversary Keepsake',
    description: 'Recreate a memorable anniversary trip outfit, proposal moment, or first date memory.',
    popularFor: 'Couples',
    icon: 'Heart',
  },
  {
    id: 'wedding',
    title: 'Wedding & Cake Topper',
    description: 'A timeless keepsake capturing the bride and groom attire, flowers, and smiles to treasure forever.',
    popularFor: 'Newlyweds',
    icon: 'Gem',
  },
  {
    id: 'friendship',
    title: 'Friendship Token',
    description: 'A sweet memento of your best friend to keep on their bookshelf or bedside table.',
    popularFor: 'Best Friends',
    icon: 'Users',
  },
  {
    id: 'pet-lovers',
    title: 'Pet Lovers',
    description: 'Commemorate beloved cats, dogs, or companion animals with lovingly matched markings.',
    popularFor: 'Animal Lovers',
    icon: 'PawPrint',
  },
  {
    id: 'graduation',
    title: 'Graduation Milestone',
    description: 'Celebrate degree completions and academic achievements with tailored gowns, mortarboard caps, and diploma scrolls.',
    popularFor: 'Graduates & Proud Families',
    icon: 'Trophy',
  },
  {
    id: 'special-moments',
    title: 'Milestone Celebrations',
    description: 'New chapters, engagements, housewarmings, or heartfelt thank-you gifts preserved forever on hardwood.',
    popularFor: 'Cherished Moments',
    icon: 'Gift',
  },
];

export type ReviewRow = { id?: number; quote: string; author: string; occasion: string; location: string };
export const toReview = (r: ReviewRow, i: number) => ({ ...r, id: `review-${r.id ?? i}` });
export const TESTIMONIALS_DATA = seed.reviews.map(toReview);

export const CHARACTER_OPTIONS = [
  'Weddings & Cake Topper (2 Figures)',
  'Graduation Keepsake Chibi',
  'Couple (2 Figures)',
  'Family Set (3–4 Figures)',
  'Person & Pet Companion',
  'Premium Gift Set with Box',
];

export const OCCASION_OPTIONS = [
  'Weddings',
  'Graduation',
  'Anniversary',
  'Birthday Celebration',
  'Pet Memorial / Love',
  'Special Keepsake',
];

// shortcut: one price for every doll; add a price field to creations when they differ.
export const PRICE_LABEL = 'Rs. 499 /=';
