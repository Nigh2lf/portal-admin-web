export type NavIcon =
  | "dashboard" | "users" | "shield" | "globe" | "image" | "megaphone" | "layout" | "map" | "building" | "pin"
  | "briefcase" | "creditcard" | "plug" | "home" | "tag" | "sparkles" | "ban" | "inbox" | "mail" | "search"
  | "handshake" | "lightbulb" | "newspaper" | "download" | "clock" | "refresh" | "send" | "phone" | "shieldalert" | "chart" | "settings";

export interface ItemNav {
  label: string;
  href: string;
  /** `view_name` do backend; o item só aparece se a sessão tiver READ nele. */
  viewName: string;
  icon: NavIcon;
}

export interface NavGroup {
  title: string;
  items: ItemNav[];
}

export const NAV: NavGroup[] = [
  {
    title: "Acesso",
    items: [
      { label: "Usuários", href: "/usuarios", viewName: "user", icon: "users" },
      { label: "Perfis de acesso", href: "/perfis", viewName: "profile", icon: "shield" },
    ],
  },
  {
    title: "Portais",
    items: [
      { label: "Portais", href: "/portais", viewName: "portal", icon: "globe" },
      { label: "Menus do site", href: "/menus", viewName: "portal_menu_item", icon: "layout" },
      { label: "Banners do hero", href: "/banners", viewName: "banner", icon: "image" },
      { label: "Espaços publicitários", href: "/espacos-publicitarios", viewName: "ad_placement", icon: "layout" },
      { label: "Anúncios", href: "/anuncios", viewName: "ad", icon: "megaphone" },
    ],
  },
  {
    title: "Localização",
    items: [
      { label: "Estados", href: "/estados", viewName: "state", icon: "map" },
      { label: "Cidades", href: "/cidades", viewName: "city", icon: "building" },
      { label: "Bairros", href: "/bairros", viewName: "neighborhood", icon: "pin" },
    ],
  },
  {
    title: "Anunciantes",
    items: [
      { label: "Anunciantes", href: "/anunciantes", viewName: "advertiser", icon: "briefcase" },
      { label: "Estatísticas", href: "/estatisticas", viewName: "advertiser_stats", icon: "chart" },
      { label: "Planos", href: "/planos", viewName: "plan", icon: "creditcard" },
      { label: "Integradores", href: "/integradores", viewName: "integrator", icon: "plug" },
    ],
  },
  {
    title: "Imóveis",
    items: [
      { label: "Imóveis", href: "/imoveis", viewName: "property", icon: "home" },
      { label: "Acessos aos imóveis", href: "/acessos", viewName: "property_view_stats", icon: "chart" },
      { label: "Tipos de imóvel", href: "/tipos-de-imovel", viewName: "property_type", icon: "tag" },
      { label: "Características", href: "/caracteristicas", viewName: "feature", icon: "sparkles" },
      { label: "Imóveis rejeitados", href: "/imoveis-rejeitados", viewName: "rejected_property", icon: "ban" },
    ],
  },
  {
    title: "Leads",
    items: [
      { label: "Mensagens de imóveis", href: "/mensagens", viewName: "property_inquiry", icon: "inbox" },
      { label: "Contatos do site", href: "/contatos", viewName: "contact_message", icon: "mail" },
      { label: "Encomendas", href: "/encomendas", viewName: "property_request", icon: "search" },
      { label: "Leads de anunciantes", href: "/leads-anunciantes", viewName: "advertiser_lead", icon: "handshake" },
      { label: "Cliques de contato", href: "/cliques-contato", viewName: "property_contact_click", icon: "phone" },
      { label: "Disparos", href: "/disparos", viewName: "dispatch", icon: "send" },
      { label: "Tentativas barradas", href: "/tentativas-barradas", viewName: "rejected_submission", icon: "shieldalert" },
      { label: "Remetentes bloqueados", href: "/bloqueios", viewName: "blocked_sender", icon: "ban" },
    ],
  },
  {
    title: "Conteúdo",
    items: [
      { label: "Dicas", href: "/dicas", viewName: "tip", icon: "lightbulb" },
      { label: "Blog", href: "/blog", viewName: "blog_post", icon: "newspaper" },
    ],
  },
  {
    title: "Operação",
    items: [
      { label: "Importações XML", href: "/importacoes", viewName: "xml_import_run", icon: "download" },
      { label: "Tarefas agendadas", href: "/tarefas", viewName: "scheduled_task_run", icon: "clock" },
      { label: "Cache do site", href: "/cache", viewName: "public_cache", icon: "refresh" },
      { label: "Configurações gerais", href: "/configuracoes", viewName: "general_settings", icon: "settings" },
    ],
  },
];
