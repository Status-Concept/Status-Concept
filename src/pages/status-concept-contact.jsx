import NewTab from '../components/NewTab'
import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import StudioImage from "../components/StudioImage";
import LocalizedLink from "../components/LocalizedLink";
import RobotCheck from "../components/RobotCheck";
import { offersContacts, problemOf, problemText } from "../data/enquiryProblems";
import { ROBOT_CHECK_KEY, SITE_FEATURES } from "../config/sitePhase";
import { SHOWROOMS, CONTACT, OPENING, callCost } from "../data/showrooms";
import { useFavorites } from "../FavoritesContext";
import { useSelectionDraft } from "../utils/selectionDraft";
import { productSrcSet } from "../utils/imageVariants";
import { enquiryMailto, enquiryWhatsapp, pasteNotice } from "../utils/enquiryLink";
import { askedPage, askedProduct, openingLine, visitLine } from "../utils/enquiryPath";
import { enquiryText, INTERESTS, isEmail, VISITORS } from "../utils/enquiryText";
import { sendEnquiry } from "../utils/sendEnquiry";
import { forgetTyped, keepTyped, ownWords, typedFields, typedLast, typedProposal, withOwnWords, withProposal } from "../utils/typedEnquiry";
import { getLangFromPath, withLang } from "../utils/language";
import { photographySrcSet } from "../utils/imageVariants";
import { siteAddress } from "../utils/siteAddress";
import "../styles/contact.css";
import { confirmedLines, SHOWROOM_FACTS } from "../data/showroomFacts";

const checksRobots = SITE_FEATURES.enquiryEmail && Boolean(ROBOT_CHECK_KEY);

const FieldError = ({ field, text }) => text
  ? <p id={`enquiry-${field}-error`} className="rd-field-error fs" data-no-translate>{text}</p> : null;

const EMPTY = { name: "", email: "", phone: "", interest: "", visitor: "", showroom: "", day: "", place: "", message: "" };

// Today where the visitor is, as the calendar of the browser writes it.
const today = () => new Date().toLocaleDateString("sv-SE");

const showroomPath = key => key ? `/about#${key}` : "/about";

const ContactIcon = ({ children }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const MapPin = () => (
  <ContactIcon>
    <path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </ContactIcon>
);

const CONTACT_PAGE = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const pt = getLangFromPath(location.pathname) === "pt";
  const { favorites } = useFavorites();
  const [formData, setFormData] = useState(() => ({ ...EMPTY, ...typedFields() }));
  const proposed = useRef(typedProposal());
  const showroomKey = SHOWROOMS.find(({ key }) => key === searchParams.get("showroom"))?.key || "";
  const visit = searchParams.get("visit") === "1";
  const chosenShowroom = visit && SHOWROOMS.find(({ key }) => key === formData.showroom);
  const { text: selection, compact, rows, pending, failed } = useSelectionDraft(searchParams, favorites, pt, visit ? visitLine({ showroom: chosenShowroom, list: true }, pt) : undefined);
  const directEnquiry = visit || searchParams.get("enquiry") === "1";
  const terrace = searchParams.has("terrace");
  // A product enquiry can arrive via ?product= or router state (from a product page).
  const enquiryProduct = askedProduct(searchParams, pt) || location.state?.product || "";
  const productPage = askedPage(searchParams);
  // Changing the showroom edits this visit, so don't reinsert a draft the visitor rewrote.
  const requestParams = new URLSearchParams(searchParams);
  if (visit) requestParams.delete('showroom');
  const request = (location.state?.product || '') + '?' + requestParams;
  const dimensions = searchParams.has('dimensions');
  const enquiryInterest = searchParams.get("interest") || location.state?.interest || "";
  // From the latest values: typing at once must not undo what the page has just filled in.
  const change = ({ target: { name, value } }) => {
    // The email that was prepared no longer says what is written here.
    setStatus((now) => (now === "prepared" ? "idle" : now));
    if (name === "message") proposed.current = { request, draft };
    keepTyped(name, value, { request, draft });
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (visit && name === "showroom") {
      // Going back from the addresses should restore the selected shop, not the original one.
      const next = new URLSearchParams(requestParams);
      if (value) next.set("showroom", value);
      setSearchParams(next, { replace: true, state: { ...location.state, keepPlace: true } });
    }
  };
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error | prepared
  const [robotAnswer, setRobotAnswer] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [problem, setProblem] = useState("failed");
  const sentTitle = useRef(null);
  // The form is gone by then: without this the focus falls back to the top of the page.
  useEffect(() => { if (status === "sent") sentTitle.current?.focus(); }, [status]);
  const [copyStatus, setCopyStatus] = useState("");

  const page = productPage && '\n' + siteAddress(productPage, pt);
  const draft = terrace ? "" : selection || (visit ? visitLine({ showroom: chosenShowroom, name: enquiryProduct }, pt) + page : enquiryProduct ? (
    dimensions
      ? (pt ? 'Gostaria de saber as medidas de: ' : 'Please send me the dimensions of: ') + enquiryProduct + '.'
      : (pt ? 'Gostaria de pedir uma proposta para: ' : "I'd like a proposal for: ") + enquiryProduct + '.'
  ) + page : openingLine(searchParams, pt));
  useEffect(() => {
    const previous = proposed.current;
    if (draft) proposed.current = { request, draft };
    setFormData(prev => {
      const message = withProposal(prev.message, previous, { request, draft });
      // What the visitor wrote goes along from the list to a piece, and back.
      const carried = terrace
        ? { message, ...(typedLast() === "message" && ownWords(prev.message, previous.draft) && { terraceNote: ownWords(prev.message, previous.draft) }) }
        : { message: typedLast() === "terraceNote" ? withOwnWords(message, draft, prev.terraceNote) : message };
      return { ...prev, interest: prev.interest || enquiryInterest, ...carried };
    });
  }, [draft, request, enquiryInterest, terrace]);
  // Another product, or Contact opened again from the menu: what was prepared belongs to the enquiry before.
  useEffect(() => setStatus((now) => (now === "prepared" ? "idle" : now)), [location.key]);
  const visitorKind = Object.hasOwn(VISITORS, searchParams.get("visitor") || "") ? searchParams.get("visitor") : "";
  useEffect(() => setFormData(prev => ({
    ...prev, visitor: visitorKind || prev.visitor, showroom: visit ? showroomKey || prev.showroom : "", day: visit ? prev.day : "",
  })), [visit, showroomKey, visitorKind]);

  // The list is always built from today's saved pieces. Only the visitor's note is editable.
  const withNote = list => [list, formData.terraceNote].filter(Boolean).join("\n\n");
  const message = terrace ? withNote(selection) : formData.message;
  const errors = {
    name: !formData.name.trim() && (pt ? "Escreva o seu nome." : "Please enter your name."),
    email: !formData.email.trim() ? (pt ? "Escreva o seu email para podermos responder." : "Please enter your email so we can reply.")
      : !isEmail(formData.email.trim()) && (pt ? "Verifique o email. Exemplo: nome@exemplo.pt" : "Please check the email address. Example: name@example.com"),
    message: !message.trim() && (pt ? "Diga-nos em poucas palavras o que procura." : "Please tell us in a few words what you are looking for."),
  };
  const [checked, setChecked] = useState(false);

  // Bookmarks of the former showroom section still lead to the right address.
  if (showroomKey && [...searchParams].length === 1 && !enquiryProduct && !enquiryInterest) {
    return <Navigate replace to={withLang(showroomPath(showroomKey), getLangFromPath(location.pathname))} />;
  }

  const shownErrors = checked ? errors : {};
  const errorProps = (field) => ({
    "aria-invalid": shownErrors[field] ? true : undefined,
    "aria-describedby": [shownErrors[field] && `enquiry-${field}-error`, field === "message" && "enquiry-message-note"].filter(Boolean).join(" ") || undefined,
  });

  const optional = pt ? "(opcional)" : "(optional)";
  const replies = confirmedLines(SHOWROOM_FACTS.reply, pt);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending" || pending || failed) return;
    const missing = Object.keys(errors).find((field) => errors[field]);
    setChecked(Boolean(missing));
    if (missing) {
      event.currentTarget.elements[missing].focus();
      return;
    }
    if (!SITE_FEATURES.enquiryEmail) {
      // Without an email app nothing opens, so the page says what happened.
      // A long enquiry is copied first: opening the email app takes the focus away.
      setCopyStatus("");
      if (!email.complete) await copyEnquiry();
      setStatus("prepared");
      window.location.assign(email.href);
      return;
    }
    if (checksRobots && !robotAnswer) {
      setProblem(robotAnswer === null ? "blocked" : "waiting");
      setStatus("error");
      // One that did not load is asked for again. One still on the page goes on.
      if (robotAnswer === null) {
        setRobotAnswer("");
        setAttempt((count) => count + 1);
      }
      return;
    }
    setStatus("sending");
    const enquiry = { ...formData, message, product: enquiryProduct, lang: pt ? "pt" : "en", leave_empty: event.currentTarget.elements.leave_empty.value,
      ...(checksRobots && { robot_check: robotAnswer }) };
    delete enquiry.terraceNote;
    try {
      await sendEnquiry(enquiry);
      setStatus("sent");
      forgetTyped();
      setFormData(EMPTY);
    } catch (error) {
      // Do NOT claim success on failure — surface an honest error with direct
      // contact routes, keeping the user's input so they can retry.
      setProblem(problemOf(error));
      setStatus("error");
    }
    // The answer of the check serves once.
    setRobotAnswer("");
    setAttempt((count) => count + 1);
  };

  // Pre-composed mailto so a failed submit still has a one-click manual route.
  const { subject: enquirySubject, body: enquiryBody } = enquiryText({ ...formData, message, product: enquiryProduct }, pt);
  const notice = pasteNotice(pt);
  const shortBody = compact && enquiryText({ ...formData, message: withNote(compact), product: enquiryProduct }, pt).body;
  const email = enquiryMailto({ to: CONTACT.email, subject: enquirySubject, body: enquiryBody, compact: shortBody, notice });

  const copyEnquiry = async (text = `${enquirySubject}\n\n${enquiryBody}`) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(pt ? "Pedido copiado. Cole-o no seu email ou mensagem." : "Enquiry copied. Paste it into your email or message.");
    } catch {
      setCopyStatus(pt ? "Não foi possível copiar. Selecione e copie o texto abaixo." : "Could not copy. Select and copy the text below.");
    }
  };

  const whatsappProps = (body) => {
    const { href, complete } = enquiryWhatsapp({ body, notice, compact: body === enquiryBody ? shortBody : compact && withNote(compact) });
    return { href, target: "_blank", rel: "noopener noreferrer", onClick: complete ? undefined : () => copyEnquiry(body) };
  };

  const projectFields = (
    <>
      <div className="rd-field" data-no-translate>
        <label htmlFor="enquiry-visitor">{pt ? "Sou" : "I am"} <span className="field-optional">{optional}</span></label>
        <select id="enquiry-visitor" name="visitor" value={formData.visitor} onChange={change}>
          <option value="">{pt ? "Escolha uma opção" : "Choose an option"}</option>
          {Object.entries(VISITORS).map(([key, names]) => <option key={key} value={key}>{names[pt ? 1 : 0]}</option>)}
        </select>
      </div>
      <div className="rd-field" data-no-translate>
        <label htmlFor="enquiry-place">{pt ? "Onde fica o terraço?" : "Where is the terrace?"} <span className="field-optional">{optional}</span></label>
        <input id="enquiry-place" name="place" maxLength={200} value={formData.place} onChange={change} autoComplete="off" />
      </div>
    </>
  );

  return (
    <Layout>
      <main className={`contact-page ${directEnquiry ? "contact-page--direct" : "contact-page--split"}`}>
        <section id="contact-enquiry" className="contact-enquiry" aria-labelledby="enquiry-heading">
          {!directEnquiry && <div className="contact-portrait" data-no-translate>
            <img
              src="/photography/hero-tahiti-lead-chine-1440.webp"
              srcSet={`${photographySrcSet("hero-tahiti-lead-chine")}, /photography/hero-tahiti-lead-chine-1920.webp 1920w, /photography/hero-tahiti-lead-chine-2560.webp 2560w`}
              // Behind the text of a phone it is 690px wide: two dots for each pixel are enough in the dark.
              sizes="(max-width: 760px) max(67vw, 460px), max(50vw, 150svh, 1200px)"
              fetchPriority="high"
              alt=""
            />
            <address className="contact-channels" aria-label={pt ? "Fale connosco" : "Get in touch"}>
              <a {...whatsappProps(message || (pt ? "Olá STATVS, gostaria de ajuda com o meu espaço exterior." : "Hello STATVS, I'd like help with my outdoor space."))}>
                <ContactIcon>
                  <path d="M3.5 17a10 10 0 1 1 3.6 3.7L2 22z" />
                  <path fill="currentColor" stroke="none" d="M7.1 7c.5-.6 1.5-.6 1.9-.5.3 0 .4.3.6.7l1 2.3c.1.3 0 .5-.2.8l-.9 1c-.2.2 0 .5.1.7.7 1.2 1.8 2.2 3.2 2.8.3.1.5.1.7-.1l1-1.3c.2-.3.4-.3.7-.2l2.4 1.2c.4.2.4.5.3 1-.2 1.4-1.8 2.2-3.1 2.1-3.4-.3-7.9-4.1-8.5-7.7-.2-1 .2-2.1.8-2.8Z" />
                </ContactIcon>
                <span>WhatsApp<NewTab showArrow={false} /></span>
              </a>
              <div>
                <a href={CONTACT.phoneHref} aria-describedby="contact-call-cost">
                  <ContactIcon><path d="M6.7 2.4 10 7.1c.3.5.2 1.1-.2 1.5L8 10.4a16 16 0 0 0 5.6 5.6l1.8-1.8c.4-.4 1-.5 1.5-.2l4.7 3.3c.5.4.6 1.1.2 1.6l-1.6 2c-.7.8-1.8 1.2-2.9.9C10.8 20.1 3.9 13.2 2.2 6.7a2.8 2.8 0 0 1 .9-2.9l2-1.6c.5-.4 1.2-.3 1.6.2Z" /></ContactIcon>
                  {CONTACT.phone}
                </a>
                <p id="contact-call-cost" className="fs">{callCost(CONTACT.phone, pt)}</p>
              </div>
              <a href={CONTACT.emailHref}>
                <ContactIcon><rect x="1.5" y="4" width="21" height="16" rx="1" /><path d="m2 5 10 8L22 5" /></ContactIcon>
                {CONTACT.email}
              </a>
              <p>
                <ContactIcon>
                  <rect x="2.5" y="4" width="19" height="18" rx="2" />
                  <path d="M7 2v4m10-4v4M3 9h18M7 13h.5m4.5 0h.5m4.5 0h.5M7 17h.5m4.5 0h.5m4.5 0h.5" />
                </ContactIcon>
                {OPENING.sentence[pt ? 1 : 0].replace(/\.$/, "")}
              </p>
            </address>
            {copyStatus && status !== "prepared" && <p className="fs">{copyStatus}</p>}
            <div className="contact-visits" role="group" aria-labelledby="contact-visits-label">
              <p id="contact-visits-label">{pt ? "Visite-nos:" : "Visit us:"}</p>
              {SHOWROOMS.map(({ key, name }) => (
                <LocalizedLink key={key} to={showroomPath(key)}><MapPin />{name}</LocalizedLink>
              ))}
            </div>
          </div>}
        <div className="contact-form-panel">
          {!directEnquiry && <h1 id="enquiry-heading" className="ff">Contact</h1>}
          {enquiryProduct && <p className="contact-form-context fs" data-no-translate title={enquiryProduct}>{enquiryProduct}</p>}
          {directEnquiry ? <h1 id="enquiry-heading" className="ff">{visit ? (pt ? "Visitar um showroom" : "Visit a showroom") : pt ? "Pedir proposta" : "Request a proposal"}</h1> : <h2 id="contact-form-heading" className="sr-only">Tell us what you need</h2>}

          {visit && <p className="fs" data-no-translate>
            <LocalizedLink className="contact-text-link" to={showroomPath(chosenShowroom?.key)}>
              <MapPin />{pt ? "Moradas e horários" : "Locations and hours"}
            </LocalizedLink>
          </p>}
          <p className="sr-only" aria-live="polite" data-no-translate>{[status === "prepared" && (pt ? "O pedido está pronto. Veja os passos por baixo do formulário." : "Your enquiry is ready. See the steps below the form."), copyStatus].filter(Boolean).join(" ")}</p>
          {status === "sent" ? (
            <div style={{ padding: "32px 0" }}>
              <h2 ref={sentTitle} tabIndex={-1} className="ff" style={{ fontSize: 26, fontWeight: 400, lineHeight: 1.25, marginBottom: 12, outline: "none" }}>Your enquiry has been sent</h2>
              <p className="fs rd-lede" style={{ marginBottom: 24 }}>The showroom team will be in touch. For anything urgent, call <a href={CONTACT.phoneHref} data-no-translate style={{ color: "var(--accent)", whiteSpace: "nowrap" }}>{CONTACT.phone}</a> or message us on <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" data-no-translate style={{ color: "var(--accent)" }}>WhatsApp <NewTab /></a>.</p>
              {replies.length > 0 && <p className="fs rd-lede" style={{ marginBottom: 24 }} data-no-translate>{replies.join(" ")}</p>}
              <button type="button" className="cb cd" style={{ alignSelf: "start" }} onClick={() => setStatus("idle")}>Send another enquiry</button>
            </div>
          ) : (
            <form className="rd-floating-grid" aria-labelledby={directEnquiry ? "enquiry-heading" : "contact-form-heading"} onSubmit={handleSubmit} noValidate>
              <div className="rd-field">
                <label htmlFor="enquiry-name">Name</label>
                <input id="enquiry-name" name="name" maxLength={200} value={formData.name} onChange={change} autoComplete="name" required {...errorProps("name")} />
                <FieldError field="name" text={shownErrors.name} />
              </div>
              <div className="rd-field">
                <label htmlFor="enquiry-email">Email</label>
                <input id="enquiry-email" name="email" maxLength={320} type="email" value={formData.email} onChange={change} autoComplete="email" required {...errorProps("email")} />
                <FieldError field="email" text={shownErrors.email} />
              </div>
              <div className="rd-field">
                <label htmlFor="enquiry-phone"><span>Phone</span> <span className="field-optional" data-no-translate>({pt ? "opcional" : "optional"})</span></label>
                <input id="enquiry-phone" name="phone" type="tel" maxLength={40} value={formData.phone} onChange={change} autoComplete="tel" />
              </div>
              <div className="rd-field">
                <label htmlFor="enquiry-interest"><span>Interest</span> <span className="field-optional" data-no-translate>({pt ? "opcional" : "optional"})</span></label>
                <select id="enquiry-interest" name="interest" value={formData.interest} onChange={change}>
                  <option value="">Choose an option</option>
                  {Object.keys(INTERESTS).map((interest) => <option key={interest} value={interest} data-no-translate>{pt ? INTERESTS[interest] : interest[0] + interest.slice(1).toLowerCase()}</option>)}
                </select>
              </div>
              {visit && <>
                <div className="rd-field" data-no-translate>
                  <label htmlFor="enquiry-showroom">Showroom <span className="field-optional">{optional}</span></label>
                  <select id="enquiry-showroom" name="showroom" value={formData.showroom} onChange={change}>
                    <option value="">{pt ? "Ainda não sei" : "Not sure yet"}</option>
                    {SHOWROOMS.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
                  </select>
                </div>
                <div className="rd-field" data-no-translate>
                  <label htmlFor="enquiry-day">{pt ? "Dia preferido" : "Preferred day"} <span className="field-optional">{optional}</span></label>
                  <input id="enquiry-day" name="day" type="date" min={today()} value={formData.day} onChange={change} aria-describedby="enquiry-day-note" />
                  <p id="enquiry-day-note" className="field-note fs">{pt ? "É uma preferência, ainda não é uma marcação." : "This is a preference, not a booking."}</p>
                </div>
              </>}
              {directEnquiry ? projectFields : (
                <details className="contact-project-details" open={Boolean(visitorKind)}>
                  <summary data-no-translate>{pt ? "Perfil e localização do projeto" : "Profile and project location"} {optional}</summary>
                  {projectFields}
                </details>
              )}
              {failed && <p role="alert" data-no-translate>{pt ? "Não foi possível verificar as peças. Recarregue a página para tentar de novo." : "We could not check the pieces. Reload the page to try again."}</p>}
              {terrace && selection && <section className="enquiry-selection" data-no-translate>
                <h2>{pt ? "O meu terraço" : "My Terrace"}</h2>
                <LocalizedLink to="/favorites">{pt ? "Editar peças" : "Edit pieces"}</LocalizedLink>
                <ul>
                  {rows.map(({ id, name, photo, details, note }) => <li key={id}>
                    {photo && <StudioImage src={photo} srcSet={productSrcSet(photo)} sizes="72px" width="72" height="60" alt="" loading="lazy" />}
                    <div><strong>{name}</strong>{details && <span>{details}</span>}{note && <span>{note}</span>}</div>
                  </li>)}
                </ul>
              </section>}
              <div className="rd-field">
                <label htmlFor="enquiry-message" data-no-translate>{pt ? "Mensagem" : "Message"}{terrace && selection ? " " + optional : ""}</label>
                <textarea id="enquiry-message" name="message" rows={terrace ? 3 : 5} maxLength={20000}
                  value={terrace ? formData.terraceNote || "" : formData.message}
                  onChange={terrace ? event => change({ target: { name: "terraceNote", value: event.target.value } }) : change}
                  required={!terrace || !selection} {...errorProps("message")} />
                <FieldError field="message" text={shownErrors.message} />
                <p id="enquiry-message-note" className="field-note fs" data-no-translate>{pt
                  ? "Envie uma fotografia ou esboço com medidas por " + (SITE_FEATURES.enquiryEmail ? "WhatsApp." : "WhatsApp ou email.")
                  : "Send a photo or sketch with measurements by " + (SITE_FEATURES.enquiryEmail ? "WhatsApp." : "WhatsApp or email.")}</p>
              </div>
              {/* Only programs that fill in every field reach this one. */}
              <div className="contact-trap" aria-hidden="true"><input name="leave_empty" tabIndex={-1} autoComplete="off" /></div>
              {checksRobots && <RobotCheck key={attempt} onAnswer={setRobotAnswer} pt={pt} />}
              <button type="submit" className="cb cg" style={{ alignSelf: "start", opacity: status === "sending" ? 0.6 : 1 }} disabled={status === "sending" || pending || failed}>
                {status === "sending" ? "Sending…" : (SITE_FEATURES.enquiryEmail ? "Send enquiry" : "Prepare email enquiry")}
              </button>
              {replies.length > 0 && <p className="field-note fs" data-no-translate>{replies.join(" ")}</p>}
              {status === "error" && (
                <div className="rd-form-error fs" role="alert" style={{ padding: "14px 16px", border: "1px solid var(--mid-grey)", borderRadius: 2, background: "var(--off-white)", fontSize: 14, lineHeight: 1.6, color: "var(--text-dark)" }}>
                  <p data-no-translate>{problemText(problem, pt)}</p>
                  {offersContacts(problem) && <p data-no-translate>{pt ? "Também pode contactar-nos diretamente:" : "You can also contact us directly:"}{" "}
                  <a href={CONTACT.phoneHref} data-no-translate style={{ color: "var(--accent-hover)" }}>{pt ? "ligue" : "call"}</a>,{" "}
                  <a {...whatsappProps(enquiryBody)} data-no-translate style={{ color: "var(--accent-hover)" }}>WhatsApp</a>{" "}<span data-no-translate>{pt ? "ou" : "or"}</span>{" "}
                  <a href={email.href} onClick={email.complete ? undefined : () => copyEnquiry()} data-no-translate style={{ color: "var(--accent-hover)" }}>email</a>.</p>}
                  {copyStatus && <p data-no-translate style={{ marginTop: 6 }}>{copyStatus}</p>}
                </div>
              )}
              <p className="fs" style={{ fontSize: 12, color: "var(--text-grey)", marginTop: 4, lineHeight: 1.6 }}>
                {SITE_FEATURES.enquiryEmail ? "Your details are only used for this enquiry." : "Review the prepared email and press Send."}
                {" "}<LocalizedLink to="/privacy" className="contact-policy">Privacy policy</LocalizedLink>
              </p>
              {status === "prepared" && (
                <div data-no-translate className="fs contact-prepared">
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
      </main>
    </Layout>
  );
};

export default CONTACT_PAGE;
