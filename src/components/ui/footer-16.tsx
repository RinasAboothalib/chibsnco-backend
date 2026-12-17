import { Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import { BRAND_CONTACTS } from '../../data/chibiData';

const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'store', label: 'Store' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'customization', label: 'Custom Order' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'contact', label: 'Contact' },
  { id: 'admin', label: 'Admin' },
];

// a function because the contact details can change after the settings load
const getSocials = () => [
  { label: 'Instagram', href: BRAND_CONTACTS.instagramUrl, Icon: Instagram },
  { label: 'WhatsApp', href: BRAND_CONTACTS.whatsappUrl, Icon: MessageCircle },
  { label: 'Email', href: BRAND_CONTACTS.emailUrl, Icon: Mail },
  { label: `Call ${BRAND_CONTACTS.whatsappNumber}`, href: `tel:+${BRAND_CONTACTS.whatsappRaw}`, Icon: Phone },
];

export default function Footer16({ onNavigate }: { onNavigate: (page: string) => void }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer-dark bg-background text-foreground border-t border-border">
      {/* extra bottom space on phones keeps the floating "Let's talk" button off the copyright */}
      <div className="mx-auto max-w-4xl px-6 pt-5 pb-[74px] sm:pt-10 sm:pb-8">
        <div className="flex flex-col items-center gap-3 sm:gap-4">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-3"
          >
            <img src={BRAND_CONTACTS.logo} alt="" className="size-20 rounded-full" />
            <span className="brand-script text-4xl sm:text-5xl">Chibs &amp;co.</span>
          </a>

          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {getSocials().map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                title={label}
                {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                className="grid size-9 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>

          <div className="h-px w-full bg-border" />

          <p className="text-center text-xs text-muted-foreground">
            &copy; {year} Chibs &amp; Co. Hand-painted with joy.
          </p>
        </div>
      </div>
    </footer>
  );
}
