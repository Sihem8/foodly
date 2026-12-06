import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const faqContent = {
  en: {
    eyebrow: "HELP CENTER",
    title: "Frequently asked questions",
    intro: "Quick answers to help you order and enjoy FOODLY.",
    group: "Ordering and delivery",
    questions: [
      ["How do I place an order?", "Choose your dishes, add them to your cart, then enter your contact and delivery details at checkout."],
      ["Where does FOODLY deliver?", "We currently serve selected areas in Tunisia. If checkout accepts your governorate and address, we can receive your order."],
      ["How much does delivery cost?", "The delivery fee is shown in your cart and order summary before you place your order."],
      ["How long will my order take?", "Delivery time can vary by location and restaurant activity. The restaurant will contact you to confirm your order."],
      ["How can I pay?", "Payment is currently cash on delivery. Pay the courier when your order arrives."],
      ["Can I change or cancel an order?", "Contact the restaurant as soon as possible using the phone number on the Contact page. Changes may not be possible once preparation has started."],
      ["What if an item is missing or incorrect?", "Please contact us with your order details so we can help resolve the issue."],
      ["Do I need an account to order?", "No account is required. You can order by providing your delivery details at checkout."],
    ],
    help: "Still need help?",
    contact: "Contact FOODLY",
  },
  fr: {
    eyebrow: "CENTRE D’AIDE",
    title: "Questions fréquentes",
    intro: "Les réponses essentielles pour commander et profiter de FOODLY.",
    group: "Commandes et livraison",
    questions: [
      ["Comment passer une commande ?", "Choisissez vos plats, ajoutez-les au panier, puis saisissez vos coordonnées et votre adresse de livraison à la caisse."],
      ["Où FOODLY livre-t-il ?", "Nous desservons actuellement certaines zones en Tunisie. Si votre gouvernorat et votre adresse sont acceptés à la caisse, nous pouvons recevoir votre commande."],
      ["Combien coûte la livraison ?", "Les frais de livraison sont affichés dans votre panier et le récapitulatif avant la validation."],
      ["Combien de temps prend la livraison ?", "Le délai varie selon votre adresse et l’activité du restaurant. Le restaurant vous contactera pour confirmer votre commande."],
      ["Comment puis-je payer ?", "Le paiement se fait actuellement à la livraison. Réglez le coursier à la réception de votre commande."],
      ["Puis-je modifier ou annuler ma commande ?", "Contactez le restaurant dès que possible avec le numéro indiqué sur la page Contact. Une modification peut être impossible si la préparation a commencé."],
      ["Que faire s’il manque un article ou s’il y a une erreur ?", "Contactez-nous avec les détails de votre commande afin que nous puissions vous aider."],
      ["Dois-je créer un compte pour commander ?", "Aucun compte n’est nécessaire. Vous pouvez commander en indiquant vos coordonnées de livraison à la caisse."],
    ],
    help: "Besoin d’aide ?",
    contact: "Contacter FOODLY",
  },
  ar: {
    eyebrow: "مركز المساعدة",
    title: "الأسئلة الشائعة",
    intro: "إجابات سريعة لمساعدتك على الطلب والاستمتاع بخدمات فودلي.",
    group: "الطلب والتوصيل",
    questions: [
      ["كيف أقدّم طلباً؟", "اختر أطباقك وأضفها إلى السلة، ثم أدخل بيانات التواصل والتوصيل عند إتمام الطلب."],
      ["إلى أين توصل فودلي؟", "نخدم حالياً مناطق محددة في تونس. إذا قبلت صفحة إتمام الطلب منطقتك وعنوانك، يمكننا استلام طلبك."],
      ["كم تبلغ رسوم التوصيل؟", "تظهر رسوم التوصيل في سلتك وملخص الطلب قبل تأكيده."],
      ["كم يستغرق التوصيل؟", "تختلف المدة حسب المنطقة ونشاط المطعم. سيتواصل معك المطعم لتأكيد الطلب."],
      ["كيف يمكنني الدفع؟", "الدفع حالياً نقداً عند الاستلام. ادفع للمندوب عند وصول طلبك."],
      ["هل يمكنني تعديل الطلب أو إلغاؤه؟", "تواصل مع المطعم في أقرب وقت باستخدام الرقم الموجود في صفحة التواصل. قد لا يكون التعديل ممكناً بعد بدء التحضير."],
      ["ماذا أفعل إذا كان هناك صنف ناقص أو غير صحيح؟", "تواصل معنا مع تفاصيل طلبك لنساعدك في حل المشكلة."],
      ["هل أحتاج إلى حساب للطلب؟", "لا تحتاج إلى حساب. يمكنك الطلب بإدخال بيانات التوصيل عند إتمام الطلب."],
    ],
    help: "هل تحتاج إلى مساعدة؟",
    contact: "تواصل مع فودلي",
  },
};

function FAQ() {
  const { language } = useLanguage();
  const content = faqContent[language] || faqContent.en;

  return (
    <main className="faq-page" dir={language === "ar" ? "rtl" : "ltr"}>
      <header className="faq-hero">
        <span className="eyebrow">{content.eyebrow}</span>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
      </header>

      <section className="faq-content" aria-label={content.group}>
        <h2>{content.group}</h2>
        <div className="faq-list">
          {content.questions.map(([question, answer]) => (
            <details className="faq-item" key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <div className="faq-contact">
          <p>{content.help}</p>
          <Link to="/contact" className="primary-button">{content.contact}</Link>
        </div>
      </section>
    </main>
  );
}

export default FAQ;
