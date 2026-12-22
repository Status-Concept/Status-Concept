import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { getSupabase, isSupabaseConfigured } from "../lib/supabase";
import { sanitizePhone, sanitizeText } from "../utils/sanitize";
import { SHOWROOMS, CONTACT, HOURS } from "../data/showrooms";
import { useFavorites } from "../FavoritesContext";
import { bespokeMessage } from "../utils/bespoke";
import { terraceMessage } from "../utils/terrace";
import { enquiryMailto, enquiryWhatsapp, pasteNotice } from "../utils/enquiryLink";
import { getLangFromPath } from "../utils/language";
import "../styles/contact.css";
const showroomAlmancilImg = "/photography/showroom-almancil-original-clean-1440.webp";
const showroomQuintaImg = "/photography/showroom-quinta-1440.webp";

const INTERESTS = {
  "Outdoor Furniture": "Mobiliário de exterior",
  "Shade Solutions": "Soluções de sombra",
  "Outdoor Kitchens": "Cozinhas exteriores",
  "General Enquiry": "Pedido geral",
};

const FieldError = ({ field, text }) => text
  ? <p id={`enquiry-${field}-error`} className="rd-field-error fs" data-no-translate>{text}</p> : null;

const telHref = (n) => "tel:" + n.replace(/[^\d+]/g, "");

const CONTACT_PAGE = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const pt = getLangFromPath(location.pathname) === "pt";
  const { favorites } = useFavorites();
  const terrace = searchParams.has('terrace') && favorites.length ? terraceMessage(favorites, pt) : '';
  const showroomKey = searchParams.get("showroom");
  useEffect(() => {
    if (showroomKey) document.getElementById("visit-heading")?.scrollIntoView?.({ block: "start" });
  }, [showroomKey]);
  const directEnquiry = searchParams.get("enquiry") === "1";
  // A product enquiry can arrive via ?product= or router state (from a product page).
  const enquiryProduct = searchParams.get("product") || location.state?.product || "";
  const dimensions = searchParams.has('dimensions');
  const enquiryInterest = searchParams.get("interest") || location.state?.interest || "";
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", interest: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error | prepared
  const sentTitle = useRef(null);
  // The form is gone by then: without this the focus falls back to the top of the page.
  useEffect(() => { if (status === "sent") sentTitle.current?.focus(); }, [status]);
  const [copyStatus, setCopyStatus] = useState("");
  const [activeShowroom, setActiveShowroom] = useState(() => searchParams.get("showroom") === "almancil" ? 1 : 0);

  const previousDraft = useRef('');
  const draft = terrace || bespokeMessage(searchParams, pt) || (enquiryProduct ? (
    dimensions
      ? (pt ? 'Gostaria de saber as medidas de ' : 'Please send me the dimensions for ') + enquiryProduct + '.'
      : (pt ? 'Gostaria de pedir uma proposta para: ' : "I'd like a proposal for the ") + enquiryProduct + '.'
  ) : '');
  useEffect(() => {
    const previous = previousDraft.current;
    previousDraft.current = draft;
    setFormData(prev => ({
      ...prev, interest: prev.interest || enquiryInterest,
      message: !prev.message || prev.message === previous ? draft : prev.message
    }));
  }, [draft, enquiryInterest]);

  // Shared name/address/phone/maps come from the single-source data module;
  // the contact-page-specific fields (mobile, gps and image) stay here.
  const showroomExtra = {
    "quinta-do-lago": { mobile: CONTACT.mobile, gps: "37.062229, -8.038336", img: showroomQuintaImg },
    "almancil": { mobile: CONTACT.mobile, gps: "37.0927, -8.0400", img: showroomAlmancilImg },
  };
  useEffect(() => setActiveShowroom(searchParams.get("showroom") === "almancil" ? 1 : 0), [searchParams]);
  const showrooms = SHOWROOMS.map((s) => ({ name: s.name, address: s.address, phone: s.phone, maps: s.maps, ...showroomExtra[s.key] }));

  const active = showrooms[activeShowroom];
  const errors = {
    name: !formData.name.trim() && (pt ? "Escreva o seu nome." : "Please enter your name."),
    email: !formData.email.trim() ? (pt ? "Escreva o seu email para podermos responder." : "Please enter your email so we can reply.")
      : !/^\S+@\S+\.\S+$/.test(formData.email.trim()) && (pt ? "Verifique o email. Exemplo: nome@exemplo.pt" : "Please check the email address. Example: name@example.com"),
    message: !formData.message.trim() && (pt ? "Diga-nos em poucas palavras o que procura." : "Please tell us in a few words what you are looking for."),
  };
  const [checked, setChecked] = useState(false);
  const shownErrors = checked ? errors : {};
  const errorProps = (field) => ({
    "aria-invalid": shownErrors[field] ? true : undefined,
    "aria-describedby": shownErrors[field] ? `enquiry-${field}-error` : undefined,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;
    const missing = Object.keys(errors).find((field) => errors[field]);
    setChecked(Boolean(missing));
    if (missing) {
      event.currentTarget.elements[missing].focus();
      return;
    }
    if (!isSupabaseConfigured) {
      // Without an email app nothing opens, so the page says what happened.
      // A long enquiry is copied first: opening the email app takes the focus away.
      setCopyStatus("");
      if (!email.complete) await copyEnquiry();
      setStatus("prepared");
      window.location.assign(email.href);
      return;
    }
    setStatus("sending");

    const payload = {
      name: sanitizeText(formData.name).slice(0, 200),
      email: formData.email.trim().slice(0, 320),
      phone: sanitizePhone(formData.phone).slice(0, 40),
      interest: formData.interest.slice(0, 100),
      message: sanitizeText(formData.message).slice(0, 4000),
      source: (enquiryProduct || terrace) ? "product_enquiry" : "contact_page",
    };

    try {
      const supabase = await getSupabase();
      if (!supabase) throw new Error("no-backend");
      const { error } = await supabase.from("enquiries").insert(payload);
      if (error) throw error;
      setStatus("sent");
      setFormData({ name: "", email: "", phone: "", interest: "", message: "" });
    } catch {
      // Do NOT claim success on failure — surface an honest error with direct
      // contact routes, keeping the user's input so they can retry.
      setStatus("error");
    }
  };

  // Pre-composed mailto so a failed submit still has a one-click manual route.
  const interestName = (pt && INTERESTS[formData.interest]) || formData.interest;
  const enquirySubject = (pt ? "Pedido através do site — " : "Website enquiry — ") + (interestName || enquiryProduct || (pt ? "Geral" : "General"));
  const labels = pt ? ["Nome", "Email", "Telefone", "Interesse"] : ["Name", "Email", "Phone", "Interest"];
  const enquiryBody = [formData.name, formData.email, formData.phone, interestName || "—"]
    .map((value, index) => `${labels[index]}: ${value}`).join("\n") + `\n\n${formData.message}`;
  const notice = pasteNotice(pt);
  const email = enquiryMailto({ to: CONTACT.email, subject: enquirySubject, body: enquiryBody, notice });

  const copyEnquiry = async (text = `${enquirySubject}\n\n${enquiryBody}`) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(pt ? "Pedido copiado. Cole-o no seu email ou mensagem." : "Enquiry copied. Paste it into your email or message.");
    } catch {
      setCopyStatus(pt ? "Não foi possível copiar. Selecione e copie o texto abaixo." : "Could not copy. Select and copy the text below.");
    }
  };

  const whatsappProps = (body) => {
    const { href, complete } = enquiryWhatsapp({ body, notice });
    return { href, target: "_blank", rel: "noopener noreferrer", onClick: complete ? undefined : () => copyEnquiry(body) };
  };

  return (
    <Layout>
      <main className={`contact-page${directEnquiry ? " contact-page--direct" : ""}`}>
        <section id="contact-enquiry" className="contact-enquiry" aria-labelledby="enquiry-heading">
          {!directEnquiry && <div className="contact-enquiry-copy">
            <h1 className="ff">{pt ? "Fale connosco" : "Get in touch"}</h1>
            <div className="contact-direct fs">
              <a href={CONTACT.phoneHref}><span>Call the team</span><span data-no-translate>{CONTACT.phone}</span></a>
              <a href={CONTACT.emailHref}><span>Email us</span><span data-no-translate>{CONTACT.email}</span></a>
              <a {...whatsappProps(formData.message || (pt ? "Olá STATVS, gostaria de ajuda com o meu espaço exterior." : "Hello STATVS, I'd like help with my outdoor space."))}><span>WhatsApp</span><span>Send a message ↗</span></a>
              {copyStatus && status !== "prepared" && <p role="status" data-no-translate>{copyStatus}</p>}
            </div>
            <img className="contact-terrace" src="/photography/showroom-quinta-1440.webp" alt="Showroom Quinta do Lago" loading="lazy" />
          </div>}
        <div className="contact-form-panel">
          {enquiryProduct && <p className="contact-form-context fs" data-no-translate title={enquiryProduct}>{enquiryProduct}</p>}
          {directEnquiry ? <h1 id="enquiry-heading" className="ff">{pt ? "Pedir proposta" : "Request a proposal"}</h1> : <h2 id="enquiry-heading" className="ff">Tell us what you need</h2>}

          {status === "sent" ? (
            <div className="rd-form-success" role="status" style={{ padding: "32px 0" }}>
              <h3 ref={sentTitle} tabIndex={-1} className="ff" style={{ fontSize: 26, fontWeight: 400, marginBottom: 12, outline: "none" }}>Thank you — your enquiry is on its way.</h3>
              <p className="fs rd-lede" style={{ marginBottom: 24 }}>The showroom team replies within one business day. For anything urgent, call <a href={CONTACT.phoneHref} data-no-translate style={{ color: "var(--accent)" }}>{CONTACT.phone}</a> or message us on <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" data-no-translate style={{ color: "var(--accent)" }}>WhatsApp</a>.</p>
              <button type="button" className="cb cd" style={{ alignSelf: "start" }} onClick={() => setStatus("idle")}>Send another enquiry</button>
            </div>
          ) : (
            <form className="rd-floating-grid" onSubmit={handleSubmit} noValidate>
              {status === "error" && (
                <div className="rd-form-error" role="alert" style={{ padding: "14px 16px", border: "1px solid var(--mid-grey)", borderRadius: 2, background: "var(--off-white)", fontSize: 13, lineHeight: 1.6, color: "var(--text-dark)" }}>
                  We couldn't send your enquiry just now. Please try again — or reach us directly:{" "}
                  <a href={CONTACT.phoneHref} data-no-translate style={{ color: "var(--accent-hover)" }}>{pt ? "ligue" : "call"}</a>,{" "}
                  <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" data-no-translate style={{ color: "var(--accent-hover)" }}>WhatsApp</a>{" "}<span data-no-translate>{pt ? "ou" : "or"}</span>{" "}
                  <a href={email.href} onClick={email.complete ? undefined : () => copyEnquiry()} data-no-translate style={{ color: "var(--accent-hover)" }}>email</a>.
                </div>
              )}
              <div className="rd-field">
                <label htmlFor="enquiry-name">Name</label>
                <input id="enquiry-name" name="name" maxLength={200} value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} autoComplete="name" required {...errorProps("name")} />
                <FieldError field="name" text={shownErrors.name} />
              </div>
              <div className="rd-field">
                <label htmlFor="enquiry-email">Email</label>
                <input id="enquiry-email" name="email" maxLength={320} type="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} autoComplete="email" required {...errorProps("email")} />
                <FieldError field="email" text={shownErrors.email} />
              </div>
              <div className="rd-field">
                <label htmlFor="enquiry-phone">Phone</label>
                <input id="enquiry-phone" name="phone" type="tel" maxLength={40} value={formData.phone} onChange={(event) => setFormData({ ...formData, phone: event.target.value })} autoComplete="tel" />
              </div>
              <div className="rd-field">
                <label htmlFor="enquiry-interest">Interest</label>
                <select id="enquiry-interest" name="interest" value={formData.interest} onChange={(event) => setFormData({ ...formData, interest: event.target.value })}>
                  <option value="">Choose an option</option>
                  {Object.keys(INTERESTS).map((interest) => <option key={interest} value={interest}>{interest}</option>)}
                </select>
              </div>
              <div className="rd-field">
                <label htmlFor="enquiry-message">Message</label>
                <textarea id="enquiry-message" name="message" rows={terrace ? Math.min(favorites.length * 3 + 3, 14) : 5} maxLength={4000} value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} required {...errorProps("message")} />
                <FieldError field="message" text={shownErrors.message} />
              </div>
              <button type="submit" className="cb cg" style={{ alignSelf: "start", opacity: status === "sending" ? 0.6 : 1 }} disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : (isSupabaseConfigured ? "Send enquiry" : "Prepare email enquiry")}
              </button>
              <p className="fs" style={{ fontSize: 12, color: "var(--text-grey)", marginTop: 4, lineHeight: 1.6 }}>
                {isSupabaseConfigured ? "We reply within one business day. Your details are only used for this enquiry." : "Review the prepared email and press Send."}
                {" "}<LocalizedLink to="/privacy" style={{ color: "inherit", textDecoration: "underline" }}>Privacy Policy</LocalizedLink>
              </p>
              {status === "prepared" && (
                <div role="status" data-no-translate className="fs contact-prepared">
                  <p>{email.complete
                    ? (pt ? "Preparámos o email. Falta carregar em Enviar na sua aplicação de email." : "Your email is ready. Press Send in your email app to finish.")
                    : (pt ? "O pedido é demasiado longo para abrir já escrito. Cole o texto completo no email e carregue em Enviar." : "This enquiry is too long to open already written. Paste the full text into the email and press Send.")}</p>
                  <p>{pt ? "Não abriu nada? Copie o pedido ou fale connosco:" : "Nothing opened? Copy the enquiry or contact us:"}</p>
                  <div className="contact-prepared-actions">
                    <button type="button" className="cb cd" onClick={() => copyEnquiry()}>{pt ? "Copiar pedido" : "Copy enquiry"}</button>
                    <a {...whatsappProps(enquiryBody)}>WhatsApp</a>
                    <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                  </div>
                  {copyStatus && <p>{copyStatus}</p>}
                  <pre>{enquiryBody}</pre>
                </div>
              )}
            </form>
          )}
        </div>
      </section>
        {!directEnquiry && (
        <section className="contact-visit" aria-labelledby="visit-heading">
          <div className="contact-visit-details">
            <h2 id="visit-heading" className="ff">Our showrooms</h2>
            <div className="contact-location-picker" role="group" aria-label={pt ? "Escolha um showroom" : "Choose a showroom"}>
              {showrooms.map((showroom, index) => (
                <button key={showroom.name} type="button" aria-pressed={activeShowroom === index} aria-controls="contact-location" onClick={() => setActiveShowroom(index)}>{showroom.name}</button>
              ))}
            </div>
            <div id="contact-location" className="contact-location" aria-live="polite" aria-atomic="true">
              <h3 className="ff">{active.name}</h3>
              <address className="fs" data-no-translate>{active.address}</address>
              <a className="contact-text-link fs" href={active.maps} target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
              <a className="contact-location-phone fs" href={telHref(active.phone)} data-no-translate>{active.phone}</a>
            </div>
            <dl className="contact-hours fs">{HOURS.map((hour) => <div key={hour.label}><dt>{hour.label}</dt><dd>{hour.value}</dd></div>)}</dl>
          </div>
          <figure className={`contact-visit-photo${activeShowroom === 1 ? " contact-visit-photo--almancil" : ""}`}>
            <img src={activeShowroom === 0 ? "/photography/showroom-quinta-2-1440.webp" : active.img} srcSet={activeShowroom === 1 ? "/photography/showroom-almancil-original-clean-800.webp 800w, /photography/showroom-almancil-original-clean-1440.webp 1440w" : undefined} sizes="(max-width: 760px) 100vw, 55vw" alt={`Showroom ${active.name}`} loading="lazy" width="1440" height={activeShowroom === 1 ? "481" : "808"} />
            <figcaption className="fs"><span>{active.name}</span>{activeShowroom === 1 && <span>AI-retouched photograph</span>}</figcaption>
          </figure>
        </section>

        )}
      </main>
    </Layout>
  );
};

export default CONTACT_PAGE;
