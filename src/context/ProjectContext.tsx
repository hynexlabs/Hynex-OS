import React, { createContext, useContext, useState, ReactNode } from "react";

export interface ProjectSelection {
  pages: string[];
  features: string[];
  designMultiplier: number;
  addons: string[];
}

export interface CurrentProject {
  id?: string;
  name: string;
  clientId: string;
  clientName: string;
  clientCompany?: string;
  clientEmail?: string;
  totalPrice: number;
  selections: ProjectSelection;
  status: string;
  createdAt?: any;
}

export type CurrencyCode = "INR" | "USD" | "EUR";

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number; // Rate relative to INR
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: "INR", symbol: "₹", rate: 1, locale: "en-IN" },
  USD: { code: "USD", symbol: "$", rate: 0.012, locale: "en-US" },
  EUR: { code: "EUR", symbol: "€", rate: 0.011, locale: "en-IE" },
};

interface ProjectContextType {
  selection: ProjectSelection;
  setSelection: React.Dispatch<React.SetStateAction<ProjectSelection>>;
  totalPrice: number;
  resetSelection: () => void;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amount: number) => string;
  currentProject: CurrentProject | null;
  setCurrentProject: React.Dispatch<React.SetStateAction<CurrentProject | null>>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const BASE_PRICES: Record<string, number> = {
  // Pages
  "Landing Page": 80000, // ~$960 USD
  "About Us": 40000,     // ~$480 USD
  "Services": 50000,     // ~$600 USD
  "Contact": 25000,      // ~$300 USD
  "Blog": 100000,        // ~$1200 USD
  "Portfolio": 75000,    // ~$900 USD
  "Dashboard": 250000,   // ~$3000 USD
  // Features
  "Authentication": 75000, // ~$900 USD
  "Payments": 150000,      // ~$1800 USD
  "Search": 35000,         // ~$420 USD
  "CMS": 200000,           // ~$2400 USD
  "Real-time Chat": 150000,// ~$1800 USD
  "Analytics": 50000,      // ~$600 USD
  "Project Estimation": 80000, // ~$960 USD
  "Invoice Generation": 60000, // ~$720 USD
  "Client Management": 120000, // ~$1440 USD
  "Dashboard Insights": 100000, // ~$1200 USD
  "Currency Switcher": 30000, // ~$360 USD
  "Search Functionality": 40000, // ~$480 USD
  // Add-ons
  "SEO Optimization": 50000,     // ~$600 USD
  "Copywriting": 80000,          // ~$960 USD
  "Maintenance (1yr)": 120000,   // ~$1440 USD
  "Custom Illustrations": 75000, // ~$900 USD
  "Refine UI/UX": 150000,        // ~$1800 USD
};

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem("hynex_currency");
    return (saved as CurrencyCode) || "INR";
  });

  const [selection, setSelection] = useState<ProjectSelection>({
    pages: [],
    features: [],
    designMultiplier: 1,
    addons: [],
  });

  const [currentProject, setCurrentProject] = useState<CurrentProject | null>(null);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    localStorage.setItem("hynex_currency", code);
  };

  const formatPrice = (amount: number) => {
    const config = CURRENCIES[currency];
    const converted = amount * config.rate;
    return new Intl.NumberFormat(config.locale, {
      style: "currency",
      currency: config.code,
      maximumFractionDigits: 0,
    }).format(converted);
  };

  const calculateTotal = () => {
    let total = 0;
    selection.pages.forEach(p => total += (BASE_PRICES[p] || 0));
    selection.features.forEach(f => total += (BASE_PRICES[f] || 0));
    selection.addons.forEach(a => total += (BASE_PRICES[a] || 0));
    return total * selection.designMultiplier;
  };

  const resetSelection = () => {
    setSelection({
      pages: [],
      features: [],
      designMultiplier: 1,
      addons: [],
    });
  };

  return (
    <ProjectContext.Provider value={{ 
      selection, 
      setSelection, 
      totalPrice: calculateTotal(), 
      resetSelection,
      currency,
      setCurrency,
      formatPrice,
      currentProject,
      setCurrentProject
    }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error("useProject must be used within ProjectProvider");
  return context;
}
