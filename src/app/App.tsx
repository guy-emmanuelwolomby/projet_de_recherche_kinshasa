import { useState } from "react";
import {
  MapPin, AlertTriangle, Droplets, Trash2, Wind, Users, BookOpen,
  BarChart2, Home, LogIn, User, Menu, X, CheckCircle, Clock,
  Upload, Send, Filter, Bell, Award, MessageSquare, ChevronRight,
  Leaf, Recycle, TreePine, Eye, Plus, Mail, Phone, Globe,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

// ─── Types ───────────────────────────────────────────────────────────────────

type Page = "accueil" | "signalement" | "carte" | "dashboard" | "education" | "collaboration" | "auth" | "profil";
type IncidentType = "depot" | "inondation" | "erosion" | "pollution";
type BadgeStatus = "resolu" | "en_cours" | "en_attente";

// ─── Utility ─────────────────────────────────────────────────────────────────

function cx(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ─── Atoms ───────────────────────────────────────────────────────────────────

function Btn({
  children, variant = "primary", size = "md", icon, onClick, className = "", disabled = false,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "blue" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
  const base = "inline-flex items-center gap-2 font-semibold rounded-full transition-all duration-200 cursor-pointer select-none";
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-[#1b5e20] active:scale-95 shadow-sm",
    secondary: "bg-[#1976D2] text-white hover:bg-[#1565C0] active:scale-95 shadow-sm",
    blue: "bg-[#1976D2] text-white hover:bg-[#1565C0] active:scale-95 shadow-sm",
    outline: "border-2 border-primary text-primary hover:bg-[#E8F5E9] active:scale-95",
    ghost: "text-primary hover:bg-[#E8F5E9] active:scale-95",
    danger: "bg-[#d4183d] text-white hover:bg-[#b01030] active:scale-95",
  };
  const sizes = { sm: "px-4 py-1.5 text-sm", md: "px-6 py-2.5 text-sm", lg: "px-8 py-3.5 text-base" };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cx(base, variants[variant], sizes[size], disabled && "opacity-50 cursor-not-allowed", className)}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  );
}

function StatusBadge({ status }: { status: BadgeStatus }) {
  const config = {
    resolu: { label: "Résolu", cls: "bg-[#E8F5E9] text-[#2E7D32] border border-[#4CAF50]" },
    en_cours: { label: "En cours", cls: "bg-[#FFF3E0] text-[#E65100] border border-[#FF9800]" },
    en_attente: { label: "En attente", cls: "bg-[#FFEBEE] text-[#C62828] border border-[#EF5350]" },
  };
  const { label, cls } = config[status];
  return (
    <span className={cx("inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold", cls)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />{label}
    </span>
  );
}

function Card({ children, className = "", onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cx("bg-card rounded-xl border border-border shadow-sm transition-all duration-200 hover:shadow-md", onClick && "cursor-pointer", className)}
    >
      {children}
    </div>
  );
}

function FieldInput({ label, type = "text", placeholder, value, onChange, required = false }: {
  label?: string; type?: string; placeholder?: string; value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-semibold text-foreground">
          {label}{required && <span className="text-[#d4183d] ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-3 rounded-xl border-2 border-border bg-[#F5F5F5] focus:outline-none focus:border-primary focus:bg-white text-foreground placeholder:text-muted-foreground transition-all duration-200"
      />
    </div>
  );
}

function StatCard({ value, label, icon, color = "green" }: { value: string; label: string; icon: React.ReactNode; color?: "green" | "blue" | "orange" }) {
  const colors = {
    green: "bg-[#E8F5E9] text-[#2E7D32]",
    blue: "bg-[#E3F2FD] text-[#1976D2]",
    orange: "bg-[#FFF3E0] text-[#E65100]",
  };
  return (
    <Card className="p-6 flex items-center gap-4">
      <div className={cx("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0", colors[color])}>{icon}</div>
      <div>
        <div className="text-2xl font-bold text-foreground font-['Poppins']">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </div>
    </Card>
  );
}

const INCIDENT_CONFIG = {
  depot: { icon: <Trash2 size={15} />, color: "bg-[#FFEBEE] text-[#C62828]", label: "Dépôt sauvage", markerBg: "#C62828" },
  inondation: { icon: <Droplets size={15} />, color: "bg-[#E3F2FD] text-[#1976D2]", label: "Inondation", markerBg: "#1976D2" },
  erosion: { icon: <AlertTriangle size={15} />, color: "bg-[#FFF3E0] text-[#E65100]", label: "Érosion", markerBg: "#E65100" },
  pollution: { icon: <Wind size={15} />, color: "bg-[#F3E5F5] text-[#7B1FA2]", label: "Pollution", markerBg: "#7B1FA2" },
};

function IncidentTag({ type }: { type: IncidentType }) {
  const { icon, color, label } = INCIDENT_CONFIG[type];
  return (
    <span className={cx("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold", color)}>
      {icon}{label}
    </span>
  );
}

// ─── Navigation ──────────────────────────────────────────────────────────────

function Nav({ currentPage, setPage }: { currentPage: Page; setPage: (p: Page) => void }) {
  const [open, setOpen] = useState(false);
  const nav: { page: Page; label: string; icon: React.ReactNode }[] = [
    { page: "accueil", label: "Accueil", icon: <Home size={17} /> },
    { page: "carte", label: "Carte", icon: <MapPin size={17} /> },
    { page: "signalement", label: "Signalement", icon: <AlertTriangle size={17} /> },
    { page: "education", label: "Éducation", icon: <BookOpen size={17} /> },
    { page: "dashboard", label: "Tableau de bord", icon: <BarChart2 size={17} /> },
    { page: "collaboration", label: "Collaboration", icon: <Users size={17} /> },
  ];
  const go = (p: Page) => { setPage(p); setOpen(false); if (typeof window !== "undefined") window.scrollTo(0, 0); };

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <button onClick={() => go("accueil")} className="flex items-center gap-2">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
            <Leaf size={19} className="text-white" />
          </div>
          <span className="font-bold text-lg font-['Poppins'] text-foreground">
            Kinshasa<span className="text-primary"> Éco</span>
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-0.5">
          {nav.map(({ page, label }) => (
            <button
              key={page}
              onClick={() => go(page)}
              className={cx(
                "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                currentPage === page
                  ? "bg-[#E8F5E9] text-primary font-semibold"
                  : "text-foreground hover:bg-[#F5F5F5] hover:text-primary"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Btn variant="outline" size="sm" icon={<LogIn size={15} />} onClick={() => go("auth")} className="hidden sm:inline-flex">
            Connexion
          </Btn>
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-[#F5F5F5] transition-colors"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-t border-border px-4 pb-4 pt-2 flex flex-col gap-1">
          {nav.map(({ page, label, icon }) => (
            <button
              key={page}
              onClick={() => go(page)}
              className={cx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left",
                currentPage === page ? "bg-[#E8F5E9] text-primary" : "text-foreground hover:bg-[#F5F5F5]"
              )}
            >
              {icon}{label}
            </button>
          ))}
          <div className="border-t border-border mt-2 pt-2">
            <Btn variant="primary" size="sm" icon={<LogIn size={15} />} onClick={() => go("auth")} className="w-full justify-center">
              Connexion
            </Btn>
          </div>
        </div>
      )}
    </nav>
  );
}

// ─── Page: Accueil ────────────────────────────────────────────────────────────

function AccueilPage({ setPage }: { setPage: (p: Page) => void }) {
  const features = [
    { icon: <AlertTriangle size={26} />, title: "Signalement", desc: "Signalez rapidement les incidents écologiques dans votre quartier avec photos et localisation.", color: "text-[#C62828] bg-[#FFEBEE]", page: "signalement" as Page },
    { icon: <MapPin size={26} />, title: "Cartographie", desc: "Visualisez tous les incidents sur une carte interactive des 24 communes de Kinshasa.", color: "text-[#1976D2] bg-[#E3F2FD]", page: "carte" as Page },
    { icon: <BookOpen size={26} />, title: "Éducation", desc: "Accédez à des ressources pédagogiques sur l'environnement et testez vos connaissances.", color: "text-[#2E7D32] bg-[#E8F5E9]", page: "education" as Page },
    { icon: <Users size={26} />, title: "Collaboration", desc: "Rejoignez ONG, écoles et entreprises pour des actions collectives durables.", color: "text-[#E65100] bg-[#FFF3E0]", page: "collaboration" as Page },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&h=1080&fit=crop&auto=format"
            alt="Forêt verdoyante de la RDC"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1b5e20]/92 via-[#2E7D32]/75 to-[#1976D2]/20" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-10 py-28">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-2 mb-7 border border-white/20">
              <Leaf size={15} className="text-[#A5D6A7]" />
              <span className="text-white text-sm font-medium">Plateforme écologique de Kinshasa · RDC</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white leading-[1.15] font-['Poppins'] mb-6">
              Kinshasa Éco —<br />
              <span className="text-[#A5D6A7]">Agissons ensemble</span>{" "}
              pour une ville durable
            </h1>
            <p className="text-lg text-white/80 mb-10 leading-relaxed">
              Signalez, apprenez, collaborez pour un Kinshasa plus propre. Une plateforme citoyenne pour protéger notre environnement commun.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Btn
                size="lg"
                icon={<AlertTriangle size={19} />}
                onClick={() => setPage("signalement")}
                className="bg-white text-primary hover:bg-[#E8F5E9] font-bold shadow-lg"
              >
                Signaler un incident
              </Btn>
              <Btn
                variant="outline"
                size="lg"
                icon={<MapPin size={19} />}
                onClick={() => setPage("carte")}
                className="border-white text-white hover:bg-white/10"
              >
                Découvrir la carte
              </Btn>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 inset-x-0">
          <svg viewBox="0 0 1440 72" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 72L1440 72L1440 36C1200 72 960 0 720 18C480 36 240 72 0 36L0 72Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <StatCard value="1 500+" label="Signalements enregistrés" icon={<AlertTriangle size={24} />} color="green" />
            <StatCard value="24" label="Communes couvertes" icon={<MapPin size={24} />} color="blue" />
            <StatCard value="80%" label="Taux de résolution" icon={<CheckCircle size={24} />} color="orange" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-[#F5F5F5] py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground font-['Poppins'] mb-4">Tout ce dont vous avez besoin</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Une plateforme complète pour agir et collaborer pour l'environnement de Kinshasa.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon, title, desc, color, page }) => (
              <Card key={title} className="p-6 group" onClick={() => setPage(page)}>
                <div className={cx("w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-200", color)}>
                  {icon}
                </div>
                <h3 className="font-bold text-lg text-foreground font-['Poppins'] mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                <div className="mt-5 flex items-center gap-1 text-primary text-sm font-semibold group-hover:gap-2 transition-all duration-200">
                  En savoir plus <ChevronRight size={15} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white font-['Poppins'] mb-4">Rejoignez le mouvement écologique</h2>
          <p className="text-[#A5D6A7] text-lg mb-8">Plus de 3 200 citoyens agissent déjà pour Kinshasa. À votre tour.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Btn variant="outline" size="lg" className="border-white text-white hover:bg-white/10" onClick={() => setPage("auth")}>
              Créer un compte
            </Btn>
            <Btn size="lg" className="bg-white text-primary hover:bg-[#E8F5E9] font-bold" onClick={() => setPage("dashboard")}>
              Voir le tableau de bord
            </Btn>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1b5e20] text-white py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                <Leaf size={18} className="text-white" />
              </div>
              <span className="font-bold text-lg font-['Poppins']">Kinshasa Éco</span>
            </div>
            <p className="text-white/65 text-sm leading-relaxed">Plateforme citoyenne pour la gestion environnementale collaborative de Kinshasa, RDC.</p>
          </div>
          <div>
            <h4 className="font-bold mb-4 font-['Poppins']">Liens utiles</h4>
            <div className="flex flex-col gap-2 text-white/65 text-sm">
              {["Accueil", "Carte interactive", "Signalement", "Éducation", "Tableau de bord"].map(l => (
                <span key={l} className="hover:text-white cursor-pointer transition-colors">{l}</span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4 font-['Poppins']">Contact</h4>
            <div className="flex flex-col gap-3 text-white/65 text-sm">
              <div className="flex items-center gap-2"><Mail size={14} />contact@kinshasaeco.cd</div>
              <div className="flex items-center gap-2"><Phone size={14} />+243 81 000 0000</div>
              <div className="flex items-center gap-2"><Globe size={14} />www.kinshasaeco.cd</div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/20 pt-6 text-center text-white/40 text-sm">
          © 2025 Kinshasa Éco · Mentions légales · Politique de confidentialité
        </div>
      </footer>
    </div>
  );
}

// ─── Page: Signalement ────────────────────────────────────────────────────────

function SignalementPage() {
  const [step, setStep] = useState(1);
  const [incidentType, setIncidentType] = useState<IncidentType | null>(null);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const types = [
    { id: "depot" as IncidentType, label: "Dépôt sauvage", icon: <Trash2 size={26} />, desc: "Déchets abandonnés illégalement", border: "border-[#EF5350]", active: "bg-[#FFEBEE] border-[#EF5350] text-[#C62828]", idle: "bg-white border-border" },
    { id: "inondation" as IncidentType, label: "Inondation", icon: <Droplets size={26} />, desc: "Zone inondée ou menacée", border: "border-[#42A5F5]", active: "bg-[#E3F2FD] border-[#42A5F5] text-[#1976D2]", idle: "bg-white border-border" },
    { id: "erosion" as IncidentType, label: "Érosion", icon: <AlertTriangle size={26} />, desc: "Sol érodé ou glissement", border: "border-[#FF9800]", active: "bg-[#FFF3E0] border-[#FF9800] text-[#E65100]", idle: "bg-white border-border" },
    { id: "pollution" as IncidentType, label: "Pollution", icon: <Wind size={26} />, desc: "Pollution air, eau ou sol", border: "border-[#AB47BC]", active: "bg-[#F3E5F5] border-[#AB47BC] text-[#7B1FA2]", idle: "bg-white border-border" },
  ];

  const reset = () => { setStep(1); setIncidentType(null); setDescription(""); setAddress(""); setUploadedFile(null); setSubmitted(false); };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#F5F5F5]">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-[#E8F5E9] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <CheckCircle size={40} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold font-['Poppins'] text-foreground mb-3">Signalement envoyé !</h2>
          <p className="text-muted-foreground mb-2">Votre signalement a été enregistré avec succès.</p>
          <p className="text-sm text-muted-foreground mb-8">
            Référence : <strong className="text-primary">#KSE-2025-1847</strong>
          </p>
          <Btn variant="primary" onClick={reset}>Nouveau signalement</Btn>
        </div>
      </div>
    );
  }

  const typeObj = incidentType ? types.find(t => t.id === incidentType) : null;

  return (
    <div className="min-h-screen bg-[#F5F5F5] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold font-['Poppins'] text-foreground mb-2">Signaler un incident</h1>
          <p className="text-muted-foreground">Aidez-nous à protéger Kinshasa en 4 étapes simples.</p>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={cx(
                "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300",
                step > s ? "bg-primary text-white" : step === s ? "bg-primary text-white ring-4 ring-[#A5D6A7]" : "bg-white text-muted-foreground border-2 border-border"
              )}>
                {step > s ? <CheckCircle size={17} /> : s}
              </div>
              {s < 4 && <div className={cx("w-12 h-1 rounded-full transition-all duration-300", step > s ? "bg-primary" : "bg-border")} />}
            </div>
          ))}
        </div>

        <Card className="p-8">
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold font-['Poppins'] mb-1">Type d'incident</h2>
              <p className="text-muted-foreground text-sm mb-6">Sélectionnez la catégorie qui correspond à votre signalement.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {types.map(({ id, label, icon, desc, active, idle }) => (
                  <button
                    key={id}
                    onClick={() => setIncidentType(id)}
                    className={cx(
                      "flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer",
                      incidentType === id ? active : cx(idle, "hover:border-primary/30 hover:bg-[#F9FBE7]")
                    )}
                  >
                    <div className="shrink-0 w-12 h-12 rounded-xl bg-white/60 flex items-center justify-center">{icon}</div>
                    <div>
                      <div className="font-semibold">{label}</div>
                      <div className="text-xs opacity-70 mt-0.5">{desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold font-['Poppins'] mb-1">Description</h2>
              <p className="text-muted-foreground text-sm mb-6">Décrivez précisément ce que vous observez.</p>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold">Description de l'incident <span className="text-[#d4183d]">*</span></label>
                <textarea
                  rows={6}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Décrivez précisément l'incident : quantité, odeur, impact visible, durée estimée..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-border bg-[#F5F5F5] focus:outline-none focus:border-primary focus:bg-white text-foreground placeholder:text-muted-foreground transition-all duration-200 resize-none"
                />
                <span className="text-xs text-muted-foreground text-right">{description.length}/500</span>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold font-['Poppins'] mb-1">Photo de l'incident</h2>
              <p className="text-muted-foreground text-sm mb-6">Une photo aide les équipes à évaluer rapidement la situation.</p>
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); setUploadedFile("photo_incident.jpg"); }}
                className={cx(
                  "border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200",
                  dragging ? "border-primary bg-[#E8F5E9]" : uploadedFile ? "border-primary bg-[#E8F5E9]" : "border-border hover:border-primary/50 hover:bg-[#F9FBE7] cursor-pointer"
                )}
              >
                {uploadedFile ? (
                  <div>
                    <CheckCircle size={40} className="text-primary mx-auto mb-3" />
                    <p className="font-semibold text-primary">{uploadedFile}</p>
                    <p className="text-sm text-muted-foreground mt-1">Photo chargée avec succès</p>
                    <button onClick={() => setUploadedFile(null)} className="text-xs text-[#d4183d] mt-2 hover:underline">Supprimer</button>
                  </div>
                ) : (
                  <div>
                    <Upload size={38} className="text-muted-foreground mx-auto mb-3" />
                    <p className="font-semibold text-foreground">Glissez votre photo ici</p>
                    <p className="text-sm text-muted-foreground mt-1">ou cliquez pour parcourir</p>
                    <p className="text-xs text-muted-foreground mt-3">JPG, PNG, WEBP · Max 10 Mo</p>
                    <label className="mt-4 inline-block cursor-pointer">
                      <input type="file" accept="image/*" className="hidden" onChange={() => setUploadedFile("photo_incident.jpg")} />
                      <span className="px-6 py-2 bg-white border-2 border-border rounded-full text-sm font-semibold hover:border-primary transition-colors inline-block mt-2">
                        Choisir un fichier
                      </span>
                    </label>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">Étape optionnelle mais fortement recommandée.</p>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl font-bold font-['Poppins'] mb-1">Localisation</h2>
              <p className="text-muted-foreground text-sm mb-6">Indiquez où se trouve l'incident.</p>
              <FieldInput
                label="Adresse ou quartier"
                placeholder="Ex : Avenue de la Paix, Commune de Kasa-Vubu"
                value={address}
                onChange={e => setAddress(e.target.value)}
                required
              />
              <div className="mt-4 rounded-xl overflow-hidden border-2 border-border h-48 relative bg-[#e8f4ea]">
                <img
                  src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&h=400&fit=crop&auto=format"
                  alt="Carte de localisation"
                  className="w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-primary text-white rounded-full px-5 py-2.5 flex items-center gap-2 shadow-lg text-sm font-semibold">
                    <MapPin size={15} /> Cliquez pour positionner le marqueur
                  </div>
                </div>
              </div>
              <button className="mt-3 flex items-center gap-2 text-[#1976D2] text-sm font-semibold hover:underline">
                <MapPin size={15} /> Utiliser ma position actuelle
              </button>

              {/* Summary */}
              <div className="mt-6 bg-[#E8F5E9] rounded-xl p-5 text-sm border border-[#A5D6A7]">
                <p className="font-bold text-primary mb-3 font-['Poppins']">Récapitulatif</p>
                <div className="flex flex-col gap-2 text-foreground">
                  <div>• Type : <strong>{typeObj?.label ?? "—"}</strong></div>
                  <div>• Description : <strong>{description ? description.substring(0, 60) + (description.length > 60 ? "…" : "") : "—"}</strong></div>
                  <div>• Photo : <strong>{uploadedFile ? "✓ Jointe" : "Non fournie"}</strong></div>
                  <div>• Adresse : <strong>{address || "—"}</strong></div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            <Btn variant="outline" onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1}>
              Précédent
            </Btn>
            {step < 4 ? (
              <Btn variant="primary" onClick={() => setStep(s => s + 1)} disabled={step === 1 && !incidentType}>
                Suivant
              </Btn>
            ) : (
              <Btn variant="primary" icon={<Send size={17} />} onClick={() => setSubmitted(true)}>
                Envoyer le signalement
              </Btn>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Page: Cartographie ───────────────────────────────────────────────────────

const MAP_MARKERS = [
  { id: 1, x: 28, y: 22, type: "depot" as IncidentType, title: "Dépôt sauvage — Ave Kasa-Vubu", commune: "Kasa-Vubu", date: "2 jan 2025", status: "en_attente" as BadgeStatus, desc: "Tas de déchets ménagers accumulés sur 50 m² en bordure de route." },
  { id: 2, x: 54, y: 38, type: "inondation" as IncidentType, title: "Inondation — Quartier Masina", commune: "Masina", date: "5 jan 2025", status: "en_cours" as BadgeStatus, desc: "Zone résidentielle inondée après les fortes pluies, 3 maisons touchées." },
  { id: 3, x: 72, y: 58, type: "erosion" as IncidentType, title: "Érosion — Route de Matadi", commune: "Mont-Ngafula", date: "8 jan 2025", status: "resolu" as BadgeStatus, desc: "Glissement de terrain stabilisé. Travaux terminés le 7 janvier." },
  { id: 4, x: 42, y: 66, type: "pollution" as IncidentType, title: "Pollution rivière Ndjili", commune: "Ndjili", date: "10 jan 2025", status: "en_cours" as BadgeStatus, desc: "Déversements industriels dans la rivière, odeurs et eaux colorées." },
  { id: 5, x: 18, y: 72, type: "depot" as IncidentType, title: "Dépôt — Marché Central", commune: "Kinshasa", date: "12 jan 2025", status: "en_attente" as BadgeStatus, desc: "Déchets de marché non collectés depuis 5 jours." },
  { id: 6, x: 80, y: 28, type: "inondation" as IncidentType, title: "Inondation — Nsele", commune: "Nsele", date: "14 jan 2025", status: "resolu" as BadgeStatus, desc: "Situation normalisée après drainage d'urgence." },
];

function CartographiePage() {
  const [filter, setFilter] = useState<IncidentType | "all">("all");
  const [commune, setCommune] = useState("Toutes");
  const [activeMarker, setActiveMarker] = useState<number | null>(null);

  const communes = ["Toutes", "Kinshasa", "Kasa-Vubu", "Masina", "Mont-Ngafula", "Ndjili", "Nsele"];
  const filterBtns: { id: IncidentType | "all"; label: string }[] = [
    { id: "all", label: "Tous" },
    { id: "depot", label: "Dépôts" },
    { id: "inondation", label: "Inondations" },
    { id: "erosion", label: "Érosions" },
    { id: "pollution", label: "Pollution" },
  ];

  const visible = MAP_MARKERS.filter(m =>
    (filter === "all" || m.type === filter) &&
    (commune === "Toutes" || m.commune === commune)
  );

  return (
    <div className="h-screen flex flex-col">
      {/* Filter bar */}
      <div className="bg-white border-b border-border px-4 py-3 flex flex-wrap items-center gap-3 shadow-sm z-10">
        <Filter size={15} className="text-muted-foreground shrink-0" />
        <div className="flex items-center gap-2 flex-wrap">
          {filterBtns.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={cx(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                filter === id ? "bg-primary text-white shadow-sm" : "bg-[#F5F5F5] text-foreground hover:bg-[#E8F5E9] hover:text-primary"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <select
          value={commune}
          onChange={e => setCommune(e.target.value)}
          className="px-4 py-2 rounded-xl border border-border bg-[#F5F5F5] text-sm font-medium focus:outline-none focus:border-primary"
        >
          {communes.map(c => <option key={c}>{c}</option>)}
        </select>
        <Btn variant="secondary" size="sm" icon={<MapPin size={13} />} className="ml-auto">
          Ma position
        </Btn>
      </div>

      {/* Map */}
      <div className="flex-1 relative bg-[#dcedc8] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1600&h=900&fit=crop&auto=format"
          alt="Vue aérienne de Kinshasa"
          className="w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,rgba(46,125,50,0.07),rgba(25,118,210,0.09))" }} />

        {/* Markers */}
        {visible.map(m => {
          const cfg = INCIDENT_CONFIG[m.type];
          const isActive = activeMarker === m.id;
          return (
            <button
              key={m.id}
              style={{ left: `${m.x}%`, top: `${m.y}%`, transform: "translate(-50%,-50%)" }}
              onClick={() => setActiveMarker(isActive ? null : m.id)}
              className="absolute group z-10"
            >
              <div
                className="w-10 h-10 rounded-full border-[3px] border-white shadow-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-125"
                style={{ backgroundColor: cfg.markerBg }}
              >
                <span className="text-white">{cfg.icon}</span>
              </div>
              {isActive && (
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-60 bg-white rounded-xl shadow-xl border border-border p-4 z-20 text-left">
                  <p className="font-semibold text-sm text-foreground mb-1 leading-snug">{m.title}</p>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{m.desc}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <IncidentTag type={m.type} />
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{m.date} · {m.commune}</p>
                </div>
              )}
            </button>
          );
        })}

        {/* Zoom Controls */}
        <div className="absolute right-4 bottom-8 flex flex-col gap-2 z-10">
          <button className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center hover:bg-[#F5F5F5] border border-border text-xl font-bold leading-none">+</button>
          <button className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center hover:bg-[#F5F5F5] border border-border text-xl font-bold leading-none">−</button>
        </div>

        {/* Legend */}
        <div className="absolute left-4 bottom-8 bg-white/95 backdrop-blur-sm rounded-xl shadow-md border border-border p-4 z-10">
          <p className="text-xs font-bold text-foreground mb-3 font-['Poppins'] tracking-wide">LÉGENDE</p>
          {(["depot", "inondation", "erosion", "pollution"] as IncidentType[]).map(t => (
            <div key={t} className="flex items-center gap-2 mb-2 last:mb-0">
              <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: INCIDENT_CONFIG[t].markerBg }} />
              <span className="text-xs text-foreground">{INCIDENT_CONFIG[t].label}</span>
            </div>
          ))}
        </div>

        {/* Count pill */}
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl shadow-sm border border-border px-4 py-2 z-10">
          <span className="text-sm font-semibold text-foreground">{visible.length} incident{visible.length !== 1 ? "s" : ""} affiché{visible.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Page: Dashboard ──────────────────────────────────────────────────────────

const BAR_DATA = [
  { commune: "Masina", incidents: 145 },
  { commune: "Ndjili", incidents: 98 },
  { commune: "Kasa-Vubu", incidents: 87 },
  { commune: "Kinshasa", incidents: 72 },
  { commune: "Lemba", incidents: 63 },
  { commune: "Nsele", incidents: 41 },
];
const PIE_DATA = [
  { name: "Dépôt sauvage", value: 42, color: "#C62828" },
  { name: "Inondation", value: 28, color: "#1976D2" },
  { name: "Érosion", value: 18, color: "#E65100" },
  { name: "Pollution", value: 12, color: "#7B1FA2" },
];
const LINE_DATA = [
  { date: "06/01", v: 18 }, { date: "07/01", v: 24 }, { date: "08/01", v: 15 },
  { date: "09/01", v: 32 }, { date: "10/01", v: 28 }, { date: "11/01", v: 22 }, { date: "12/01", v: 35 },
];

function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F5] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold font-['Poppins'] text-foreground">Tableau de bord</h1>
            <p className="text-muted-foreground mt-1 text-sm">Environnemental · Kinshasa · Mis à jour il y a 3 minutes</p>
          </div>
          <div className="flex items-center gap-2 bg-[#E8F5E9] px-4 py-2 rounded-full border border-[#A5D6A7]">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-primary text-sm font-semibold">En direct</span>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard value="1 523" label="Total des signalements" icon={<AlertTriangle size={22} />} color="green" />
          <StatCard value="847" label="Incidents résolus" icon={<CheckCircle size={22} />} color="blue" />
          <StatCard value="312" label="En cours de traitement" icon={<Clock size={22} />} color="orange" />
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card className="p-6">
            <h3 className="font-bold font-['Poppins'] text-foreground mb-0.5">Incidents par commune</h3>
            <p className="text-xs text-muted-foreground mb-5">Top 6 des communes avec le plus de signalements</p>
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={BAR_DATA} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                <XAxis dataKey="commune" tick={{ fontSize: 10, fill: "#717182" }} />
                <YAxis tick={{ fontSize: 10, fill: "#717182" }} />
                <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E0E0E0", fontSize: 12 }} />
                <Bar dataKey="incidents" name="Signalements" fill="#2E7D32" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold font-['Poppins'] text-foreground mb-0.5">Répartition par type</h3>
            <p className="text-xs text-muted-foreground mb-5">Distribution des catégories d'incidents</p>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={190}>
                <PieChart>
                  <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={3} dataKey="value">
                    {PIE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E0E0E0", fontSize: 12 }} formatter={v => [`${v}%`, ""]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-3">
                {PIE_DATA.map(({ name, value, color }) => (
                  <div key={name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                    <div>
                      <div className="text-xs font-semibold text-foreground leading-tight">{name}</div>
                      <div className="text-xs text-muted-foreground">{value}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2">
            <h3 className="font-bold font-['Poppins'] text-foreground mb-0.5">Évolution sur 7 jours</h3>
            <p className="text-xs text-muted-foreground mb-5">Nouveaux signalements par jour</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={LINE_DATA} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#717182" }} />
                <YAxis tick={{ fontSize: 10, fill: "#717182" }} />
                <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E0E0E0", fontSize: 12 }} />
                <Line type="monotone" dataKey="v" name="Incidents" stroke="#2E7D32" strokeWidth={3} dot={{ fill: "#2E7D32", r: 5 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold font-['Poppins'] text-foreground mb-5">Top 3 Communes</h3>
            {BAR_DATA.slice(0, 3).map(({ commune, incidents }, i) => (
              <div key={commune} className="flex items-center gap-3 mb-5">
                <div className={cx("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0",
                  i === 0 ? "bg-[#C62828]" : i === 1 ? "bg-[#E65100]" : "bg-[#1976D2]"
                )}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-sm font-semibold text-foreground mb-1.5">
                    <span>{commune}</span><span>{incidents}</span>
                  </div>
                  <div className="h-2 bg-[#F5F5F5] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(incidents / BAR_DATA[0].incidents) * 100}%`, backgroundColor: i === 0 ? "#C62828" : i === 1 ? "#E65100" : "#1976D2", transition: "width 0.7s" }}
                    />
                  </div>
                </div>
              </div>
            ))}
            <div className="border-t border-border pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total recensés</span>
                <span className="font-bold text-foreground">506</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Page: Education ──────────────────────────────────────────────────────────

const ARTICLES = [
  { title: "Comprendre l'érosion à Kinshasa", cat: "Érosion", date: "8 jan 2025", author: "Dr. Mwamba Kabila", summary: "Les ravines menacent des milliers de maisons. Comprenez les causes et les solutions concrètes.", img: "photo-1574071318508-1cdbab80d002" },
  { title: "Gestion des déchets ménagers", cat: "Déchets", date: "5 jan 2025", author: "Amani Mbeki", summary: "Tri, compostage et recyclage : les gestes simples pour réduire vos déchets au quotidien.", img: "photo-1532996122724-e3c354a0b15b" },
  { title: "Protection des cours d'eau", cat: "Eau", date: "2 jan 2025", author: "Fatou Diallo", summary: "Le fleuve Congo et ses affluents sont menacés par la pollution. Apprenez à les protéger.", img: "photo-1432888498266-38ffec3eaf0a" },
  { title: "Changement climatique en RDC", cat: "Climat", date: "28 déc 2024", author: "Prof. Ngozi Adichie", summary: "La RDC subit de plein fouet les effets du changement climatique. Comprendre pour mieux agir.", img: "photo-1504711434969-e33886168f5c" },
  { title: "Compostage urbain : guide pratique", cat: "Déchets", date: "20 déc 2024", author: "Jean-Claude Mutombo", summary: "Transformez vos déchets organiques en ressource précieuse pour vos jardins.", img: "photo-1416879595882-3373a0480b5b" },
  { title: "Les inondations en saison sèche", cat: "Eau", date: "15 déc 2024", author: "Solange Bakonga", summary: "Paradoxe climatique : pourquoi Kinshasa s'inonde même en saison sèche et comment s'y préparer.", img: "photo-1509909756405-be0199881695" },
];

const QUIZ = [
  { q: "Quelle est la principale cause d'érosion à Kinshasa ?", opts: ["La pluie seule", "La déforestation et les eaux de ruissellement", "Le vent", "Le soleil"], correct: 1 },
  { q: "Quel pourcentage de la forêt tropicale mondiale se trouve en RDC ?", opts: ["5%", "10%", "47%", "60%"], correct: 2 },
  { q: "Quelle est la durée de décomposition d'un sac plastique ?", opts: ["5 ans", "50 ans", "200 ans", "400 ans"], correct: 3 },
  { q: "Le fleuve Congo est le __ fleuve le plus puissant du monde.", opts: ["Premier", "Deuxième", "Troisième", "Quatrième"], correct: 1 },
];

function EducationPage() {
  const [cat, setCat] = useState("Tous");
  const [quizOn, setQuizOn] = useState(false);
  const [qi, setQi] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const cats = ["Tous", "Déchets", "Eau", "Érosion", "Climat"];
  const filtered = cat === "Tous" ? ARTICLES : ARTICLES.filter(a => a.cat === cat);
  const q = QUIZ[qi];

  const pick = (idx: number) => {
    if (chosen !== null) return;
    setChosen(idx);
    if (idx === q.correct) setScore(s => s + 1);
    setTimeout(() => {
      if (qi < QUIZ.length - 1) { setQi(i => i + 1); setChosen(null); }
      else setDone(true);
    }, 900);
  };

  const restart = () => { setQuizOn(false); setQi(0); setChosen(null); setScore(0); setDone(false); };

  return (
    <div className="min-h-screen bg-[#F5F5F5] py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold font-['Poppins'] text-foreground mb-3">Éducation Écologique</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">Des ressources pour tous les citoyens de Kinshasa.</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap mb-8">
          {cats.map(c => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={cx(
                "px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                cat === c ? "bg-primary text-white shadow-sm" : "bg-white text-foreground border border-border hover:border-primary hover:text-primary"
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filtered.map(({ title, cat: c, date, author, summary, img }) => (
            <Card key={title} className="overflow-hidden group cursor-pointer">
              <div className="h-44 overflow-hidden bg-[#E8F5E9]">
                <img
                  src={`https://images.unsplash.com/${img}?w=600&h=300&fit=crop&auto=format`}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs bg-[#E8F5E9] text-primary font-semibold px-3 py-1 rounded-full">{c}</span>
                  <span className="text-xs text-muted-foreground">{date}</span>
                </div>
                <h3 className="font-bold font-['Poppins'] text-foreground mb-2 group-hover:text-primary transition-colors leading-snug">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">{summary}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{author}</span>
                  <button className="text-primary text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">Lire <ChevronRight size={13} /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Quiz */}
        <div className="bg-primary rounded-2xl p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Award size={26} className="text-[#A5D6A7]" />
            <h2 className="text-2xl font-bold font-['Poppins']">Testez vos connaissances</h2>
          </div>
          <p className="text-white/75 mb-6 text-sm">Quiz rapide sur l'écologie de Kinshasa — {QUIZ.length} questions.</p>

          {!quizOn ? (
            <Btn className="bg-white text-primary hover:bg-[#E8F5E9] font-bold" icon={<Eye size={17} />} onClick={() => setQuizOn(true)}>
              Commencer le quiz
            </Btn>
          ) : done ? (
            <div className="text-center py-2">
              <div className="text-6xl font-bold font-['Poppins'] mb-2">{score}<span className="text-3xl text-white/60">/{QUIZ.length}</span></div>
              <p className="text-white/80 mb-6">{score >= 3 ? "Excellent ! Vous êtes un expert de l'écologie !" : "Bon début ! Continuez à apprendre."}</p>
              <Btn className="bg-white text-primary hover:bg-[#E8F5E9] font-bold" onClick={restart}>Recommencer</Btn>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="text-white/60 text-sm shrink-0">Question {qi + 1}/{QUIZ.length}</span>
                <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-[#A5D6A7] rounded-full transition-all duration-300" style={{ width: `${(qi / QUIZ.length) * 100}%` }} />
                </div>
              </div>
              <p className="text-lg font-semibold mb-5">{q.q}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.opts.map((opt, idx) => {
                  let cls = "bg-white/10 hover:bg-white/20 border border-white/20";
                  if (chosen !== null) {
                    if (idx === q.correct) cls = "bg-[#4CAF50]/50 border border-[#A5D6A7]";
                    else if (idx === chosen) cls = "bg-[#d4183d]/40 border border-[#ef5350]";
                    else cls = "bg-white/5 border border-white/10 opacity-50";
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => pick(idx)}
                      disabled={chosen !== null}
                      className={cx("px-4 py-3 rounded-xl text-left text-sm font-medium transition-all duration-200 cursor-pointer disabled:cursor-default", cls)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page: Collaboration ──────────────────────────────────────────────────────

function CollaborationPage() {
  const annonces = [
    { title: "Campagne de reboisement — Commune de Limete", org: "ONG Vert Congo", date: "15 jan 2025", type: "Événement", icon: <TreePine size={17} />, color: "bg-[#E8F5E9] text-primary" },
    { title: "Appel à projets : gestion des déchets ménagers", org: "Mairie de Kinshasa", date: "20 jan 2025", type: "Appel à projets", icon: <Recycle size={17} />, color: "bg-[#FFF3E0] text-[#E65100]" },
    { title: "Formation : éducation environnementale en école", org: "UNICEF RDC", date: "1 fév 2025", type: "Formation", icon: <BookOpen size={17} />, color: "bg-[#E3F2FD] text-[#1976D2]" },
    { title: "Partenariat entreprises vertes Kinshasa 2025", org: "Chambre de Commerce RDC", date: "28 jan 2025", type: "Partenariat", icon: <Users size={17} />, color: "bg-[#F3E5F5] text-[#7B1FA2]" },
  ];
  const actors = [
    { name: "ONG Vert Congo", type: "ONG", commune: "Gombe", color: "bg-[#E8F5E9] text-primary" },
    { name: "Lycée Bosangani", type: "École", commune: "Kasa-Vubu", color: "bg-[#E3F2FD] text-[#1976D2]" },
    { name: "EcoLogistique SARL", type: "Entreprise", commune: "Lemba", color: "bg-[#FFF3E0] text-[#E65100]" },
    { name: "WWF Congo", type: "ONG", commune: "Gombe", color: "bg-[#E8F5E9] text-primary" },
    { name: "Institut National", type: "École", commune: "Ngaliema", color: "bg-[#E3F2FD] text-[#1976D2]" },
    { name: "RecycloCongo", type: "Entreprise", commune: "Masina", color: "bg-[#FFF3E0] text-[#E65100]" },
  ];
  const threads = [
    { title: "Solutions contre les dépôts sauvages à Masina", replies: 23, views: 156, cat: "Déchets", author: "M. Kabongo", time: "2h" },
    { title: "Érosion avenue Patrice Lumumba : signalements groupés", replies: 14, views: 89, cat: "Érosion", author: "Mme Lukusa", time: "5h" },
    { title: "Projet de compostage communautaire — qui est intéressé ?", replies: 31, views: 210, cat: "Déchets", author: "J.C. Mutombo", time: "1j" },
    { title: "Résultats de la campagne nettoyage du 8 janvier", replies: 8, views: 67, cat: "Eau", author: "ONG Vert", time: "2j" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold font-['Poppins'] text-foreground mb-3">Espace Collaboratif</h1>
          <p className="text-muted-foreground text-lg">Rejoignez le réseau des acteurs engagés pour Kinshasa.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {/* Annonces */}
          <div>
            <h2 className="text-xl font-bold font-['Poppins'] text-foreground mb-4 flex items-center gap-2">
              <Bell size={19} className="text-primary" /> Annonces & Événements
            </h2>
            <div className="flex flex-col gap-4">
              {annonces.map(({ title, org, date, type, icon, color }) => (
                <Card key={title} className="p-5 hover:border-primary/30 group">
                  <div className="flex items-start gap-4">
                    <div className={cx("w-11 h-11 rounded-xl flex items-center justify-center shrink-0", color)}>{icon}</div>
                    <div className="flex-1 min-w-0">
                      <span className={cx("text-xs font-semibold px-2 py-0.5 rounded-full inline-block mb-1", color)}>{type}</span>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm leading-snug">{title}</h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{org}</span><span>·</span><span>{date}</span>
                      </div>
                    </div>
                    <ChevronRight size={17} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Acteurs */}
          <div>
            <h2 className="text-xl font-bold font-['Poppins'] text-foreground mb-4 flex items-center gap-2">
              <Users size={19} className="text-[#1976D2]" /> Carte des acteurs
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {actors.map(({ name, type, commune, color }) => (
                <Card key={name} className="p-4 flex items-center gap-3 hover:border-primary/30 group">
                  <div className={cx("w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base shrink-0", color)}>{name[0]}</div>
                  <div>
                    <div className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{name}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={cx("text-xs px-2 py-0.5 rounded-full font-medium", color)}>{type}</span>
                      <span className="text-xs text-muted-foreground">{commune}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Forum */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold font-['Poppins'] text-foreground flex items-center gap-2">
              <MessageSquare size={19} className="text-[#E65100]" /> Forum de discussion
            </h2>
            <Btn variant="primary" size="sm" icon={<Plus size={15} />}>Nouveau sujet</Btn>
          </div>
          <Card className="overflow-hidden">
            <div className="divide-y divide-border">
              {threads.map(({ title, replies, views, cat, author, time }) => (
                <div key={title} className="p-5 hover:bg-[#F9FBE7] cursor-pointer transition-colors group flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#E8F5E9] flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {author[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm truncate">{title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="bg-[#F5F5F5] px-2 py-0.5 rounded-full font-medium">{cat}</span>
                      <span>{author}</span>
                      <span>il y a {time}</span>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground shrink-0">
                    <div className="text-center"><div className="font-bold text-foreground">{replies}</div><div>réponses</div></div>
                    <div className="text-center"><div className="font-bold text-foreground">{views}</div><div>vues</div></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Page: Auth ───────────────────────────────────────────────────────────────

function AuthPage({ setPage }: { setPage: (p: Page) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState("Citoyen");
  const roles = ["Citoyen", "Élu", "ONG", "Entreprise"];

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Leaf size={30} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold font-['Poppins'] text-foreground">Kinshasa Éco</h1>
          <p className="text-muted-foreground text-sm mt-1">Plateforme environnementale citoyenne</p>
        </div>

        <Card className="p-8">
          <div className="flex bg-[#F5F5F5] p-1 rounded-xl mb-6">
            {(["login", "register"] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cx(
                  "flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200",
                  mode === m ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m === "login" ? "Connexion" : "Créer un compte"}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            {mode === "register" && <FieldInput label="Nom complet" placeholder="Ex : Jean-Claude Mutombo" required />}
            <FieldInput label="Adresse email" type="email" placeholder="votre@email.com" required />
            <FieldInput label="Mot de passe" type="password" placeholder="••••••••" required />
            {mode === "register" && (
              <>
                <FieldInput label="Confirmer le mot de passe" type="password" placeholder="••••••••" required />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold">Votre rôle <span className="text-[#d4183d]">*</span></label>
                  <div className="grid grid-cols-2 gap-2">
                    {roles.map(r => (
                      <button
                        key={r}
                        onClick={() => setRole(r)}
                        className={cx(
                          "py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all duration-200",
                          role === r ? "border-primary bg-[#E8F5E9] text-primary" : "border-border bg-white text-foreground hover:border-primary/30"
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            {mode === "login" && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded accent-[#2E7D32]" />
                <span className="text-sm text-muted-foreground">Se souvenir de moi</span>
              </label>
            )}
            <Btn variant="primary" size="lg" className="w-full justify-center mt-1 font-bold" onClick={() => setPage("profil")}>
              {mode === "login" ? "Se connecter" : "Créer mon compte"}
            </Btn>
            {mode === "login" && (
              <button className="text-center text-sm text-[#1976D2] hover:underline">Mot de passe oublié ?</button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Page: Profil ─────────────────────────────────────────────────────────────

function ProfilPage({ setPage }: { setPage: (p: Page) => void }) {
  const signalements = [
    { title: "Dépôt sauvage — Ave Kasa-Vubu", date: "2 jan 2025", status: "en_attente" as BadgeStatus, type: "depot" as IncidentType },
    { title: "Inondation — Quartier Masina", date: "8 jan 2025", status: "en_cours" as BadgeStatus, type: "inondation" as IncidentType },
    { title: "Érosion — Route de Matadi", date: "15 déc 2024", status: "resolu" as BadgeStatus, type: "erosion" as IncidentType },
  ];
  const activites = [
    { action: "A commenté un signalement", target: "Dépôt sauvage — Ndjili", time: "il y a 2h" },
    { action: "A participé à un événement", target: "Campagne reboisement Limete", time: "il y a 3j" },
    { action: "A créé un signalement", target: "Pollution rivière Ndjili", time: "il y a 5j" },
    { action: "A répondu au forum", target: "Solutions contre dépôts à Masina", time: "il y a 1 sem" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative shrink-0">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-[#4CAF50] flex items-center justify-center text-white text-3xl font-bold font-['Poppins'] shadow-lg">
                JC
              </div>
              <label className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full border-2 border-border flex items-center justify-center cursor-pointer hover:bg-[#F5F5F5] shadow-sm">
                <input type="file" accept="image/*" className="hidden" />
                <Upload size={13} className="text-foreground" />
              </label>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold font-['Poppins'] text-foreground">Jean-Claude Mutombo</h1>
              <p className="text-muted-foreground text-sm mt-0.5">jcmutombo@gmail.com</p>
              <div className="flex items-center gap-3 mt-3 flex-wrap">
                <span className="text-xs bg-[#E8F5E9] text-primary font-semibold px-3 py-1 rounded-full">Citoyen</span>
                <span className="text-xs bg-[#E3F2FD] text-[#1976D2] font-semibold px-3 py-1 rounded-full">Commune de Ndjili</span>
              </div>
            </div>
            <Btn variant="outline" size="sm" icon={<User size={15} />}>Modifier</Btn>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-border">
            {[{ label: "Signalements", value: "3" }, { label: "Résolus", value: "1" }, { label: "Commentaires", value: "8" }, { label: "Niveau", value: "Engagé" }].map(({ label, value }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-bold text-foreground font-['Poppins']">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold font-['Poppins'] text-foreground">Mes signalements</h2>
              <Btn variant="ghost" size="sm" onClick={() => setPage("signalement")}>+ Nouveau</Btn>
            </div>
            <div className="flex flex-col gap-3">
              {signalements.map(({ title, date, status, type }) => (
                <Card key={title} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground text-sm leading-snug">{title}</h3>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <IncidentTag type={type} />
                        <span className="text-xs text-muted-foreground">{date}</span>
                      </div>
                    </div>
                    <StatusBadge status={status} />
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold font-['Poppins'] text-foreground mb-4">Historique d'activité</h2>
            <Card className="overflow-hidden">
              <div className="divide-y divide-border">
                {activites.map(({ action, target, time }) => (
                  <div key={target} className="p-4 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle size={14} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground">{action}</p>
                      <p className="text-xs text-primary font-medium mt-0.5">{target}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Design System Showcase ───────────────────────────────────────────────────

function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F5] py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold font-['Poppins'] text-foreground mb-2">Design System</h1>
          <p className="text-muted-foreground">Composants atomiques — Kinshasa Éco</p>
        </div>

        {/* Colors */}
        <Card className="p-8 mb-6">
          <h2 className="text-lg font-bold font-['Poppins'] text-foreground mb-6">Palette de couleurs</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {[
              { name: "Vert primaire", hex: "#2E7D32", cls: "bg-[#2E7D32]", dark: true },
              { name: "Vert accent", hex: "#4CAF50", cls: "bg-[#4CAF50]", dark: false },
              { name: "Vert clair", hex: "#E8F5E9", cls: "bg-[#E8F5E9]", dark: false },
              { name: "Bleu", hex: "#1976D2", cls: "bg-[#1976D2]", dark: true },
              { name: "Texte", hex: "#263238", cls: "bg-[#263238]", dark: true },
              { name: "Fond gris", hex: "#F5F5F5", cls: "bg-[#F5F5F5] border border-border", dark: false },
              { name: "Blanc", hex: "#FFFFFF", cls: "bg-white border border-border", dark: false },
            ].map(({ name, hex, cls, dark }) => (
              <div key={hex}>
                <div className={cx("w-full h-16 rounded-xl mb-2", cls)} />
                <p className="text-xs font-semibold text-foreground">{name}</p>
                <p className="text-xs text-muted-foreground font-mono">{hex}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Buttons */}
        <Card className="p-8 mb-6">
          <h2 className="text-lg font-bold font-['Poppins'] text-foreground mb-6">Boutons</h2>
          <div className="flex flex-wrap gap-4 items-center">
            <Btn variant="primary" size="lg">Primaire Large</Btn>
            <Btn variant="primary">Primaire</Btn>
            <Btn variant="primary" size="sm">Primaire Petit</Btn>
            <Btn variant="secondary">Secondaire</Btn>
            <Btn variant="outline">Contour</Btn>
            <Btn variant="ghost">Fantôme</Btn>
            <Btn variant="danger">Danger</Btn>
            <Btn variant="primary" disabled>Désactivé</Btn>
          </div>
          <div className="flex flex-wrap gap-4 items-center mt-4">
            <Btn variant="primary" icon={<AlertTriangle size={17} />}>Signaler</Btn>
            <Btn variant="secondary" icon={<MapPin size={17} />}>Voir la carte</Btn>
            <Btn variant="outline" icon={<Send size={17} />}>Envoyer</Btn>
          </div>
        </Card>

        {/* Badges + Tags */}
        <Card className="p-8 mb-6">
          <h2 className="text-lg font-bold font-['Poppins'] text-foreground mb-6">Badges de statut & Tags d'incident</h2>
          <div className="flex flex-wrap gap-3 items-center mb-4">
            <StatusBadge status="resolu" />
            <StatusBadge status="en_cours" />
            <StatusBadge status="en_attente" />
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <IncidentTag type="depot" />
            <IncidentTag type="inondation" />
            <IncidentTag type="erosion" />
            <IncidentTag type="pollution" />
          </div>
        </Card>

        {/* Form inputs */}
        <Card className="p-8 mb-6">
          <h2 className="text-lg font-bold font-['Poppins'] text-foreground mb-6">Champs de formulaire</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <FieldInput label="Nom complet" placeholder="Jean-Claude Mutombo" required />
            <FieldInput label="Adresse email" type="email" placeholder="email@exemple.cd" />
            <FieldInput label="Mot de passe" type="password" placeholder="••••••••" required />
            <FieldInput label="Commune" placeholder="Ex : Ndjili" />
          </div>
        </Card>

        {/* Cards */}
        <Card className="p-8">
          <h2 className="text-lg font-bold font-['Poppins'] text-foreground mb-6">Cards</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard value="1 500+" label="Signalements" icon={<AlertTriangle size={22} />} color="green" />
            <StatCard value="24" label="Communes" icon={<MapPin size={22} />} color="blue" />
            <StatCard value="80%" label="Résolution" icon={<CheckCircle size={22} />} color="orange" />
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("accueil");

  const navigate = (p: Page) => {
    setPage(p);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  const isMapPage = page === "carte";

  return (
    <div className={cx("bg-background font-['Inter']", isMapPage ? "h-screen overflow-hidden" : "min-h-screen")}>
      <Nav currentPage={page} setPage={navigate} />
      <div className={isMapPage ? "pt-16 h-full" : "pt-16"}>
        {page === "accueil" && <AccueilPage setPage={navigate} />}
        {page === "signalement" && <SignalementPage />}
        {page === "carte" && <CartographiePage />}
        {page === "dashboard" && <DashboardPage />}
        {page === "education" && <EducationPage />}
        {page === "collaboration" && <CollaborationPage />}
        {page === "auth" && <AuthPage setPage={navigate} />}
        {page === "profil" && <ProfilPage setPage={navigate} />}
      </div>
    </div>
  );
}
