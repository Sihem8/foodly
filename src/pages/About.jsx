
import { Heart, Leaf, Award, Truck } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function About() {
  const { language } = useLanguage();

  const content = {
    en: {
      badge: "OUR STORY",
      title: "Good food brings",
      highlight: "people together.",
      intro:
        "At FOODLY, we believe every meal should be a delicious experience. We bring fresh ingredients, great flavors and convenient delivery together.",
      storyTitle: "More than just food",
      story:
        "FOODLY was created with one simple idea: make ordering delicious food easy, enjoyable and accessible. From carefully selected ingredients to every meal we prepare, quality is at the heart of everything we do.",
      valuesTitle: "What makes us special",
      values: [
        ["Fresh Ingredients", "We care about quality and freshness in every meal.", "leaf"],
        ["Made with Love", "Every dish is prepared with attention and passion.", "heart"],
        ["Quality First", "We aim to deliver a great experience every time.", "award"],
        ["Fast Delivery", "Your favorite meals, delivered to your door.", "truck"],
      ],
      closing: "Good food. Good mood. Great moments.",
    },
    fr: {
      badge: "NOTRE HISTOIRE",
      title: "La bonne cuisine",
      highlight: "nous rassemble.",
      intro:
        "Chez FOODLY, chaque repas doit être une expérience savoureuse. Nous réunissons des ingrédients frais, de bonnes saveurs et une livraison pratique.",
      storyTitle: "Bien plus que de la nourriture",
      story:
        "FOODLY est né d'une idée simple : rendre la commande de délicieux repas facile, agréable et accessible. La qualité est au cœur de tout ce que nous faisons.",
      valuesTitle: "Ce qui nous rend uniques",
      values: [
        ["Ingrédients frais", "Nous privilégions la qualité et la fraîcheur.", "leaf"],
        ["Préparé avec amour", "Chaque plat est préparé avec passion.", "heart"],
        ["La qualité avant tout", "Nous visons une excellente expérience.", "award"],
        ["Livraison rapide", "Vos plats préférés livrés chez vous.", "truck"],
      ],
      closing: "Bonne cuisine. Bonne humeur. Beaux moments.",
    },
    ar: {
      badge: "قصتنا",
      title: "الطعام الجيد",
      highlight: "يجمعنا.",
      intro:
        "في FOODLY، نؤمن أن كل وجبة يجب أن تكون تجربة لذيذة. نجمع بين المكونات الطازجة والنكهات الرائعة والتوصيل المريح.",
      storyTitle: "أكثر من مجرد طعام",
      story:
        "بدأت FOODLY بفكرة بسيطة: جعل طلب الطعام اللذيذ سهلاً وممتعاً ومتاحاً للجميع. الجودة هي أساس كل ما نقدمه.",
      valuesTitle: "ما الذي يميزنا؟",
      values: [
        ["مكونات طازجة", "نهتم بالجودة والط freshness في كل وجبة." .replace("الط freshness", "النضارة"), "leaf"],
        ["محضر بحب", "نحضر كل طبق بعناية وشغف.", "heart"],
        ["الجودة أولاً", "نسعى لتقديم تجربة رائعة في كل مرة.", "award"],
        ["توصيل سريع", "وجباتك المفضلة تصلك إلى باب منزلك.", "truck"],
      ],
      closing: "طعام لذيذ. مزاج رائع. لحظات جميلة.",
    },
  };

  const text = content[language] || content.en;

  const icons = {
    leaf: Leaf,
    heart: Heart,
    award: Award,
    truck: Truck,
  };

  return (
    <main className="about-page" dir={language === "ar" ? "rtl" : "ltr"}>
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="eyebrow">{text.badge}</span>
          <h1>
            {text.title}
            <br />
            <span>{text.highlight}</span>
          </h1>
          <p>{text.intro}</p>
        </div>

        <div className="about-hero-image">
          <img
            src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000"
            alt="Fresh salad with colorful seasonal ingredients"
          />
        </div>
      </section>

      <section className="about-story section">
        <div className="about-story-image">
          <img
            src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900"
            alt="Freshly prepared food"
            loading="lazy"
          />
        </div>

        <div className="about-story-content">
          <span className="eyebrow">FOODLY</span>
          <h2>{text.storyTitle}</h2>
          <p>{text.story}</p>
        </div>
      </section>

      <section className="about-values section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FOODLY PROMISE</span>
            <h2>{text.valuesTitle}</h2>
          </div>
        </div>

        <div className="about-values-grid">
          {text.values.map(([title, description, iconName]) => {
            const Icon = icons[iconName];

            return (
              <article className="about-value-card" key={title}>
                <div className="about-value-icon">
                  <Icon size={27} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-closing">
        <h2>{text.closing}</h2>
        <a href="/#menu" className="primary-button">
          {language === "fr"
            ? "Découvrir le menu"
            : language === "ar"
            ? "اكتشف القائمة"
            : "Explore Our Menu"}
        </a>
      </section>
    </main>
  );
}

export default About;
