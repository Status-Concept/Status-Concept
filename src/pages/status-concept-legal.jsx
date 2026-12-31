// TODO: legal review — copy pending counsel sign-off. Company facts live in src/data/company.js.
// Authored bilingually in-component (keyed off the URL lang) because long-form
// legal prose does not fit the exact-string TranslationLayer dictionary.
// The part about accounts appears with the `accounts` switch (src/config/sitePhase.js). Before turning it on,
// confirm in it the country where the database is kept.
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import LocalizedLink from "../components/LocalizedLink";
import { SITE_FEATURES } from "../config/sitePhase";
import NewTab from "../components/NewTab";
import StreetAddress from "../components/StreetAddress";
import { COMPANY } from "../data/company";
import { CONTACT, SHOWROOMS } from "../data/showrooms";
import { getLangFromPath } from "../utils/language";

const mail = <a href={CONTACT.emailHref}>{CONTACT.email}</a>;
const cnpd = <a href="https://www.cnpd.pt/cidadaos/participacoes/" target="_blank" rel="noopener noreferrer">www.cnpd.pt <NewTab /></a>;
const arbitration = <a href="https://www.consumoalgarve.pt" target="_blank" rel="noopener noreferrer">www.consumoalgarve.pt <NewTab showArrow={false} /></a>;
const showroomAddresses = <StreetAddress>{SHOWROOMS.map(({ address }) => address).join("; ")}</StreetAddress>;

// Only confirmed details are shown, so nothing is made up while one is missing.
const companyDetails = (company, labels) => [
  company.legalName,
  company.taxNumber && `${labels.taxNumber}: ${company.taxNumber}`,
  company.registeredAddress && `${labels.registeredAddress}: ${company.registeredAddress}`,
  company.register && `${labels.register}: ${company.register}`,
  company.shareCapital && `${labels.shareCapital}: ${company.shareCapital}`,
].filter(Boolean).join(" · ");
const companyLabels = {
  en: { heading: "Company details", taxNumber: "Tax number (NIF)", registeredAddress: "Registered office", register: "Commercial register", shareCapital: "Share capital" },
  pt: { heading: "Dados da empresa", taxNumber: "NIF", registeredAddress: "Sede", register: "Registo comercial", shareCapital: "Capital social" },
};

// The policy says what the contact form really does, so it changes with the form.
const byEmail = SITE_FEATURES.enquiryEmail;
// What keeps a visitor signed in, under the name the account library gives it.
const SESSION = SITE_FEATURES.accounts
  ? ["; sb-…-auth-token (keeps you signed in, until you sign out)", "; sb-…-auth-token (mantém a sua sessão iniciada, até sair da conta)"]
  : ["", ""];
// The screen in front of the site while it is being made. It leaves this page when the site opens.
const GATE = SITE_FEATURES.developmentGate
  ? ["statvs-development-access (the temporary access screen) and ", "statvs-development-access (o ecrã de acesso temporário) e "]
  : ["", ""];
const form = {
  en: byEmail
    ? "The contact form sends them to our email inbox when you press “Send enquiry”. The WhatsApp link hands the text you wrote, with your contact details, to WhatsApp as soon as you open it. We receive it only if you send it."
    : "The contact form does not send anything by itself. It opens your own email program with the text ready, and we receive it only if you send that email. The WhatsApp link hands the text you wrote, with your contact details, to WhatsApp as soon as you open it. We receive it only if you send it.",
  pt: byEmail
    ? "O formulário de contacto envia-os para a nossa caixa de email quando carrega em “Enviar pedido”. A ligação do WhatsApp entrega ao WhatsApp, assim que a abre, o texto que escreveu com os seus contactos. Só o recebemos se o enviar."
    : "O formulário de contacto não envia nada sozinho. Abre o seu próprio programa de email com o texto pronto, e só o recebemos se enviar esse email. A ligação do WhatsApp entrega ao WhatsApp, assim que a abre, o texto que escreveu com os seus contactos. Só o recebemos se o enviar.",
};
// The form needs Cloudflare in front of the site (workers/enquiry/README.md). Without it, Cloudflare only keeps the address.
const cloudflare = {
  en: byEmail
    ? "and Cloudflare, which delivers and protects it. Cloudflare also passes the enquiries sent with the form to our inbox. In case one does not arrive, it keeps a copy for about a week and the subject line, with your name, for about a month. When you open the form, its Turnstile check looks at technical details of your browser and connection to tell people from robots."
    : "and Cloudflare, which keeps its address on the internet. Your visits do not pass through it.",
  pt: byEmail
    ? "e a Cloudflare, que o distribui e protege. A Cloudflare também entrega na nossa caixa de email os pedidos enviados pelo formulário. Para o caso de algum não chegar, guarda uma cópia durante cerca de uma semana e a linha de assunto, com o seu nome, durante cerca de um mês. Quando abre o formulário, a verificação Turnstile lê dados técnicos do seu navegador e da sua ligação para distinguir pessoas de robôs."
    : "e a Cloudflare, que trata do endereço do site na internet. As suas visitas não passam por ela.",
};

const visitDetails = {
  en: byEmail
    ? "GitHub and Cloudflare keep the technical details of each visit for the periods in their own policies. We do not keep a copy."
    : "GitHub keeps the technical details of each visit for the period in its own policy. We do not keep a copy.",
  pt: byEmail
    ? "A GitHub e a Cloudflare guardam os dados técnicos de cada visita durante os prazos das suas próprias políticas. Nós não guardamos uma cópia."
    : "A GitHub guarda os dados técnicos de cada visita durante o prazo da sua própria política. Nós não guardamos uma cópia.",
};

const CONTENT = {
  privacy: {
    en: {
      kicker: "Legal",
      title: "Privacy policy",
      updated: "Last updated: 28 December 2026",
      intro: "This policy explains what personal data we receive when you use this website or contact us, why we use it and what you can ask us to do with it.",
      sections: [
        ["Who we are", [
          <>Status Concept (STATVS) sells outdoor furniture and has two showrooms in the Algarve, Portugal: {showroomAddresses}. We are the controller of the personal data described here.</>,
          <>For any question about your data, email {mail} or call <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.</>,
        ]],
        ["What we receive", [
          `When you contact us: your name, email, phone number if you give it, what you are interested in and your message. If you fill them in, also whether you are a homeowner, a designer or a business, the showroom and the day you prefer, and where your terrace is. ${form.en}`,
          "You choose what to tell us. We need your name and a way to reply; without them we cannot answer your request.",
          "When you open a page: the companies that deliver this website receive the technical data of each visit, such as your IP address and browser.",
          <>The products you save, the notes you write on them and your material choices stay in your own browser. They reach us only if you include them in an enquiry. See the <LocalizedLink to="/cookies">Cookie policy</LocalizedLink>.</>,
          "We do not take payments or collect payment details on this website.",
        ]],
        ...(SITE_FEATURES.accounts ? [["If you create an account", [
          "Your account holds your name, email, phone number if you give it, and the products you save. We use them only to give you the account you asked for (GDPR, article 6(1)(b)).",
          "Supabase keeps the accounts for us. Your password is stored in a form that nobody can read, not even us.",
          "While you are signed in, your browser keeps a session key. Signing out deletes it.",
          <>We keep the account until you ask us to delete it: email {mail} from the address of the account.</>,
        ]]] : []),
        ["Why we use it", [
          "To answer your enquiry and prepare a proposal: these are steps you ask us to take before a possible contract (GDPR, article 6(1)(b)).",
          "To answer other questions and messages: our legitimate interest in replying to people who contact us (article 6(1)(f)).",
          "To deliver the website and keep it secure: our legitimate interest in a site that works and is protected (article 6(1)(f)).",
          "To keep invoices and accounts if you buy from us: our legal obligation (article 6(1)(c)).",
          "We do not sell your data or use it for advertising, and we make no automated decisions about you.",
        ]],
        ["Who else receives it", [
          "The company that provides our email service, which stores the messages we exchange with you.",
          "WhatsApp, if you write to us through it. In Europe the service is provided by WhatsApp Ireland Limited, which belongs to the Meta group and may transfer data outside the European Union, with the safeguards described in its own privacy policy.",
          `GitHub, which hosts this website, ${cloudflare.en} Both companies are based in the United States and state that they are certified under the EU-US Data Privacy Framework, which the European Commission accepts as adequate protection. Contact us if you want to know more about these safeguards.`,
          "Public authorities, when the law requires it.",
          "Our links to maps and social networks open other companies' websites, which have their own policies.",
        ]],
        ["How long we keep it", [
          `We keep enquiries that do not lead to an order ${COMPANY.enquiryRetention.en}, and then delete them.`,
          "The same applies to other messages, including WhatsApp conversations.",
          "If you buy from us, we keep invoices and their supporting documents for the 10 years required by Portuguese tax law. We keep the messages about your order for as long as we need them for delivery, guarantees and our legal obligations.",
          visitDetails.en,
          "Saved products, your notes and material choices stay in your browser until you delete them.",
        ]],
        ["Your rights", [
          "You can ask us for access to your data, a copy of it, its correction or its erasure. You can also ask us to restrict its use, to pass it to another company where the law provides for it, or object to our using it on the basis of legitimate interest.",
          <>Email {mail}. It is free, and we reply within one month. The law allows two more months for complex requests, in which case we tell you.</>,
          <>If you think we have not handled your data properly, you can complain to the Portuguese data protection authority, Comissão Nacional de Proteção de Dados (CNPD), at {cnpd}, or to the authority of the EU country where you live.</>,
        ]],
        ["Changes to this policy", ["If the way we use your data changes, we update this page and its date."]],
      ],
    },
    pt: {
      kicker: "Legal",
      title: "Política de privacidade",
      updated: "Última atualização: 28 de dezembro de 2026",
      intro: "Esta política explica que dados pessoais recebemos quando usa este site ou nos contacta, porque os usamos e o que nos pode pedir em relação a eles.",
      sections: [
        ["Quem somos", [
          <>A Status Concept (STATVS) vende mobiliário de exterior e tem dois showrooms no Algarve, Portugal: {showroomAddresses}. Somos responsáveis pelo tratamento dos dados pessoais aqui descritos.</>,
          <>Para qualquer questão sobre os seus dados, escreva para {mail} ou ligue para <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.</>,
        ]],
        ["O que recebemos", [
          `Quando nos contacta: o seu nome, o email, o telefone se o indicar, a área de interesse e a mensagem. Se os preencher, também se é particular, arquiteto, decorador ou empresa, o showroom e o dia que prefere, e o local do terraço. ${form.pt}`,
          "É livre de escolher o que nos diz. Precisamos do seu nome e de uma forma de responder; sem eles não conseguimos dar resposta ao seu pedido.",
          "Quando abre uma página: as empresas que disponibilizam este site recebem os dados técnicos de cada visita, como o endereço IP e o navegador.",
          <>Os produtos que guarda, as notas que lhes junta e as suas escolhas de materiais ficam no seu navegador. Só nos chegam se os incluir num pedido. Consulte a <LocalizedLink to="/cookies">Política de cookies</LocalizedLink>.</>,
          "Não recebemos pagamentos nem recolhemos dados de pagamento neste site.",
        ]],
        ...(SITE_FEATURES.accounts ? [["Se criar uma conta", [
          "A conta guarda o seu nome, o email, o telefone se o indicar, e os produtos que escolher. Usamo-los apenas para lhe dar a conta que pediu (RGPD, artigo 6.º, n.º 1, alínea b)).",
          "A Supabase guarda as contas por nós. A sua palavra-passe fica guardada de uma forma que ninguém consegue ler, nem nós.",
          "Enquanto tem a sessão iniciada, o seu navegador guarda uma chave de sessão. Ao terminar a sessão, a chave é apagada.",
          <>Guardamos a conta até nos pedir para a apagar: escreva para {mail} a partir do email da conta.</>,
        ]]] : []),
        ["Porque os usamos", [
          "Para responder ao seu pedido e preparar uma proposta: são diligências que nos pede antes de um eventual contrato (RGPD, artigo 6.º, n.º 1, alínea b)).",
          "Para responder a outras perguntas e mensagens: o nosso interesse legítimo em responder a quem nos contacta (artigo 6.º, n.º 1, alínea f)).",
          "Para disponibilizar o site e o manter seguro: o nosso interesse legítimo num site que funcione e esteja protegido (artigo 6.º, n.º 1, alínea f)).",
          "Para guardar faturas e contabilidade se nos comprar algo: a nossa obrigação legal (artigo 6.º, n.º 1, alínea c)).",
          "Não vendemos os seus dados, não os usamos para publicidade e não tomamos decisões automatizadas sobre si.",
        ]],
        ["Quem mais os recebe", [
          "A empresa que presta o nosso serviço de email, que guarda as mensagens que trocamos consigo.",
          "O WhatsApp, se nos escrever por aí. Na Europa, o serviço é prestado pela WhatsApp Ireland Limited, que pertence ao grupo Meta e pode transferir dados para fora da União Europeia, com as garantias descritas na sua própria política de privacidade.",
          `A GitHub, que aloja este site, ${cloudflare.pt} Ambas as empresas têm sede nos Estados Unidos e declaram estar certificadas ao abrigo do Quadro de Privacidade de Dados UE-EUA, que a Comissão Europeia aceita como proteção adequada. Contacte-nos se quiser saber mais sobre estas garantias.`,
          "As autoridades públicas, quando a lei o exige.",
          "As nossas ligações para mapas e redes sociais abrem sites de outras empresas, que têm as suas próprias políticas.",
        ]],
        ["Durante quanto tempo os guardamos", [
          `Guardamos os pedidos que não dão origem a uma encomenda ${COMPANY.enquiryRetention.pt} e depois apagamo-los.`,
          "O mesmo se aplica às outras mensagens, incluindo as conversas por WhatsApp.",
          "Se nos comprar algo, guardamos as faturas e os documentos de suporte durante os 10 anos exigidos pela lei fiscal portuguesa. Guardamos as mensagens sobre a sua encomenda durante o tempo necessário para a entrega, as garantias e as nossas obrigações legais.",
          visitDetails.pt,
          "Os produtos guardados, as suas notas e as escolhas de materiais ficam no seu navegador até os apagar.",
        ]],
        ["Os seus direitos", [
          "Pode pedir-nos o acesso aos seus dados, uma cópia, a retificação ou o apagamento. Pode também pedir a limitação do seu uso, a transmissão a outra empresa nos casos previstos na lei, ou opor-se a que os usemos com base no interesse legítimo.",
          <>Escreva para {mail}. É gratuito e respondemos no prazo de um mês. A lei permite mais dois meses para pedidos complexos, e nesse caso avisamos.</>,
          <>Se considerar que não tratámos bem os seus dados, pode apresentar queixa à Comissão Nacional de Proteção de Dados (CNPD), em {cnpd}, ou à autoridade do país da UE onde vive.</>,
        ]],
        ["Alterações a esta política", ["Se mudar a forma como usamos os seus dados, atualizamos esta página e a respetiva data."]],
      ],
    },
  },
  cookies: {
    en: {
      kicker: "Legal",
      title: "Cookie policy",
      updated: "Last updated: 28 December 2026",
      intro: "This site keeps in your browser only what it needs to work, described below.",
      sections: [
        ["Essential storage", "cookie_consent (remembers that you read the notice); status_concept_favorites and status_concept_favorite_details (the products you saved and their details); statvs-material-plan-v1 (your choices on the Materials page); statvs-language (the language you chose in the menu)" + SESSION[0] + ". Only while the tab is open: " + GATE[0] + "statvs-chunk-reload (the time of the last automatic reload after an update of the site)."],
        ["No advertising or analytics cookies", "We do not use advertising or analytics cookies, nor tracking across sites."],
        ["Deleting this data", "You can delete everything at any time by clearing this site's data in your browser settings. Your saved products, your choices on the Materials page and your language are then lost, and the notice appears again."],
      ],
    },
    pt: {
      kicker: "Legal",
      title: "Política de cookies",
      updated: "Última atualização: 28 de dezembro de 2026",
      intro: "Este site guarda no seu navegador apenas o necessário para funcionar, descrito abaixo.",
      sections: [
        ["Armazenamento essencial", "cookie_consent (memoriza que leu o aviso); status_concept_favorites e status_concept_favorite_details (os produtos que guardou e os seus detalhes); statvs-material-plan-v1 (as suas escolhas na página Materiais); statvs-language (a língua que escolheu no menu)" + SESSION[1] + ". Só enquanto o separador está aberto: " + GATE[1] + "statvs-chunk-reload (a hora do último recarregamento automático depois de uma atualização do site)."],
        ["Sem cookies de publicidade nem de análise", "Não usamos cookies de publicidade nem de análise, nem rastreamento entre sites."],
        ["Apagar estes dados", "Pode apagar tudo em qualquer altura, limpando os dados deste site nas definições do navegador. Perde os produtos guardados, as escolhas na página Materiais e a língua escolhida, e o aviso volta a aparecer."],
      ],
    },
  },
  terms: {
    en: {
      kicker: "Legal",
      title: "Terms",
      updated: "Last updated: 31 December 2026",
      intro: "These terms govern the use of this informational website.",
      sections: [
        ["Informational catalogue", "This site presents our product range for reference. Product information, availability and specifications are indicative and non-contractual."],
        ["Enquiries are not orders", "Submitting an enquiry or requesting a proposal does not create a purchase contract. Orders are agreed directly with our team."],
        ["Complaints", <>You can use the official online <a href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener noreferrer">Complaints book <NewTab showArrow={false} /></a> (Livro de Reclamações). You can also write to us at {mail}. If we cannot settle a consumer dispute, you can take it to the Algarve consumer arbitration centre, Centro de Arbitragem de Conflitos de Consumo do Algarve (CIMAAL), in Faro: {arbitration}.</>],
        ["Governing law", "These terms are governed by Portuguese law."],
      ],
    },
    pt: {
      kicker: "Legal",
      title: "Termos",
      updated: "Última atualização: 31 de dezembro de 2026",
      intro: "Estes termos regem a utilização deste site informativo.",
      sections: [
        ["Catálogo informativo", "Este site apresenta a nossa gama de produtos para referência. As informações, disponibilidade e especificações dos produtos são indicativas e não contratuais."],
        ["Pedidos não são encomendas", "Submeter um pedido ou solicitar uma proposta não cria um contrato de compra. As encomendas são acordadas diretamente com a nossa equipa."],
        ["Reclamações", <>Pode usar o <a href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener noreferrer">Livro de Reclamações <NewTab showArrow={false} /></a> eletrónico. Pode também escrever-nos para {mail}. Em caso de litígio de consumo que não consigamos resolver, pode recorrer ao Centro de Arbitragem de Conflitos de Consumo do Algarve (CIMAAL), em Faro: {arbitration}.</>],
        ["Lei aplicável", "Estes termos são regidos pela lei portuguesa."],
      ],
    },
  },
};

export default function Legal({ doc }) {
  const location = useLocation();
  const lang = getLangFromPath(location.pathname);
  const data = (CONTENT[doc] || CONTENT.privacy)[lang] || CONTENT[doc].en;
  const labels = companyLabels[lang] || companyLabels.en;
  const details = doc === "cookies" ? "" : companyDetails(COMPANY, labels);
  const [first, ...rest] = data.sections;
  const sections = details ? [first, [labels.heading, details], ...rest] : data.sections;

  return (
    <Layout>
      <main className="rd-section legal-reading" data-no-translate>
        <div className="rd-page-head" style={{ maxWidth: 760 }}>
          <span className="rd-kicker fs">{data.kicker}</span>
          <h1 className="rd-title ff">{data.title}</h1>
          <p className="rd-lede fs">{data.intro}</p>
          {data.updated && <p className="fs" style={{ marginTop: 12, fontSize: 14, color: "var(--text-body)" }}>{data.updated}</p>}
        </div>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", gap: 28 }}>
          {sections.map(([heading, body]) => (
            <div key={heading}>
              <h2 className="ff" style={{ fontSize: 20, fontWeight: 400, marginBottom: 8, color: "var(--text-dark)" }}>{heading}</h2>
              {[body].flat().map((paragraph, index) => (
                <p key={index} className="fs" style={{ fontSize: 16, lineHeight: 1.7, marginTop: index ? 10 : 0, color: "var(--text-body)" }}>{paragraph}</p>
              ))}
            </div>
          ))}
        </div>
      </main>
    </Layout>
  );
}
