import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Bike, Check, CheckCircle2, ChefHat, Clock3, Package, RefreshCw, XCircle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { supabase } from "../lib/supabase";

const trackingSteps = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered"];

const copyByLanguage = {
  en: {
    eyebrow: "FOODLY ORDER TRACKING", title: "Follow your order", intro: "We’ll keep this page updated as your order moves along.",
    loading: "Loading your order…", missing: "We couldn’t find this order. Check the tracking link and try again.",
    unavailable: "Order tracking isn’t available right now. Please try again in a moment.",
    setup: "Order tracking needs the Supabase SQL migration to be run first.", retry: "Try again", refresh: "Refresh status",
    live: "This page refreshes automatically every 15 seconds.", placed: "Order placed", confirmed: "Confirmed", preparing: "Preparing your food", out_for_delivery: "On the way", delivered: "Delivered",
    placedDesc: "Your order was sent to FOODLY.", confirmedDesc: "FOODLY has accepted your order.", preparingDesc: "The kitchen is preparing your food.", out_for_deliveryDesc: "Your order is on its way to you.", deliveredDesc: "Your order has been delivered. Enjoy!",
    cancelled: "This order was cancelled.", reference: "ORDER REFERENCE", placedAt: "Placed", back: "Back to menu", lastUpdated: "Last updated",
  },
  fr: {
    eyebrow: "SUIVI DE COMMANDE FOODLY", title: "Suivez votre commande", intro: "Cette page se met à jour à chaque étape de votre commande.",
    loading: "Chargement de votre commande…", missing: "Commande introuvable. Vérifiez le lien de suivi.",
    unavailable: "Le suivi est indisponible pour le moment. Réessayez dans un instant.",
    setup: "Le suivi nécessite d’exécuter d’abord le script SQL Supabase.", retry: "Réessayer", refresh: "Actualiser le statut",
    live: "Actualisation automatique toutes les 15 secondes.", placed: "Commande reçue", confirmed: "Confirmée", preparing: "En préparation", out_for_delivery: "En livraison", delivered: "Livrée",
    placedDesc: "Votre commande a été envoyée à FOODLY.", confirmedDesc: "FOODLY a accepté votre commande.", preparingDesc: "La cuisine prépare votre repas.", out_for_deliveryDesc: "Votre commande est en route.", deliveredDesc: "Votre commande est livrée. Bon appétit !",
    cancelled: "Cette commande a été annulée.", reference: "RÉFÉRENCE DE COMMANDE", placedAt: "Passée le", back: "Retour au menu", lastUpdated: "Mis à jour",
  },
  ar: {
    eyebrow: "تتبع طلب FOODLY", title: "تابع طلبك", intro: "سيتم تحديث هذه الصفحة مع تقدم طلبك.",
    loading: "جارٍ تحميل طلبك…", missing: "لم نعثر على هذا الطلب. تحقق من رابط التتبع.",
    unavailable: "التتبع غير متاح الآن. حاول مرة أخرى بعد قليل.",
    setup: "يجب تشغيل ترحيل SQL في Supabase لتفعيل التتبع.", retry: "أعد المحاولة", refresh: "تحديث الحالة",
    live: "يتم تحديث الصفحة تلقائياً كل 15 ثانية.", placed: "تم استلام الطلب", confirmed: "تم التأكيد", preparing: "قيد التحضير", out_for_delivery: "في الطريق إليك", delivered: "تم التوصيل",
    placedDesc: "تم إرسال طلبك إلى FOODLY.", confirmedDesc: "وافق FOODLY على طلبك.", preparingDesc: "يجري تحضير طلبك الآن.", out_for_deliveryDesc: "طلبك في طريقه إليك.", deliveredDesc: "تم توصيل طلبك. بالهناء والشفاء!",
    cancelled: "تم إلغاء هذا الطلب.", reference: "رقم الطلب", placedAt: "تاريخ الطلب", back: "العودة إلى القائمة", lastUpdated: "آخر تحديث",
  },
};

function OrderTracking() {
  const { orderId = "" } = useParams();
  const { language } = useLanguage();
  const copy = copyByLanguage[language] || copyByLanguage.en;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let active = true;
    let firstLoad = true;

    async function refreshStatus() {
      if (!supabase) {
        if (active) {
          setError(copy.setup);
          setLoading(false);
        }
        return;
      }
      if (active && !firstLoad) setRefreshing(true);

      try {
        const { data, error: trackingError } = await supabase.rpc(
          "get_foodly_order_tracking",
          { p_order_id: orderId }
        );
        if (trackingError) throw trackingError;

        const result = Array.isArray(data) ? data[0] : data;
        if (!result) {
          if (active) setError(copy.missing);
          return;
        }

        if (active) {
          setOrder({ status: result.order_status, placedAt: result.placed_at });
          setError("");
          setLastUpdated(new Date());
        }
      } catch (trackingError) {
        console.error("FOODLY order tracking error:", trackingError);
        if (active) {
          setError(trackingError.code === "PGRST202" ? copy.setup : copy.unavailable);
        }
      } finally {
        firstLoad = false;
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    refreshStatus();
    const interval = window.setInterval(refreshStatus, 15000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [orderId, copy, refreshTrigger]);

  const statusIndex = trackingSteps.indexOf(order?.status);
  const isCancelled = order?.status === "cancelled";
  const labels = {
    pending: copy.placed,
    confirmed: copy.confirmed,
    preparing: copy.preparing,
    out_for_delivery: copy.out_for_delivery,
    delivered: copy.delivered,
  };
  const descriptions = {
    pending: copy.placedDesc,
    confirmed: copy.confirmedDesc,
    preparing: copy.preparingDesc,
    out_for_delivery: copy.out_for_deliveryDesc,
    delivered: copy.deliveredDesc,
  };
  const icons = [Package, CheckCircle2, ChefHat, Bike, CheckCircle2];

  return (
    <main className="tracking-page">
      <section className="tracking-card">
        <Link className="tracking-back" to="/menu"><ArrowLeft size={17} /> {copy.back}</Link>
        <span className="tracking-eyebrow">{copy.eyebrow}</span>
        <h1>{copy.title}</h1>
        <p className="tracking-intro">{copy.intro}</p>

        <div className="tracking-reference">
          <span>{copy.reference}</span>
          <strong>FD-{orderId.slice(0, 8).toUpperCase()}</strong>
          {order?.placedAt && <small>{copy.placedAt}: {new Date(order.placedAt).toLocaleString(language === "fr" ? "fr-TN" : language === "ar" ? "ar-TN" : "en-TN")}</small>}
        </div>

        {loading ? (
          <p className="tracking-message"><Clock3 size={19} /> {copy.loading}</p>
        ) : error ? (
          <div className="tracking-error" role="status">
            <p>{error}</p>
            <button type="button" onClick={() => setRefreshTrigger((value) => value + 1)}>{copy.retry}</button>
          </div>
        ) : order ? (
          <>
            {isCancelled ? (
              <div className="tracking-cancelled"><XCircle size={25} /><strong>{copy.cancelled}</strong></div>
            ) : (
              <div className="tracking-steps">
                {trackingSteps.map((status, index) => {
                  const StepIcon = icons[index];
                  const complete = statusIndex >= 0 && index < statusIndex;
                  const current = index === statusIndex;
                  return (
                    <div className={`tracking-step${complete ? " is-complete" : ""}${current ? " is-current" : ""}`} key={status}>
                      <div className="tracking-step-icon"><StepIcon size={19} />{complete && <Check className="tracking-step-check" size={12} />}</div>
                      <div className="tracking-step-copy"><strong>{labels[status]}</strong><p>{descriptions[status]}</p></div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="tracking-refresh-row">
              <span>{lastUpdated ? `${copy.lastUpdated}: ${lastUpdated.toLocaleTimeString(language === "fr" ? "fr-TN" : language === "ar" ? "ar-TN" : "en-TN", { hour: "2-digit", minute: "2-digit" })}` : copy.live}</span>
              <button type="button" onClick={() => { setRefreshing(true); setRefreshTrigger((value) => value + 1); }} disabled={refreshing} aria-label={copy.refresh}>
                <RefreshCw size={15} className={refreshing ? "is-spinning" : ""} /> {copy.refresh}
              </button>
            </div>
            <p className="tracking-live-note">{copy.live}</p>
          </>
        ) : null}
      </section>
    </main>
  );
}

export default OrderTracking;
