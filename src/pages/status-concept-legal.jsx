// TODO: legal review — placeholder copy pending counsel sign-off.
// Authored bilingually in-component (keyed off the URL lang) because long-form
// legal prose does not fit the exact-string TranslationLayer dictionary.
// Add accounts and Supabase again before enabling them (src/config/sitePhase.js).
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import { getLangFromPath } from "../utils/language";

const CONTENT = {
  privacy: {
    en: {
      kicker: "Legal",
      title: "Privacy Policy",
      intro:
        "This policy explains what information Status Concept (STATVS) collects through this website and how it is used. For any question, contact us at info@statusconcept.com.",
      sections: [
        ["Who we are", "Status Concept (STATVS) is an outdoor-furniture retailer with showrooms in Almancil, Algarve, Portugal. We are the data controller for information submitted through this site."],
        ["What we collect", "The contact form does not send anything by itself: it opens your own email program with your name, email, phone, area of interest and message, and we only receive them if you send that email. The same happens with WhatsApp. The products you save and your bespoke choices stay in your browser and only reach us if you include them in an enquiry. We do not collect payment details on this site."],
        ["Why we use it", "To respond to your enquiries and to contact you about your request. We do not sell your data or share it for advertising."],
        ["Where it is stored", "The enquiries you send reach us by email or WhatsApp, through the service you use to send them. Saved products and bespoke choices stay in your browser until you delete them. This site is published on GitHub Pages, a service of GitHub, which receives the technical data of each request, such as your IP address. Contact us to know how long we keep your enquiries."],
        ["Your rights", "Under the GDPR you may request access to, correction of, or erasure of your personal data. Exercise these rights by emailing info@statusconcept.com."],
      ],
    },
    pt: {
      kicker: "Legal",
      title: "Política de Privacidade",
      intro:
        "Esta política explica que informação a Status Concept (STATVS) recolhe através deste site e como é utilizada. Para qualquer questão, contacte-nos em info@statusconcept.com.",
      sections: [
        ["Quem somos", "A Status Concept (STATVS) é uma retalhista de mobiliário de exterior com showrooms em Almancil, Algarve, Portugal. Somos o responsável pelo tratamento dos dados submetidos através deste site."],
        ["O que recolhemos", "O formulário de contacto não envia nada sozinho: abre o seu próprio programa de email com o nome, o email, o telefone, a área de interesse e a mensagem, e só os recebemos se enviar esse email. O mesmo acontece com o WhatsApp. Os produtos que guarda e as escolhas por medida ficam no seu navegador e só nos chegam se os incluir num pedido. Não recolhemos dados de pagamento neste site."],
        ["Porque os usamos", "Para responder aos seus pedidos e contactá-lo acerca do seu pedido. Não vendemos os seus dados nem os partilhamos para publicidade."],
        ["Onde são guardados", "Os pedidos que envia chegam-nos por email ou WhatsApp, através do serviço que usa para os enviar. Os produtos guardados e as escolhas por medida ficam no seu navegador até os apagar. Este site está publicado no GitHub Pages, um serviço da GitHub, que recebe os dados técnicos de cada pedido de página, como o seu endereço IP. Contacte-nos para saber durante quanto tempo guardamos os seus pedidos."],
        ["Os seus direitos", "Ao abrigo do RGPD pode solicitar o acesso, a retificação ou o apagamento dos seus dados pessoais. Exerça estes direitos por email para info@statusconcept.com."],
      ],
    },
  },
  cookies: {
    en: {
      kicker: "Legal",
      title: "Cookie Policy",
      intro: "This site keeps in your browser only what it needs to work, described below.",
      sections: [
        ["Essential storage", "cookie_consent (remembers that you read the notice); status_concept_favorites and status_concept_favorite_details (the products you saved and their details); statvs-material-plan-v1 (your choices on the bespoke page). Only while the tab is open: statvs-development-access (the temporary access screen) and statvs-chunk-reload (the time of the last automatic reload after an update of the site)."],
        ["No advertising or analytics cookies", "We do not use advertising or analytics cookies, nor tracking across sites."],
        ["Deleting this data", "You can delete everything at any time by clearing this site's data in your browser settings. Your saved products and bespoke choices are then lost, and the notice appears again."],
      ],
    },
    pt: {
      kicker: "Legal",
      title: "Política de Cookies",
      intro: "Este site guarda no seu navegador apenas o necessário para funcionar, descrito abaixo.",
      sections: [
        ["Armazenamento essencial", "cookie_consent (memoriza que leu o aviso); status_concept_favorites e status_concept_favorite_details (os produtos que guardou e os seus detalhes); statvs-material-plan-v1 (as suas escolhas na página por medida). Só enquanto o separador está aberto: statvs-development-access (o ecrã de acesso temporário) e statvs-chunk-reload (a hora do último recarregamento automático depois de uma atualização do site)."],
        ["Sem cookies de publicidade nem de análise", "Não usamos cookies de publicidade nem de análise, nem rastreamento entre sites."],
        ["Apagar estes dados", "Pode apagar tudo em qualquer altura, limpando os dados deste site nas definições do navegador. Perde os produtos guardados e as escolhas por medida, e o aviso volta a aparecer."],
      ],
    },
  },
  terms: {
    en: {
      kicker: "Legal",
      title: "Terms",
      intro: "These terms govern the use of this informational website.",
      sections: [
        ["Informational catalogue", "This site presents our product range for reference. Product information, availability and specifications are indicative and non-contractual."],
        ["Enquiries are not orders", "Submitting an enquiry or requesting a proposal does not create a purchase contract. Orders are agreed directly with our team."],
        ["Governing law", "These terms are governed by Portuguese law."],
      ],
    },
    pt: {
      kicker: "Legal",
      title: "Termos",
      intro: "Estes termos regem a utilização deste site informativo.",
      sections: [
        ["Catálogo informativo", "Este site apresenta a nossa gama de produtos para referência. As informações, disponibilidade e especificações dos produtos são indicativas e não contratuais."],
        ["Pedidos não são encomendas", "Submeter um pedido ou solicitar uma proposta não cria um contrato de compra. As encomendas são acordadas diretamente com a nossa equipa."],
        ["Lei aplicável", "Estes termos são regidos pela lei portuguesa."],
      ],
    },
  },
};

export default function Legal({ doc }) {
  const location = useLocation();
  const lang = getLangFromPath(location.pathname);
  const data = (CONTENT[doc] || CONTENT.privacy)[lang] || CONTENT[doc].en;

  return (
    <Layout>
      <main className="rd-section legal-reading" data-no-translate>
        <div className="rd-page-head" style={{ maxWidth: 760 }}>
          <span className="rd-kicker fs">{data.kicker}</span>
          <h1 className="rd-title ff">{data.title}</h1>
          <p className="rd-lede fs">{data.intro}</p>
        </div>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", gap: 28 }}>
          {data.sections.map(([heading, body]) => (
            <div key={heading}>
              <h2 className="ff" style={{ fontSize: 20, fontWeight: 400, marginBottom: 8, color: "var(--text-dark)" }}>{heading}</h2>
              <p className="fs" style={{ fontSize: 16, lineHeight: 1.7, color: "var(--text-body)" }}>{body}</p>
            </div>
          ))}
        </div>
      </main>
    </Layout>
  );
}
