
import { Utensils } from "lucide-react";

import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

function Footer() {
  const { language } = useLanguage();

  const content = {
    en: {
      description: "Delicious moments, delivered to your door. Fresh food, made with love.",
      explore: "Explore",
      home: "Home",
      menu: "Our Menu",
      about: "About Us",
      contact: "Contact",
      contactTitle: "Get in touch",
      address: "Tunis, Tunisia",
      hoursTitle: "Opening hours",
      hours: "Every day: 10 AM – 11 PM",
      rights: "All rights reserved.",
      tagline: "Made with love, served with flavor.",
    },
    fr: {
      description: "Des moments délicieux livrés chez vous. Des plats frais préparés avec amour.",
      explore: "Explorer",
      home: "Accueil",
      menu: "Notre menu",
      about: "À propos",
      contact: "Contact",
      contactTitle: "Contactez-nous",
      address: "Tunis, Tunisie",
      hoursTitle: "Horaires",
      hours: "Tous les jours : 10h – 23h",
      rights: "Tous droits réservés.",
      tagline: "Préparé avec amour, servi avec saveur.",
    },
    ar: {
      description: "لحظات لذيذة تصلك إلى باب منزلك. أطباق طازجة محضرة بكل حب.",
      explore: "استكشف",
      home: "الرئيسية",
      menu: "قائمتنا",
      about: "من نحن",
      contact: "اتصل بنا",
      contactTitle: "تواصل معنا",
      address: "تونس، تونس",
      hoursTitle: "ساعات العمل",
      hours: "كل يوم: 10 صباحاً – 11 مساءً",
      rights: "جميع الحقوق محفوظة.",
      tagline: "محضر بحب، ويقدم بمذاق مميز.",
    },
  };

  const t = content[language] || content.en;

  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">
              <Utensils size={23} />
            </span>
            <span>FOOD<span>LY</span></span>
          </Link>

          <p>{t.description}</p>

        </div>

        <div className="footer-column">
          <h3>{t.explore}</h3>
          <Link to="/">{t.home}</Link>
          <Link to="/#menu">{t.menu}</Link>
          <Link to="/about">{t.about}</Link>
          <Link to="/contact">{t.contact}</Link>
          <Link to="/faq">FAQ</Link>
        </div>

        <div className="footer-column">
          <h3>{t.contactTitle}</h3>
          <p>{t.address}</p>
          <p>+216 20 000 000</p>
          <p>hello@foodly.tn</p>
        </div>

        <div className="footer-column">
          <h3>{t.hoursTitle}</h3>
          <p>{t.hours}</p>
          <p className="footer-tagline">{t.tagline}</p>
          <Link to="/contact" className="footer-contact-link">
            {t.contact}
          </Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} FOODLY. {t.rights}</p>
        <span>Made with ♥ in Tunisia</span>
      </div>
    </footer>
  );
}

export default Footer;
