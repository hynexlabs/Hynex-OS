import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, ChevronRight, Layers, Cpu, Palette, Plus, Trash2, ReceiptText, Sparkles, User } from "lucide-react";
import PremiumCard from "@/components/ui/PremiumCard";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import { useProject } from "@/context/ProjectContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { getSmartSuggestions } from "@/services/geminiService";
import { saveProject, subscribeToClients, saveClient, updateProject } from "@/services/firestoreService";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const CATEGORIES = [
  {
    id: "pages",
    label: "Pages",
    icon: Layers,
    options: ["Landing Page", "About Us", "Services", "Contact", "Blog", "Portfolio", "Dashboard"],
  },
  {
    id: "features",
    label: "Features",
    icon: Cpu,
    options: [
      "Authentication", 
      "Payments", 
      "Search", 
      "CMS", 
      "Real-time Chat", 
      "Analytics",
      "Project Estimation",
      "Invoice Generation",
      "Client Management",
      "Dashboard Insights",
      "Currency Switcher",
      "Search Functionality"
    ],
  },
  {
    id: "addons",
    label: "Add-ons",
    icon: Plus,
    options: ["SEO Optimization", "Copywriting", "Maintenance (1yr)", "Custom Illustrations", "Refine UI/UX"],
  },
];

export default function ManualBuilder({ onGenerateInvoice }: { onGenerateInvoice: () => void }) {
  const { selection, setSelection, totalPrice, formatPrice, currentProject, setCurrentProject } = useProject();
  const [activeCategory, setActiveCategory] = useState("pages");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", email: "", company: "" });

  useEffect(() => {
    const unsubscribe = subscribeToClients((data) => {
      setClients(data);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentProject && currentProject.clientId && clients.length > 0) {
      const client = clients.find(c => c.id === currentProject.clientId);
      if (client) setSelectedClient(client);
    } else if (!currentProject) {
      setSelectedClient(null);
    }
  }, [currentProject, clients]);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const clientData = { ...newClient, status: "Active", projects: 0 };
      const id = await saveClient(clientData);
      setSelectedClient({ id, ...clientData });
      setNewClient({ name: "", email: "", company: "" });
      setIsAddingClient(false);
      toast.success("Client added successfully");
    } catch (error) {
      toast.error("Failed to add client");
    }
  };

  const [projectName, setProjectName] = useState(currentProject?.name || "");

  useEffect(() => {
    if (currentProject?.name) {
      setProjectName(currentProject.name);
    } else if (selectedClient) {
      setProjectName(`Project for ${selectedClient.name}`);
    }
  }, [currentProject, selectedClient]);

  const handleGenerateInvoice = async () => {
    if (!selectedClient) {
      toast.error("Please select a client first");
      return;
    }

    setIsSaving(true);
    try {
      const projectData = {
        name: projectName || `Project for ${selectedClient.name}`,
        clientId: selectedClient.id,
        clientName: selectedClient.name,
        clientCompany: selectedClient.company,
        clientEmail: selectedClient.email,
        totalPrice,
        selections: selection,
        status: currentProject?.status || "draft"
      };
      
      if (currentProject?.id) {
        await updateProject(currentProject.id, projectData);
        setCurrentProject({ ...projectData, id: currentProject.id });
        toast.success("Project updated and invoice generated");
      } else {
        const newId = await saveProject(projectData);
        setCurrentProject({ ...projectData, id: newId });
        toast.success("Project saved and invoice generated");
      }
      
      onGenerateInvoice();
    } catch (error) {
      toast.error("Failed to save project");
    } finally {
      setIsSaving(false);
    }
  };

  const fetchSuggestions = async () => {
    setIsSuggesting(true);
    try {
      const res = await getSmartSuggestions(selection);
      setSuggestions(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSuggesting(false);
    }
  };

  const toggleOption = (category: string, option: string) => {
    setSelection((prev) => {
      const current = prev[category as keyof typeof prev] as string[];
      const exists = current.includes(option);
      return {
        ...prev,
        [category]: exists ? current.filter((o) => o !== option) : [...current, option],
      };
    });
  };

  return (
    <div className="flex h-screen overflow-hidden pt-20">
      {/* Sidebar Selection */}
      <div className="flex w-80 flex-col border-r border-white/10 bg-black/40 p-6">
        <h2 className="mb-8 text-2xl font-bold tracking-tight">Project Builder</h2>
        <div className="flex flex-col gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all ${
                activeCategory === cat.id ? "bg-white text-black" : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <cat.icon className="h-5 w-5" />
              <span className="font-medium">{cat.label}</span>
              <Badge variant="outline" className="ml-auto border-white/10 text-[10px] text-white/60">
                {(selection[cat.id as keyof typeof selection] as string[]).length}
              </Badge>
            </button>
          ))}
        </div>

        <div className="mt-auto space-y-4">
          <PremiumCard hover={false} className="border-white/5 bg-white/5 p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/20">AI Suggestions</p>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={fetchSuggestions}
                disabled={isSuggesting}
                className="h-6 w-6 rounded-full hover:bg-white/10"
              >
                <Sparkles className={`h-3 w-3 ${isSuggesting ? 'animate-pulse' : ''}`} />
              </Button>
            </div>
            <div className="space-y-2">
              {suggestions.length > 0 ? (
                suggestions.map((s, i) => (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i}
                    className="rounded-lg bg-white/5 p-2 text-[10px] text-white/60"
                  >
                    {s}
                  </motion.div>
                ))
              ) : (
                <p className="text-[10px] italic text-white/20">Click sparkles for AI insights</p>
              )}
            </div>
          </PremiumCard>

          <PremiumCard hover={false} className="border-white/5 bg-white/5 p-4">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-white/20">Project Details</p>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-[10px] text-white/60">Project Name</Label>
                <Input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Enter project name"
                  className="h-8 border-white/10 bg-white/5 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-white/60">Client</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger 
                    render={
                      <Button variant="outline" className="w-full justify-start gap-2 border-white/10 bg-white/5 text-xs h-8">
                        <User className="h-3 w-3 opacity-40" />
                        {selectedClient ? selectedClient.name : "Select Client"}
                      </Button>
                    }
                  />
                  <DropdownMenuContent className="w-64 border-white/10 bg-black text-white">
                    {clients.length > 0 ? clients.map(client => (
                      <DropdownMenuItem 
                        key={client.id} 
                        onClick={() => setSelectedClient(client)}
                        className="cursor-pointer hover:bg-white/10"
                      >
                        {client.name} ({client.company})
                      </DropdownMenuItem>
                    )) : (
                      <DropdownMenuItem disabled className="text-white/20">No clients found</DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem 
                      onClick={() => setIsAddingClient(true)}
                      className="cursor-pointer text-blue-400 focus:bg-blue-500/10 focus:text-blue-400"
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add New Client
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </PremiumCard>

          <Dialog open={isAddingClient} onOpenChange={setIsAddingClient}>
            <DialogContent className="border-white/10 bg-black text-white">
              <DialogHeader>
                <DialogTitle>Add New Client</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddClient} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    required
                    value={newClient.name}
                    onChange={e => setNewClient({...newClient, name: e.target.value})}
                    className="border-white/10 bg-white/5" 
                    placeholder="John Doe" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input 
                    required
                    type="email"
                    value={newClient.email}
                    onChange={e => setNewClient({...newClient, email: e.target.value})}
                    className="border-white/10 bg-white/5" 
                    placeholder="john@example.com" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Company</Label>
                  <Input 
                    required
                    value={newClient.company}
                    onChange={e => setNewClient({...newClient, company: e.target.value})}
                    className="border-white/10 bg-white/5" 
                    placeholder="Acme Inc" 
                  />
                </div>
                <Button type="submit" className="w-full rounded-xl">Create Client</Button>
              </form>
            </DialogContent>
          </Dialog>

          <PremiumCard hover={false} className="border-white/5 bg-white/5 p-4">
            <p className="mb-1 text-xs uppercase tracking-widest text-white/60">Estimated Total</p>
            <AnimatedCounter
              value={totalPrice}
              formatter={formatPrice}
              className="text-3xl font-bold tracking-tighter"
            />
            <Button 
              onClick={handleGenerateInvoice} 
              disabled={isSaving}
              className="mt-4 w-full gap-2 rounded-xl bg-white text-black hover:bg-white/90"
            >
              <ReceiptText className="h-4 w-4" />
              {isSaving ? "Saving..." : (currentProject?.id ? "Update Project & Invoice" : "Generate Invoice")}
            </Button>
          </PremiumCard>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden p-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {CATEGORIES.find((c) => c.id === activeCategory)?.options.map((option) => {
              const isSelected = (selection[activeCategory as keyof typeof selection] as string[]).includes(option);
              return (
                <PremiumCard
                  key={option}
                  onClick={() => toggleOption(activeCategory, option)}
                  className={`cursor-pointer border-white/10 transition-all duration-500 ${
                    isSelected ? "border-white/40 bg-white/10 ring-1 ring-white/20" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <h4 className="text-lg font-medium">{option}</h4>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black"
                      >
                        <Check className="h-4 w-4" />
                      </motion.div>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-white/60">Premium implementation with custom logic.</p>
                </PremiumCard>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Right Summary Panel */}
      <div className="w-80 border-l border-white/10 bg-black/20 p-6">
        <h3 className="mb-6 text-sm font-semibold uppercase tracking-widest text-white/40">Summary</h3>
        <ScrollArea className="h-[calc(100vh-250px)]">
          <div className="space-y-6">
            {CATEGORIES.map((cat) => {
              const selected = selection[cat.id as keyof typeof selection] as string[];
              if (selected.length === 0) return null;
              return (
                <div key={cat.id}>
                  <p className="mb-3 text-xs font-medium text-white/20">{cat.label}</p>
                  <div className="flex flex-wrap gap-2">
                    {selected.map((item) => (
                      <Badge
                        key={item}
                        variant="secondary"
                        className="bg-white/5 text-white/60 hover:bg-white/10"
                      >
                        {item}
                        <button
                          onClick={() => toggleOption(cat.id, item)}
                          className="ml-2 hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
