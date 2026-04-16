import * as React from "react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Plus, Mail, Building2, MoreHorizontal, ExternalLink, X, Trash2, Edit2 } from "lucide-react";
import PremiumCard from "@/components/ui/PremiumCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { saveClient, subscribeToClients, subscribeToProjects, deleteClient, updateClient } from "@/services/firestoreService";
import { toast } from "sonner";
import { useProject } from "@/context/ProjectContext";

export default function Clients({ setActiveTab }: { setActiveTab?: (tab: string) => void }) {
  const [search, setSearch] = useState("");
  const [clients, setClients] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);
  const [newClient, setNewClient] = useState({ name: "", email: "", company: "" });
  const { formatPrice } = useProject();

  useEffect(() => {
    const unsubscribeClients = subscribeToClients((data) => {
      setClients(data);
    });
    const unsubscribeProjects = subscribeToProjects((data) => {
      setProjects(data);
    });
    return () => {
      unsubscribeClients();
      unsubscribeProjects();
    };
  }, []);

  const confirmDelete = async () => {
    if (!clientToDelete) return;
    try {
      await deleteClient(clientToDelete);
      toast.success("Client deleted successfully");
    } catch (error) {
      toast.error("Failed to delete client");
    } finally {
      setClientToDelete(null);
    }
  };

  const handleDeleteClient = (id: string) => {
    setClientToDelete(id);
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name.trim() || !newClient.email.trim() || !newClient.company.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newClient.email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    try {
      await saveClient({ ...newClient, status: "Active", projects: 0 });
      setNewClient({ name: "", email: "", company: "" });
      setIsAdding(false);
      toast.success("Client added successfully");
    } catch (error) {
      toast.error("Failed to add client");
    }
  };

  const handleEditClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    if (!editingClient.name.trim() || !editingClient.email.trim() || !editingClient.company.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editingClient.email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    try {
      await updateClient(editingClient.id, {
        name: editingClient.name,
        email: editingClient.email,
        company: editingClient.company,
      });
      setIsEditing(false);
      setEditingClient(null);
      toast.success("Client updated successfully");
    } catch (error) {
      toast.error("Failed to update client");
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen p-8 pt-28 lg:p-12 lg:pt-28">
      <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Client Directory</h1>
          <p className="text-white/60">Manage your relationships and project history.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-8 rounded-2xl border border-white/10 bg-white/5 px-6 py-3">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest text-white/40">Total</p>
              <p className="text-xl font-bold">{clients.length}</p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest text-white/40">Active</p>
              <p className="text-xl font-bold text-green-400">{clients.filter(c => c.status === "Active").length}</p>
            </div>
          </div>
          <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger render={<Button className="h-12 gap-2 rounded-xl px-6" />}>
              <Plus className="h-4 w-4" />
              Add Client
            </DialogTrigger>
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
        </div>
      </div>

      <div className="mb-8 flex max-w-md items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-1">
        <Search className="h-4 w-4 text-white/40" />
        <input
          type="text"
          placeholder="Search clients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-white/40"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredClients.length > 0 ? filteredClients.map((client) => (
          <PremiumCard key={client.id} className="group cursor-pointer">
            <div className="mb-6 flex items-start justify-between">
              <div className="h-12 w-12 rounded-2xl bg-white/5 p-3 text-white/60 group-hover:bg-white group-hover:text-black transition-colors">
                <Building2 className="h-full w-full" />
              </div>
              <Badge variant="outline" className={client.status === "Active" ? "border-green-500/20 text-green-400" : "border-white/10 text-white/40"}>
                {client.status}
              </Badge>
            </div>
            
            <h3 className="text-xl font-semibold">{client.name}</h3>
            <p className="mb-6 text-sm text-white/60">{client.company}</p>

            <div className="space-y-3 border-t border-white/5 pt-6">
              <div className="flex items-center gap-3 text-sm text-white/80">
                <Mail className="h-4 w-4 opacity-60" />
                {client.email}
              </div>
              <div className="flex items-center gap-3 text-sm text-white/80">
                <ExternalLink className="h-4 w-4 opacity-60" />
                {projects.filter(p => p.clientId === client.id).length} Projects
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <Dialog>
                <DialogTrigger 
                  render={
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-lg border-white/5 bg-white/5 text-xs"
                    />
                  }
                >
                  View History
                </DialogTrigger>
                <DialogContent className="max-w-2xl border-white/10 bg-black text-white">
                  <DialogHeader>
                    <DialogTitle>{client.name} - Project History</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    {projects.filter(p => p.clientId === client.id).length > 0 ? (
                      projects.filter(p => p.clientId === client.id).map(p => (
                        <div key={p.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 p-4">
                          <div>
                            <p className="font-medium">{p.name}</p>
                            <p className="text-xs text-white/60">
                              {p.createdAt ? (p.createdAt.toDate ? new Date(p.createdAt.toDate()).toLocaleDateString() : new Date(p.createdAt).toLocaleDateString()) : 'Unknown Date'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-sm font-semibold">{formatPrice(p.totalPrice || 0)}</p>
                            <Badge className="mt-1 bg-blue-500/10 text-[10px] text-blue-400 uppercase tracking-tighter">
                              {p.status}
                            </Badge>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-center text-white/40">
                        <p>No projects found for this client.</p>
                        {setActiveTab && (
                          <Button 
                            variant="outline" 
                            className="mt-4 border-white/10 bg-white/5"
                            onClick={() => setActiveTab("create-manual")}
                          >
                            Create Project
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>

              <DropdownMenu>
                <DropdownMenuTrigger 
                  render={
                    <Button 
                      variant="outline" 
                      className="rounded-lg border-white/5 bg-white/5 px-3"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-48 border-white/10 bg-black text-white">
                  <DropdownMenuItem 
                    className="flex cursor-pointer items-center gap-2 focus:bg-white/10" 
                    onClick={() => {
                      setEditingClient(client);
                      setIsEditing(true);
                    }}
                  >
                    <Edit2 className="h-4 w-4" /> Edit Client
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="flex cursor-pointer items-center gap-2 text-red-500 focus:bg-red-500/10 focus:text-red-500"
                    onClick={() => handleDeleteClient(client.id)}
                  >
                    <Trash2 className="h-4 w-4" /> Delete Client
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </PremiumCard>
        )) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-white/20">
            <Building2 className="mb-4 h-12 w-12 opacity-20" />
            <p>No clients found. Add your first client to get started.</p>
          </div>
        )}
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="border-white/10 bg-black text-white">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
          </DialogHeader>
          {editingClient && (
            <form onSubmit={handleEditClient} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input 
                  required
                  value={editingClient.name}
                  onChange={e => setEditingClient({...editingClient, name: e.target.value})}
                  className="border-white/10 bg-white/5" 
                />
              </div>
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input 
                  required
                  type="email"
                  value={editingClient.email}
                  onChange={e => setEditingClient({...editingClient, email: e.target.value})}
                  className="border-white/10 bg-white/5" 
                />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Input 
                  required
                  value={editingClient.company}
                  onChange={e => setEditingClient({...editingClient, company: e.target.value})}
                  className="border-white/10 bg-white/5" 
                />
              </div>
              <Button type="submit" className="w-full rounded-xl">Save Changes</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!clientToDelete} onOpenChange={(open) => !open && setClientToDelete(null)}>
        <DialogContent className="border-white/10 bg-black text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Client</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-white/80">
            Are you sure you want to delete this client? This action cannot be undone and will not delete their associated projects.
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setClientToDelete(null)} className="border-white/10 bg-white/5">
              Cancel
            </Button>
            <Button type="button" onClick={confirmDelete} className="bg-red-500 text-white hover:bg-red-600">
              Delete Client
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
