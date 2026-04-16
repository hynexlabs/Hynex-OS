import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Briefcase, Search, Filter, MoreVertical, FileText, Trash2, CheckCircle, Clock, Edit2 } from "lucide-react";
import PremiumCard from "@/components/ui/PremiumCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { subscribeToProjects, deleteProject, updateProject } from "@/services/firestoreService";
import { useProject } from "@/context/ProjectContext";
import { toast } from "sonner";

export default function Projects({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const [projects, setProjects] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [clientFilter, setClientFilter] = useState<string | null>(null);
  const [renamingProject, setRenamingProject] = useState<any | null>(null);
  const [newProjectName, setNewProjectName] = useState("");
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [editingRevenueProject, setEditingRevenueProject] = useState<any | null>(null);
  const [newRevenue, setNewRevenue] = useState<string>("");
  const { formatPrice, setCurrentProject, setSelection } = useProject();

  // Get unique clients for the filter dropdown
  const uniqueClients = Array.from(new Set(projects.map(p => p.clientName).filter(Boolean)));

  useEffect(() => {
    const unsubscribe = subscribeToProjects((data) => {
      // Sort by newest first
      const sorted = data.sort((a, b) => {
        const dateA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const dateB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return dateB - dateA;
      });
      setProjects(sorted);
    });
    return () => unsubscribe();
  }, []);

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    try {
      await deleteProject(projectToDelete);
      toast.success("Project deleted successfully");
    } catch (error) {
      toast.error("Failed to delete project");
    } finally {
      setProjectToDelete(null);
    }
  };

  const handleDelete = (id: string) => {
    setProjectToDelete(id);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateProject(id, { status: newStatus });
      toast.success(`Project marked as ${newStatus}`);
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleEditRevenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRevenueProject) return;
    
    const parsedRevenue = parseFloat(newRevenue.replace(/[^0-9.]/g, ''));
    if (isNaN(parsedRevenue) || parsedRevenue < 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    try {
      await updateProject(editingRevenueProject.id, { totalPrice: parsedRevenue });
      toast.success("Project revenue updated successfully");
      setEditingRevenueProject(null);
      setNewRevenue("");
    } catch (error) {
      toast.error("Failed to update revenue");
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingProject || !newProjectName.trim()) return;
    
    try {
      await updateProject(renamingProject.id, { name: newProjectName.trim() });
      toast.success("Project renamed successfully");
      setRenamingProject(null);
      setNewProjectName("");
    } catch (error) {
      toast.error("Failed to rename project");
    }
  };

  const handleViewInvoice = (project: any) => {
    setCurrentProject(project);
    setActiveTab("invoice");
  };

  const handleEditProject = (project: any) => {
    setCurrentProject(project);
    if (project.selections) {
      setSelection(project.selections);
    }
    setActiveTab("create-manual");
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (p.clientName || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter ? p.status === statusFilter : true;
    const matchesClient = clientFilter ? p.clientName === clientFilter : true;
    return matchesSearch && matchesStatus && matchesClient;
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-white/10 text-white/60 border-white/10'; // draft
    }
  };

  return (
    <div className="min-h-screen p-8 pt-28 lg:p-12 lg:pt-28">
      <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Projects</h1>
          <p className="text-white/60">Manage your ongoing and completed projects.</p>
        </div>
        
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <Input 
              placeholder="Search projects..." 
              className="border-white/10 bg-white/5 pl-10 text-sm focus:ring-white/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger 
              render={
                <Button variant="outline" className="gap-2 border-white/10 bg-white/5">
                  <Filter className="h-4 w-4" />
                  {clientFilter ? clientFilter : "All Clients"}
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48 border-white/10 bg-black text-white">
              <DropdownMenuItem onClick={() => setClientFilter(null)} className="cursor-pointer hover:bg-white/10">All Clients</DropdownMenuItem>
              {uniqueClients.map((clientName: any) => (
                <DropdownMenuItem key={clientName} onClick={() => setClientFilter(clientName)} className="cursor-pointer hover:bg-white/10">
                  {clientName}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger 
              render={
                <Button variant="outline" className="gap-2 border-white/10 bg-white/5">
                  <Filter className="h-4 w-4" />
                  {statusFilter ? statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1) : "All Status"}
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48 border-white/10 bg-black text-white">
              <DropdownMenuItem onClick={() => setStatusFilter(null)} className="cursor-pointer hover:bg-white/10">All Status</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("draft")} className="cursor-pointer hover:bg-white/10">Draft</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("active")} className="cursor-pointer hover:bg-white/10">Active</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("completed")} className="cursor-pointer hover:bg-white/10">Completed</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("cancelled")} className="cursor-pointer hover:bg-white/10">Cancelled</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={() => setActiveTab("create-manual")} className="gap-2 rounded-xl">
            <Briefcase className="h-4 w-4" />
            New Project
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {filteredProjects.length > 0 ? filteredProjects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.05 }}
            >
              <PremiumCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-white/60">
                    <Briefcase className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{project.name}</h3>
                    <p className="text-sm text-white/60">{project.clientName || 'Unknown Client'}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                  <div className="text-left sm:text-right">
                    <p className="text-xs uppercase tracking-widest text-white/40">Value</p>
                    <p className="font-mono text-lg font-medium">{formatPrice(project.totalPrice || 0)}</p>
                  </div>
                  
                  <div className="text-left sm:text-right">
                    <p className="text-xs uppercase tracking-widest text-white/40 mb-1">Status</p>
                    <Badge className={`border uppercase tracking-widest text-[10px] ${getStatusColor(project.status)}`}>
                      {project.status}
                    </Badge>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger 
                      render={
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-white/60 hover:text-white hover:bg-white/10">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end" className="w-48 border-white/10 bg-black text-white">
                      <DropdownMenuItem onClick={() => handleViewInvoice(project)} className="cursor-pointer hover:bg-white/10">
                        <FileText className="mr-2 h-4 w-4" /> View Invoice
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEditProject(project)} className="cursor-pointer hover:bg-white/10">
                        <Edit2 className="mr-2 h-4 w-4" /> Edit Project
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setRenamingProject(project); setNewProjectName(project.name); }} className="cursor-pointer hover:bg-white/10">
                        <Edit2 className="mr-2 h-4 w-4" /> Rename Project
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setEditingRevenueProject(project); setNewRevenue(project.totalPrice?.toString() || "0"); }} className="cursor-pointer hover:bg-white/10">
                        <Edit2 className="mr-2 h-4 w-4" /> Edit Revenue
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <DropdownMenuItem onClick={() => handleStatusChange(project.id, "active")} className="cursor-pointer hover:bg-white/10 text-blue-400">
                        <Clock className="mr-2 h-4 w-4" /> Mark as Active
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange(project.id, "completed")} className="cursor-pointer hover:bg-white/10 text-emerald-400">
                        <CheckCircle className="mr-2 h-4 w-4" /> Mark as Completed
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <DropdownMenuItem onClick={() => handleDelete(project.id)} className="cursor-pointer hover:bg-red-500/10 text-red-500 focus:bg-red-500/10 focus:text-red-500">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete Project
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </PremiumCard>
            </motion.div>
          )) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 rounded-full bg-white/5 p-6">
                <Briefcase className="h-10 w-10 text-white/20" />
              </div>
              <h3 className="text-xl font-semibold">No projects found</h3>
              <p className="mt-2 text-white/40">Create a new project or adjust your search filters.</p>
              <Button onClick={() => setActiveTab("create-manual")} className="mt-6 gap-2 rounded-xl">
                <Briefcase className="h-4 w-4" />
                Create First Project
              </Button>
            </div>
          )}
        </AnimatePresence>
      </div>

      <Dialog open={!!renamingProject} onOpenChange={(open) => !open && setRenamingProject(null)}>
        <DialogContent className="border-white/10 bg-black text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Rename Project</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRename} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                className="border-white/10 bg-white/5"
                placeholder="Enter new project name"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenamingProject(null)} className="border-white/10 bg-white/5">
                Cancel
              </Button>
              <Button type="submit" className="bg-white text-black hover:bg-white/90">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingRevenueProject} onOpenChange={(open) => !open && setEditingRevenueProject(null)}>
        <DialogContent className="border-white/10 bg-black text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Project Revenue</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditRevenue} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="revenue">Total Revenue Amount</Label>
              <Input
                id="revenue"
                type="number"
                value={newRevenue}
                onChange={(e) => setNewRevenue(e.target.value)}
                className="border-white/10 bg-white/5"
                placeholder="Enter new revenue amount"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingRevenueProject(null)} className="border-white/10 bg-white/5">
                Cancel
              </Button>
              <Button type="submit" className="bg-white text-black hover:bg-white/90">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!projectToDelete} onOpenChange={(open) => !open && setProjectToDelete(null)}>
        <DialogContent className="border-white/10 bg-black text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-white/80">
            Are you sure you want to delete this project? This action cannot be undone.
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setProjectToDelete(null)} className="border-white/10 bg-white/5">
              Cancel
            </Button>
            <Button type="button" onClick={confirmDelete} className="bg-red-500 text-white hover:bg-red-600">
              Delete Project
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
