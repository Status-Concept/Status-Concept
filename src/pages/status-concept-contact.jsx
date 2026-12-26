import StreetAddress from '../components/StreetAddress'
import NewTab from '../components/NewTab'
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import RobotCheck from "../components/RobotCheck";
import { offersContacts, problemOf, problemText } from "../data/enquiryProblems";
import { ROBOT_CHECK_KEY, SITE_FEATURES } from "../config/sitePhase";
import { SHOWROOMS, CONTACT, HOURS, callCost } from "../data/showrooms";
import { useFavorites } from "../FavoritesContext";
import { useSelectionDraft } from "../utils/selectionDraft";
import { enquiryMailto, enquiryWhatsapp, pasteNotice } from "../utils/enquiryLink";
import { askedPage, askedProduct, openingLine, visitLine } from "../utils/enquiryPath";
import { enquiryText, INTERESTS, isEmail, VISITORS } from "../utils/enquiryText";
import { sendEnquiry } from "../utils/sendEnquiry";
import { forgetTyped, keepTyped, typedFields, typedProposal, withProposal } from "../utils/typedEnquiry";
import { getLangFromPath } from "../utils/language";
import { siteAddress } from "../utils/siteAddress";
import "../styles/contact.css";
import { confirmedLines, SHOWROOM_FACTS } from "../data/showroomFacts";
import { quintaFromAbove, showroomPhotos } from "../data/showroomPhotos";

const checksRobots = SITE_FEATURES.enquiryEmail && Boolean(ROBOT_CHECK_KEY);

const FieldError = ({ field, text }) => text
  ? <p id={`enquiry-${field}-error`} className="rd-field-error fs" data-no-translate>{text}</p> : null;

const EMPTY = { name: "", email: "", phone: "", interest: "", visitor: "", showroom: "", day: "", place: "", message: "" };

// Today where the visitor is, as the calendar of the browser writes it.
const today = () => new Date().toLocaleDateString("sv-SE");

const telHref = (n) => "tel:" + n.replace(/[^\d+]/g, "");

const CONTACT_PAGE = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const pt = getLangFromPath(location.pathname) === "pt";
  const { favorites } = useFavorites();
  const [formData, setFormData] = useState(() => ({ ...EMPTY, ...typedFields() }));
  const proposed = useRef(typedProposal());
  const showroomKey = SHOWROOMS.find(({ key }) => key === searchParams.get("showroom"))?.key || "";
  const visit = searchParams.get("visit") === "1";
  const chosenShowroom = visit && SHOWROOMS.find(({ key }) => key === formData.showroom);
  const selection = useSelectionDraft(searchParams, favorites, pt, visit ? visitLine({ showroom: chosenShowroom, list: true }, pt) : undefined);
  const address = useRef(location.pathname);
  useEffect(() => {
    // The other language keeps the place the visitor is at.
    const sameLanguage = address.current === location.pathname;
    address.current = location.pathname;
    if (sameLanguage && showroomKey && !visit) document.getElementById("visit-heading")?.scrollIntoView?.({ block: "start" });
  }, [showroomKey, visit, location.pathname, location.key]); // the same link again as well
  const directEnquiry = visit || searchParams.get("enquiry") === "1";
  // A product enquiry can arrive via ?product= or router state (from a product page).
  const enquiryProduct = askedProduct(searchParams, pt) || location.state?.product || "";
  const productPage = askedPage(searchParams);
  // The same in both languages: the name of the piece as it is shown changes with the language.
  const request = (location.state?.product || '') + '?' + searchParams;
  const dimensions = searchParams.has('dimensions');
  const enquiryInterest = searchParams.get("interest") || location.state?.interest || "";
  // From the latest values: typing at once must not undo what the page has just filled in.
  const change = ({ target: { name, value } }) => {
    if (name === "message") proposed.current = { request, draft };
    keepTyped(name, value, { request, draft });
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error | prepared
  const [robotAnswer, setRobotAnswer] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [problem, setProblem] = useState("failed");
  const sentTitle = useRef(null);
  // The form is gone by then: without this the focus falls back to the top of the page.
  useEffect(() => { if (status === "sent") sentTitle.current?.focus(); }, [status]);
  const [copyStatus, setCopyStatus] = useState("");
  const [activeShowroom, setActiveShowroom] = useState(() => searchParams.get("showroom") === "almancil" ? 1 : 0);

  const page = productPage && '\n' + siteAddress(productPage, pt);
  const draft = selection || (visit ? visitLine({ showroom: chosenShowroom, name: enquiryProduct }, pt) + page : enquiryProduct ? (
    dimensions
      ? (pt ? 'Gostaria de saber as medidas de: ' : 'Please send me the dimensions of: ') + enquiryProduct + '.'
      : (pt ? 'Gostaria de pedir uma proposta para: ' : "I'd like a proposal for: ") + enquiryProduct + '.'
  ) + page : openingLine(searchParams, pt));
  useEffect(() => {
    const previous = proposed.current;
    if (draft) proposed.current = { request, draft };
    setFormData(prev => ({
      ...prev, interest: prev.interest || enquiryInterest,
      message: withProposal(prev.message, previous, { request, draft }),
    }));
  }, [draft, request, enquiryInterest]);
  const visitorKind = Object.hasOwn(VISITORS, searchParams.get("visitor") || "") ? searchParams.get("visitor") : "";
  useEffect(() => setFormData(prev => ({
    ...prev, visitor: visitorKind || prev.visitor, showroom: visit ? showroomKey || prev.showroom : "", day: visit ? prev.day : "",
  })), [visit, showroomKey, visitorKind]);

  const shownShowroom = (visit && formData.showroom) || searchParams.get("showroom");
  useEffect(() => setActiveShowroom(shownShowroom === "almancil" ? 1 : 0), [shownShowroom, searchParams]);
  // Everything about a showroom comes from showrooms.js. Only the photograph is chosen here.
  const photos = { "quinta-do-lago": quintaFromAbove, almancil: showroomPhotos.almancil };
  const showrooms = SHOWROOMS.map(showroom => ({ ...showroom, photo: photos[showroom.key] }));

  const active = showrooms[activeShowroom];
  const errors = {
    name: !formData.name.trim() && (pt ? "Escreva o seu nome." : "Please enter your name."),
    email: !formData.email.trim() ? (pt ? "Escreva o seu email para podermos responder." : "Please enter your email so we can reply.")
      : !isEmail(formData.email.trim()) && (pt ? "Verifique o email. Exemplo: nome@exemplo.pt" : "Please check the email address. Example: name@example.com"),
    message: !formData.message.trim() && (pt ? "Diga-nos em poucas palavras o que procura." : "Please tell us in a few words what you are looking for."),
  };
  const [checked, setChecked] = useState(false);
  const shownErrors = checked ? errors : {};
  const errorProps = (field) => ({
    "aria-invalid": shownErrors[field] ? true : undefined,
    "aria-describedby": [shownErrors[field] && `enquiry-${field}-error`, field === "message" && "enquiry-message-note"].filter(Boolean).join(" ") || undefined,
  });

  const optional = pt ? "(opcional)" : "(optional)";
  const replies = confirmedLines(SHOWROOM_FACTS.reply, pt);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;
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
    const enquiry = { ...formData, product: enquiryProduct, lang: pt ? "pt" : "en", leave_empty: event.currentTarget.elements.leave_empty.value,
      ...(checksRobots && { robot_check: robotAnswer }) };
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
  const { subject: enquirySubject, body: enquiryBody } = enquiryText({ ...formData, product: enquiryProduct }, pt);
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
              <p className="call-cost" data-no-translate>{callCost(CONTACT.phone, pt)}</p>
              <a href={CONTACT.emailHref}><span>Email us</span><span data-no-translate>{CONTACT.email}</span></a>
              <a {...whatsappProps(formData.message || (pt ? "Olá STATVS, gostaria de ajuda com o meu espaço exterior." : "Hello STATVS, I'd like help with my outdoor space."))}><span>WhatsApp</span><span>Send a message <NewTab /></span></a>
              {copyStatus && status !== "prepared" && <p data-no-translate>{copyStatus}</p>}
            </div>
            <img className="contact-terrace" {...showroomPhotos["quinta-do-lago"]} sizes="40vw" alt="" loading="lazy" />
          </div>}
        <div className="contact-form-panel">
          {enquiryProduct && <p className="contact-form-context fs" data-no-translate title={enquiryProduct}>{enquiryProduct}</p>}
          {directEnquiry ? <h1 id="enquiry-heading" className="ff">{visit ? (pt ? "Visitar um showroom" : "Visit a showroom") : pt ? "Pedir proposta" : "Request a proposal"}</h1> : <h2 id="enquiry-heading" className="ff">Tell us what you need</h2>}

          {visit && <p className="fs contact-addresses" data-no-translate><a className="contact-text-link" href="#visit-heading">{pt ? "Moradas e horários" : "Locations and hours"}</a></p>}
          <p className="sr-only" aria-live="polite" data-no-translate>{[status === "prepared" && (pt ? "O pedido está pronto. Veja os passos por baixo do formulário." : "Your enquiry is ready. See the steps below the form."), copyStatus].filter(Boolean).join(" ")}</p>
          {status === "sent" ? (
            <div style={{ padding: "32px 0" }}>
              <h2 ref={sentTitle} tabIndex={-1} className="ff" style={{ fontSize: 26, fontWeight: 400, lineHeight: 1.25, marginBottom: 12, outline: "none" }}>Thank you. Your enquiry has been sent.</h2>
              <p className="fs rd-lede" style={{ marginBottom: 24 }}>The showroom team will be in touch. For anything urgent, call <a href={CONTACT.phoneHref} data-no-translate style={{ color: "var(--accent)", whiteSpace: "nowrap" }}>{CONTACT.phone}</a> or message us on <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" data-no-translate style={{ color: "var(--accent)" }}>WhatsApp <NewTab /></a>.</p>
              {replies.length > 0 && <p className="fs rd-lede" style={{ marginBottom: 24 }} data-no-translate>{replies.join(" ")}</p>}
              <button type="button" className="cb cd" style={{ alignSelf: "start" }} onClick={() => setStatus("idle")}>Send another enquiry</button>
            </div>
          ) : (
            <form className="rd-floating-grid" onSubmit={handleSubmit} noValidate>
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
              <div className="rd-field">
                <label htmlFor="enquiry-message">Message</label>
                <textarea id="enquiry-message" name="message" rows={selection && searchParams.has('terrace') ? Math.min(favorites.length * 3 + 3, 14) : 5} maxLength={20000} value={formData.message} onChange={change} required {...errorProps("message")} />
                <FieldError field="message" text={shownErrors.message} />
                <p id="enquiry-message-note" className="field-note fs" data-no-translate>{pt
                  ? "Uma fotografia ou um esboço com medidas ajuda. " + (SITE_FEATURES.enquiryEmail ? "Pode enviá-los por WhatsApp." : "Pode juntá-los no WhatsApp ou no email que se abre.")
                  : "A photograph or a sketch with measurements helps. " + (SITE_FEATURES.enquiryEmail ? "You can send them on WhatsApp." : "You can add them in WhatsApp or in the email that opens.")}</p>
              </div>
              {/* Only programs that fill in every field reach this one. */}
              <div className="contact-trap" aria-hidden="true"><input name="leave_empty" tabIndex={-1} autoComplete="off" /></div>
              {checksRobots && <RobotCheck key={attempt} onAnswer={setRobotAnswer} pt={pt} />}
              <button type="submit" className="cb cg" style={{ alignSelf: "start", opacity: status === "sending" ? 0.6 : 1 }} disabled={status === "sending"}>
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
                {" "}<LocalizedLink to="/privacy" style={{ color: "inherit", textDecoration: "underline" }}>Privacy policy</LocalizedLink>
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
        {(visit || !directEnquiry) && (
        <section className="contact-visit" aria-labelledby="visit-heading">
          <div>
            <h2 id="visit-heading" className="ff">Our showrooms</h2>
            <div className="contact-location-picker" role="group" aria-label={pt ? "Escolha um showroom" : "Choose a showroom"}>
              {showrooms.map((showroom, index) => (
                <button key={showroom.name} type="button" aria-pressed={activeShowroom === index} aria-controls="contact-location" onClick={() => setActiveShowroom(index)}>{showroom.name}</button>
              ))}
            </div>
            <div id="contact-location" className="contact-location" aria-live="polite" aria-atomic="true">
              <h3 className="ff">{active.name}</h3>
              <address className="fs" data-no-translate><StreetAddress>{active.address}</StreetAddress></address>
              <a className="contact-text-link fs" href={active.maps} target="_blank" rel="noopener noreferrer">Get directions <NewTab /></a>
              <a className="contact-location-phone fs" href={telHref(active.phone)} data-no-translate>{active.phone}</a>
            </div>
            <dl className="contact-hours fs" data-no-translate>{HOURS.map(({ days, hours }) => <div key={days[0]}><dt>{days[pt ? 1 : 0]}</dt><dd>{hours[pt ? 1 : 0]}</dd></div>)}</dl>
          </div>
          <figure className={`contact-visit-photo${activeShowroom === 1 ? " contact-visit-photo--almancil" : ""}`}>
            <img {...active.photo} sizes="(max-width: 760px) calc(100vw - 40px), 70vw" alt="" loading="lazy" width="1440" height={activeShowroom === 1 ? "481" : "808"} />
            <figcaption className="fs"><span>{active.name}</span>{activeShowroom === 1 && <span>AI-retouched photograph</span>}</figcaption>
          </figure>
        </section>

        )}
      </main>
    </Layout>
  );
};

export default CONTACT_PAGE;
