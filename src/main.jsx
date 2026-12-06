import React, { useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, Play, X } from "lucide-react"
import { Button } from "./components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./components/ui/dialog"

const logo = "assets/shallies-marque.svg"
const edition = "framing-anais-anis"
const versioned = path => `${path}?v=${edition}`
const roles = [
  ["Entrepreneur", "Trouvez des alliés pour votre idée.", "Présentez un besoin que vous rencontrez dans votre métier. D’autres entrepreneurs peuvent vous rejoindre et partager le coût d’un outil qui vous servira à tous."],
  ["Entreprise partenaire", "Rejoignez un projet qui vous serait utile.", "Vous reconnaissez un besoin de votre entreprise dans un projet proposé ? Partagez le coût des fonctions communes et choisissez les options propres à votre activité."],
  ["Consultant technique", "Construisez avec les futurs utilisateurs.", "Développeur, designer UX ou spécialiste de l’IA, prenez en main un besoin déjà discuté. Vous pourrez faire essayer votre première démo à celles et ceux qui utiliseront l’outil."],
  ["Investisseur", "Soutenez une idée à laquelle vous croyez.", "Découvrez qui porte le projet et dans quelles conditions le financer. Si le projet génère des revenus, votre part dépend de l’accord conclu."],
]
function Wordmark({ replay, onReplay }) {
  const src = replay ? `${logo}?lecture=${replay}#envol` : logo
  return <a className="wordmark" href="#accueil" onClick={onReplay} aria-label="Shallies, accueil"><img src={src} alt="" width="42" height="42" />Shallies</a>
}
function Header({ openBrief, wordmark }) {
  const [menu, setMenu] = useState(false)
  const links = [["#concept", "Le principe"], ["#simulateur", "Les démos"], ["#soutenir", "Le vote"]]
  return <header className="site-header"><div className="container-sh nav-inner">
    <Wordmark {...wordmark}/>
    <nav className="desktop-nav" aria-label="Navigation principale">{links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</nav>
    <div className="flex items-center gap-2"><Button className="action nav-action" onClick={openBrief}>Préparer mon projet <ArrowUpRight/></Button>
    <Button className="menu-toggle" variant="outline" aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</Button></div>
  </div>{menu && <nav id="mobile-nav" className="mobile-nav" aria-label="Navigation mobile">{links.map(([href,label]) => <a key={href} href={href} onClick={() => setMenu(false)}>{label}</a>)}</nav>}</header>
}
function Hero({ openFilm }) {
  return <section className="container-sh hero-layout" aria-labelledby="titre"><div className="hero-text">
    <h1 id="titre">Votre logiciel,<br/><em>à plusieurs.</em></h1>
    <p>Combien d’entreprises cherchent le même outil, veulent créer la même solution ou ont besoin d’aide pour assurer la maintenance de leur logiciel ? Sur Shallies, elles peuvent tester une première maquette, choisir ensemble une équipe technique et partager les coûts.</p>
    <Button asChild className="action hero-action"><a href="#simulateur">Essayer la démo <ArrowDown/></a></Button>
  </div><button type="button" className="hero-film" data-film onClick={openFilm} aria-label="Voir le film 01:30 · Shallies">
    <img src="assets/atelier-shallies.webp" alt="Deux opticiens examinent ensemble une monture dans leur atelier." width="960" height="720" fetchPriority="high"/>
    <span className="film-band"><span className="film-caption"><span className="play-disc"><Play size={15} strokeWidth={2} fill="currentColor"/></span>Voir le film</span>{" "}<span className="timecode">01:30</span></span>
  </button></section>
}
function ProjectJourney() {
  return <section id="concept" className="container-sh project-journey" aria-label="Comment fonctionne Shallies">
    <article><h2>Essayez votre idée.</h2><p>Décrivez ce que vous aimeriez faire. Des agents d’IA transforment votre besoin en maquette interactive. Testez-la et ajustez votre idée avant de lancer le développement.</p></article>
    <article><h2>Trouvez vos alliés.</h2><p>Invitez votre réseau ou rejoignez des entreprises qui ont le même besoin. Ensemble, testez la maquette et décidez quelles fonctions partager et quelles options garder pour chacun.</p></article>
    <article><h2>Décidez ensemble.</h2><p>Validez un cahier des charges commun. Une fois assez de partenaires engagés, le projet est chiffré et chacun reçoit un devis pour sa part. Vous vous accordez sur la propriété du code et sa maintenance, puis l’équipe technique prend le relais.</p></article>
  </section>
}
function Simulator() {
  const ref = useRef(null)
  const [failed,setFailed] = useState(false)
  useEffect(() => {
    const load = src => new Promise((resolve,reject) => {
      const script = document.createElement("script")
      script.src = src
      script.onload = resolve
      script.onerror = reject
      document.body.append(script)
    })
    load(versioned("simulateur-vue.js")).then(() => load(versioned("simulateur.js"))).then(() => window.ShalliesSimulator?.mount(ref.current)).catch(() => setFailed(true))
  },[])
  return <section id="simulateur" className="demo-section" aria-labelledby="simulateur-titre"><div className="container-sh">
    <div className="section-intro"><h2 id="simulateur-titre">Du comptoir<br/>au click &amp; collect.</h2><p>Camille veut proposer le retrait en magasin. Essayez la maquette de son animalerie comme le ferait un client. Sur le téléphone, ajoutez deux sachets et choisissez un créneau. Passez ensuite sur le MacBook pour explorer sa boutique en ligne.</p></div>
    <div className="sim sim-inline"><div data-simulator ref={ref}></div></div>{failed && <a className="text-link" href={versioned("simulateur.html")}>Ouvrir le simulateur</a>}
  </div></section>
}
function Collective() {
  const [active,setActive] = useState(0)
  return <section className="container-sh collective-section" aria-labelledby="titre-collectif"><div className="section-intro"><h2 id="titre-collectif">Trois opticiens,<br/>une visionneuse 3D.</h2><p>Lina veut présenter ses montures en ligne. Deux opticiens de son réseau la rejoignent. Tous veulent la vue à 360°. Pour les coloris, chacun décide. Suivez leurs échanges jusqu’au devis de chaque boutique.</p></div>
    <a className="optic-case" href="opticiens.html"><img src="assets/montures.webp" width="1000" height="600" alt="Monture ambrée de la collection de Lina"/><div><h3>Les montures de Lina</h3><span>Faire tourner la monture <ArrowRight size={17}/></span></div></a>
    <div id="roles" className="role-board"><div className="role-controls"><h3>Quel rôle aimeriez-vous jouer ?</h3><div role="group" aria-label="Choisir un profil">{roles.map(([role],i) =>
      <button key={role} type="button" aria-pressed={i===active} onClick={() => setActive(i)}>{role}</button>
    )}</div></div><article aria-live="polite"><h4>{roles[active][1]}</h4><p>{roles[active][2]}</p></article></div>
  </section>
}
function Footer({ wordmark }) {
  return <footer className="site-footer">
    <div className="container-sh footer-inner">
      <Wordmark {...wordmark}/>
      <a className="footer-top" href="#accueil">Retour en haut <ArrowUpRight size={15} aria-hidden="true"/></a>
      <div className="school-signature">
        <img src="assets/epitech.svg" width="92" height="32" alt=""/>
        <span>MSc Epitech</span>
      </div>
    </div>
  </footer>
}
function BriefForm() {
  const [message,setMessage] = useState("")
  function download(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const role = values.get("metier").trim(), need=values.get("besoin").trim(), constraints=values.get("contraintes").trim()
    if (!role || !need) {setMessage("Précisez votre métier et le besoin à résoudre.");form.elements[role ? "besoin" : "metier"].focus();return}
    const lines=["Shallies — Fiche projet","", "Mon métier",role,"","Mon besoin",need]
    if (constraints) lines.push("","Contraintes",constraints)
    const url=URL.createObjectURL(new Blob(["\uFEFF",lines.join("\n")],{type:"text/plain;charset=utf-8"}))
    const link=document.createElement("a");link.href=url;link.download="Shallies-fiche-projet.txt";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30_000)
    setMessage("Votre fiche est prête dans vos téléchargements.")
  }
  return <form className="brief-form-sh" onSubmit={download}><label htmlFor="metier">Votre métier</label><input id="metier" name="metier" required maxLength={160}/>
    <label htmlFor="besoin">Quel besoin voulez-vous résoudre ?</label><textarea id="besoin" name="besoin" required rows="3" maxLength={1800}/>
    <label htmlFor="contraintes">Vos contraintes <small>(facultatif)</small></label><textarea id="contraintes" name="contraintes" rows="2" maxLength={1200}/>
    <Button className="action" type="submit">Télécharger ma fiche <ArrowDown/></Button><p role="status">{message}</p></form>
}
function App() {
  const [dialog,setDialog] = useState(location.hash==="#teaser" ? "film" : null)
  const [replay, setReplay] = useState(0)
  function replayLogo() {
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      setReplay(count => count + 1)
    }
  }
  const wordmark = { replay, onReplay: replayLogo }
  const opener = useRef(null)
  const open=(kind,event)=>{opener.current=event?.currentTarget;setDialog(kind)}
  const close=()=>{setDialog(null);if(location.hash==="#teaser")history.replaceState(null,"",location.pathname+location.search)}
  useEffect(()=>{const onHash=()=>{if(location.hash==="#teaser")setDialog("film")};window.addEventListener("hashchange",onHash)
    if(location.hash && location.hash!=="#teaser") requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
    return ()=>window.removeEventListener("hashchange",onHash)},[])
  useEffect(() => {
    const favicon = document.querySelector('link[rel="icon"]')
    if (favicon) favicon.href = logo
  }, [])
  return <><a className="skip-sh" href="#contenu">Aller au contenu</a><div id="accueil"></div><Header wordmark={wordmark} openBrief={e=>open("brief",e)}/>
    <main id="contenu"><Hero openFilm={e=>open("film",e)}/><ProjectJourney/><Simulator/><Collective/>
    <section className="container-sh vote-section" id="soutenir"><div><h2>La prochaine démo,<br/>c’est vous qui la présentez&nbsp;?</h2><p>À Epitech, vous pourriez concevoir le simulateur, orchestrer ses agents IA ou développer l’outil avec ses futurs utilisateurs. Envie de faire partie de l’équipe ? Votez pour Shallies.</p></div><Button asChild className="action"><a href="https://innovation.epitech.eu/project/1441" target="_blank" rel="noopener">Soutenir Shallies sur Epitech <ArrowUpRight/></a></Button></section></main>
    <Footer wordmark={wordmark}/>
    <Dialog open={dialog!==null} onOpenChange={v=>{if(!v) close()}}><DialogContent className={dialog==="film" ? "film-modal sh-modal" : "sh-modal"} onCloseAutoFocus={event=>{if(opener.current){event.preventDefault();opener.current.focus()}}}>
      {dialog==="film" ? <><DialogHeader><DialogTitle>Le film Shallies</DialogTitle><DialogDescription className="sr-only">Le projet présenté en une minute trente.</DialogDescription></DialogHeader>
        <video id="film" autoPlay controls playsInline preload="metadata" aria-label="Teaser du projet Shallies" src={versioned("assets/teaser.mp4")}><track kind="captions" label="Français" src={versioned("assets/teaser-fr.vtt")} srcLang="fr"/></video>
        <div className="film-links"><a href={versioned("assets/narration.txt")}>Lire le pitch</a><a href={versioned("assets/teaser.mp4")} download>Télécharger le film</a></div></> :
        <><DialogHeader><DialogTitle>Votre fiche projet</DialogTitle><DialogDescription>Préparez votre idée avant de la partager. Vous gardez la fiche sur votre appareil.</DialogDescription></DialogHeader><BriefForm/></>}
    </DialogContent></Dialog></>
}
createRoot(document.getElementById("root")).render(<App/>)
