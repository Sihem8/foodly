
import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Camera,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function Contact() {
  const { language } = useLanguage();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const content = {
    en: {
      badge: "GET IN TOUCH",
      title: "We'd love to",
      highlight: "hear from you.",
      intro: "Have a question or need help with your order? We're here for you.",
      infoTitle: "Contact information",
      address: "Our location",
      addressValue: "Tunis, Tunisia",
      phone: "Phone number",
      phoneValue: "+216 20 000 000",
      email: "Email address",
      emailValue: "hello@foodly.tn",
      hours: "Opening hours",
      hoursValue: "Every day: 10:00 AM – 11:00 PM",
      formTitle: "Send us a message",
      name: "Your name",
      emailPlaceholder: "Your email",
      subject: "Subject",
      message: "Your message",
      send: "Send Message",
      success: "Your message has been prepared!",
      note: "Please contact us directly using the details above to send your message.",
    },
    fr: {
      badge: "CONTACTEZ-NOUS",
      title: "Nous serions ravis",
      highlight: "de vous entendre.",
      intro: "Une question ou besoin d'aide avec votre commande ? Nous sommes là.",
      infoTitle: "Informations de contact",
      address: "Notre adresse",
      addressValue: "Tunis, Tunisie",
      phone: "Téléphone",
      phoneValue: "+216 20 000 000",
      email: "Adresse e-mail",
      emailValue: "hello@foodly.tn",
      hours: "Horaires",
      hoursValue: "Tous les jours : 10h00 – 23h00",
      formTitle: "Envoyez-nous un message",
      name: "Votre nom",
      emailPlaceholder: "Votre e-mail",
      subject: "Sujet",
      message: "Votre message",
      send: "Envoyer",
      success: "Votre message a été préparé !",
      note: "Veuillez nous contacter directement avec les coordonnées ci-dessus pour envoyer votre message.",
    },
    ar: {
      badge: "تواصل معنا",
      title: "يسعدنا",
      highlight: "سماع رأيك.",
      intro: "هل لديك سؤال أو تحتاج إلى مساعدة بشأن طلبك؟ نحن هنا لمساعدتك.",
      infoTitle: "معلومات الاتصال",
      address: "موقعنا",
      addressValue: "تونس، تونس",
      phone: "رقم الهاتف",
      phoneValue: "+216 20 000 000",
      email: "البريد الإلكتروني",
      emailValue: "hello@foodly.tn",
      hours: "أوقات العمل",
      hoursValue: "كل يوم: 10:00 صباحاً – 11:00 مساءً",
      formTitle: "أرسل لنا رسالة",
      name: "اسمك",
      emailPlaceholder: "بريدك الإلكتروني",
      subject: "الموضوع",
      message: "رسالتك",
      send: "إرسال الرسالة",
      success: "تم تجهيز رسالتك!",
      note: "يرجى التواصل معنا مباشرة باستخدام معلومات الاتصال أعلاه لإرسال رسالتك.",
    },
  };

  const text = content[language] || content.en;

  const fields = [
    { key: "name", label: text.name, type: "text" },
    { key: "email", label: text.emailPlaceholder, type: "email" },
    { key: "subject", label: text.subject, type: "text" },
  ];

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="contact-page" dir={language === "ar" ? "rtl" : "ltr"}>
      <section className="contact-hero">
        <span className="eyebrow">{text.badge}</span>
        <h1>
          {text.title}
          <br />
          <span>{text.highlight}</span>
        </h1>
        <p>{text.intro}</p>
      </section>

      <section className="contact-layout section">
        <div className="contact-information">
          <h2>{text.infoTitle}</h2>

          <div className="contact-info-card">
            <MapPin />
            <div>
              <h3>{text.address}</h3>
              <p>{text.addressValue}</p>
            </div>
          </div>

          <div className="contact-info-card">
            <Phone />
            <div>
              <h3>{text.phone}</h3>
              <a href="tel:+21620000000">{text.phoneValue}</a>
            </div>
          </div>

          <div className="contact-info-card">
            <Mail />
            <div>
              <h3>{text.email}</h3>
              <a href="mailto:hello@foodly.tn">{text.emailValue}</a>
            </div>
          </div>

          <div className="contact-info-card">
            <Clock />
            <div>
              <h3>{text.hours}</h3>
              <p>{text.hoursValue}</p>
            </div>
          </div>

          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            className="contact-social"
          >
            <Camera size={20} />
            Instagram
          </a>
        </div>

        <div className="contact-form-container">
          <h2>{text.formTitle}</h2>

          {submitted ? (
            <div className="contact-success">
              <Send size={35} />
              <h3>{text.success}</h3>
              <p>{text.note}</p>
              <button onClick={() => setSubmitted(false)}>
                {language === "fr"
                  ? "Envoyer un autre message"
                  : language === "ar"
                  ? "إرسال رسالة أخرى"
                  : "Send another message"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {fields.map((field) => (
                <div className="contact-field" key={field.key}>
                  <label htmlFor={field.key}>{field.label}</label>
                  <input
                    id={field.key}
                    type={field.type}
                    required
                    value={form[field.key]}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        [field.key]: event.target.value,
                      })
                    }
                  />
                </div>
              ))}

              <div className="contact-field">
                <label htmlFor="message">{text.message}</label>
                <textarea
                  id="message"
                  rows="5"
                  required
                  value={form.message}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      message: event.target.value,
                    })
                  }
                />
              </div>

              <button type="submit" className="contact-submit">
                {text.send}
                <Send size={17} />
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

export default Contact;
