import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, Users, Briefcase, DollarSign, Activity, 
  Plus, FileText, Search, Bell, Calendar, ChevronRight,
  PieChart as PieChartIcon, BarChart as BarChartIcon, Sparkles, UserPlus
} from "lucide-react";
import PremiumCard from "@/components/ui/PremiumCard";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeToProjects, subscribeToClients } from "@/services/firestoreService";
import { getDashboardInsights } from "@/services/geminiService";
import { useProject, CURRENCIES } from "@/context/ProjectContext";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from "recharts";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup } from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Dashboard({ setActiveTab }: { setActiveTab?: (tab: string) => void }) {
  const { formatPrice, currency, resetSelection, setCurrentProject } = useProject();
  const [projects, setProjects] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [aiInsights, setAiInsights] = useState<{ summary: string, details: string[] } | null>(null);
  const [isInsightsLoading, setIsInsightsLoading] = useState(false);
  const [isRevenueReportOpen, setIsRevenueReportOpen] = useState(false);

  useEffect(() => {
    const unsubProjects = subscribeToProjects(setProjects);
    const unsubClients = subscribeToClients(setClients);
    return () => {
      unsubProjects();
      unsubClients();
    };
  }, []);

  useEffect(() => {
    if (projects.length >= 0) {
      setIsInsightsLoading(true);
      getDashboardInsights(projects)
        .then(setAiInsights)
        .catch(console.error)
        .finally(() => setIsInsightsLoading(false));
    }
  }, [projects]);

  const totalRevenue = projects
    .filter(p => p.status !== 'cancelled' && p.status !== 'draft')
    .reduce((acc, p) => acc + (p.totalPrice || 0), 0);

  const generateRevenueData = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const data = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = months[d.getMonth()];
      
      const monthTotal = projects.reduce((acc, p) => {
        if (!p.createdAt || p.status === 'cancelled' || p.status === 'draft') return acc;
        const pDate = p.createdAt.toDate ? p.createdAt.toDate() : new Date(p.createdAt);
        if (pDate.getMonth() === d.getMonth() && pDate.getFullYear() === d.getFullYear()) {
          return acc + (p.totalPrice || 0);
        }
        return acc;
      }, 0);
      
      data.push({ name: monthName, total: monthTotal });
    }
    
    // If all totals are 0 (e.g. new user), provide some placeholder data so the chart isn't completely empty
    const hasData = data.some(d => d.total > 0);
    if (!hasData) {
      return data.map((d, index) => ({ ...d, total: [40000, 30000, 60000, 80000, 50000, 90000][index] || 0 }));
    }
    
    return data;
  };

  const dynamicRevenueData = generateRevenueData();

  const statusCounts = projects.reduce((acc, p) => {
    const status = (p.status || 'draft').toLowerCase();
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dynamicStatusData = [
    { name: "Draft", value: statusCounts['draft'] || 0, color: "#94A3B8" },
    { name: "Active", value: statusCounts['active'] || 0, color: "#3B82F6" },
    { name: "Completed", value: statusCounts['completed'] || 0, color: "#10B981" },
    { name: "Cancelled", value: statusCounts['cancelled'] || 0, color: "#EF4444" },
  ].filter(item => item.value > 0);

  // Fallback if no projects exist yet
  const displayStatusData = dynamicStatusData.length > 0 ? dynamicStatusData : [{ name: "No Projects", value: 1, color: "#ffffff20" }];

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.clientName || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats: { 
    label: string; 
    value: number; 
    icon: any; 
    trend: string; 
    isCurrency?: boolean; 
    prefix?: string; 
    suffix?: string; 
    onClick?: () => void;
  }[] = [
    { label: "Active Projects", value: projects.length, icon: Briefcase, trend: "Real-time", onClick: () => setActiveTab?.("projects") },
    { label: "Total Revenue", value: totalRevenue, icon: DollarSign, trend: "Estimated", isCurrency: true, onClick: () => setIsRevenueReportOpen(true) },
    { label: "Total Clients", value: clients.length, icon: Users, trend: "Managed", onClick: () => setActiveTab?.("clients") },
    { label: "Growth Rate", value: 24, icon: TrendingUp, trend: "Monthly", suffix: "%", onClick: () => setIsRevenueReportOpen(true) },
  ];

  return (
    <div className="min-h-screen p-8 pt-28 lg:p-12 lg:pt-28">
      {/* Top Header Bar */}
      <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Executive Overview</h1>
          <p className="text-white/60">Real-time performance metrics for Hynex Labs.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <Input 
              placeholder="Search projects, clients..." 
              className="border-white/10 bg-white/5 pl-10 text-sm focus:ring-white/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger 
              render={
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="relative border-white/10 bg-white/5"
                >
                  <Bell className="h-4 w-4" />
                  {(projects.length > 0 || clients.length > 0) && (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                  )}
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-80 border-white/10 bg-black text-white">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Recent Activity</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                {projects.slice(0, 2).map((p, i) => (
                  <DropdownMenuItem key={`p-${i}`} className="flex flex-col items-start gap-1 p-3 focus:bg-white/5">
                    <span className="font-medium">Project {p.status === 'completed' ? 'Completed' : 'Updated'}</span>
                    <span className="text-xs text-white/60">{p.name} for {p.clientName}</span>
                  </DropdownMenuItem>
                ))}
                {clients.slice(0, 1).map((c, i) => (
                  <DropdownMenuItem key={`c-${i}`} className="flex flex-col items-start gap-1 p-3 focus:bg-white/5">
                    <span className="font-medium">New Client Added</span>
                    <span className="text-xs text-white/60">{c.name} ({c.company})</span>
                  </DropdownMenuItem>
                ))}
                {projects.length === 0 && clients.length === 0 && (
                  <div className="p-4 text-center text-sm text-white/60">No recent activity</div>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog>
            <DialogTrigger 
              render={
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="border-white/10 bg-white/5"
                >
                  <Calendar className="h-4 w-4" />
                </Button>
              }
            />
            <DialogContent className="border-white/10 bg-black text-white">
              <DialogHeader>
                <DialogTitle>Upcoming Events</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                {projects.filter(p => p.status === 'active').slice(0, 3).map((p, i) => {
                  const date = new Date();
                  date.setDate(date.getDate() + (i + 1) * 2); // Fake future dates
                  const month = date.toLocaleString('default', { month: 'short' });
                  const day = date.getDate();
                  const colors = [
                    "bg-blue-500/10 text-blue-400",
                    "bg-purple-500/10 text-purple-400",
                    "bg-emerald-500/10 text-emerald-400"
                  ];
                  return (
                    <div key={p.id} className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/5 p-4">
                      <div className={`flex h-12 w-12 flex-col items-center justify-center rounded-lg ${colors[i % colors.length]}`}>
                        <span className="text-xs font-bold uppercase">{month}</span>
                        <span className="text-lg font-bold">{day}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Review: {p.name}</p>
                        <p className="text-xs text-white/60">10:00 AM - 11:00 AM • Google Meet</p>
                      </div>
                    </div>
                  );
                })}
                {projects.filter(p => p.status === 'active').length === 0 && (
                  <div className="text-center text-white/60 py-8">
                    No upcoming events. Start an active project to see milestones here.
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <PremiumCard 
            key={stat.label} 
            className={`group relative overflow-hidden ${stat.onClick ? 'cursor-pointer hover:border-white/20' : ''}`}
            onClick={stat.onClick}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-white/60 transition-colors group-hover:bg-white group-hover:text-black">
                <stat.icon className="h-5 w-5" />
              </div>
              <Badge variant="outline" className="border-white/10 text-[10px] text-white/60">
                {stat.trend}
              </Badge>
            </div>
            <p className="text-sm text-white/60">{stat.label}</p>
            <AnimatedCounter
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              formatter={stat.isCurrency ? formatPrice : undefined}
              className="text-3xl font-bold tracking-tighter"
            />
            <div className="absolute -bottom-2 -right-2 h-16 w-16 opacity-5 transition-opacity group-hover:opacity-10">
              <stat.icon className="h-full w-full" />
            </div>
          </PremiumCard>
        ))}
      </div>

      {/* Charts Section */}
      <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <PremiumCard className="lg:col-span-2">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold">Revenue Projection</h3>
              <p className="text-xs text-white/60">Monthly revenue growth analysis</p>
            </div>
            <div className="flex gap-2">
              <Badge className="bg-blue-500/10 text-blue-400">Current Year</Badge>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicRevenueData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => {
                    const config = CURRENCIES[currency];
                    const converted = value * config.rate;
                    return `${config.symbol}${Math.floor(converted/1000)}k`;
                  }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#000", border: "1px solid #ffffff10", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff" }}
                  formatter={(value: number) => [formatPrice(value), "Revenue"]}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#3B82F6" 
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </PremiumCard>

        <PremiumCard>
          <div className="mb-8">
            <h3 className="text-xl font-semibold">Project Status</h3>
            <p className="text-xs text-white/60">Distribution of current workflow</p>
          </div>
          <div className="flex h-[250px] items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={displayStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {displayStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {displayStatusData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-white/60">{item.name}</span>
                </div>
                <span className="font-mono font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </PremiumCard>
      </div>

      {/* Bottom Grid: Activity & Actions */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <PremiumCard className="lg:col-span-2">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold">Recent Activity</h3>
              <p className="text-xs text-white/60">Latest updates from your projects</p>
            </div>
            <Button 
              variant="ghost" 
              className="text-xs text-white/60 hover:text-white"
              onClick={() => setActiveTab?.("projects")}
            >
              View All <ChevronRight className="ml-1 h-3 w-3" />
            </Button>
          </div>
          <div className="space-y-6">
            {filteredProjects.length > 0 ? filteredProjects.slice(0, 5).map((project) => (
              <div key={project.id} className="group flex items-center gap-4 border-b border-white/5 pb-4 last:border-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-white/60 transition-colors group-hover:bg-white/10">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium transition-colors group-hover:text-blue-400">{project.name}</p>
                  <p className="text-xs text-white/60">{project.clientName || 'Unknown Client'}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-semibold">{formatPrice(project.totalPrice || 0)}</p>
                  <Badge className="mt-1 bg-blue-500/10 text-[10px] text-blue-400 uppercase tracking-tighter">
                    {project.status}
                  </Badge>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 rounded-full bg-white/5 p-4">
                  <Activity className="h-8 w-8 text-white/20" />
                </div>
                <p className="text-sm text-white/40">No recent activity found</p>
              </div>
            )}
          </div>
        </PremiumCard>

        <div className="space-y-8">
          <PremiumCard>
            <h3 className="mb-6 text-xl font-semibold">Quick Actions</h3>
            <div className="space-y-3">
              <Button 
                className="w-full justify-start gap-3 rounded-xl py-6 border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20" 
                variant="outline"
                onClick={() => setActiveTab?.("clients")}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                  <UserPlus className="h-4 w-4" />
                </div>
                <span className="font-medium">Manage Clients</span>
              </Button>
              <Button 
                className="w-full justify-start gap-3 rounded-xl py-6 border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20" 
                variant="outline"
                onClick={() => {
                  resetSelection();
                  setCurrentProject(null);
                  setActiveTab?.("create-manual");
                }}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                  <FileText className="h-4 w-4" />
                </div>
                <span className="font-medium">Draft Proposal</span>
              </Button>
              <Dialog open={isRevenueReportOpen} onOpenChange={setIsRevenueReportOpen}>
                <DialogTrigger 
                  render={
                    <Button 
                      className="w-full justify-start gap-3 rounded-xl py-6 border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20" 
                      variant="outline"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                        <TrendingUp className="h-4 w-4" />
                      </div>
                      <span className="font-medium">Revenue Report</span>
                    </Button>
                  }
                />
                <DialogContent className="max-w-3xl border-white/10 bg-black text-white">
                  <DialogHeader>
                    <DialogTitle>Detailed Revenue Report</DialogTitle>
                  </DialogHeader>
                  <div className="h-[400px] w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dynamicRevenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${CURRENCIES[currency].symbol}${Math.floor((v * CURRENCIES[currency].rate)/1000)}k`} />
                        <Tooltip 
                          cursor={{ fill: '#ffffff10' }}
                          contentStyle={{ backgroundColor: "#000", border: "1px solid #ffffff10", borderRadius: "8px" }} 
                          itemStyle={{ color: "#fff" }}
                          formatter={(value: number) => [formatPrice(value), "Revenue"]}
                        />
                        <Bar dataKey="total" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={48} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </PremiumCard>

          <PremiumCard className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-blue-500/20">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
              <Sparkles className={`h-5 w-5 text-blue-400 ${isInsightsLoading ? 'animate-pulse' : ''}`} />
            </div>
            <h4 className="mb-2 font-semibold">AI Insights</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              {isInsightsLoading 
                ? "Analyzing your project history..." 
                : (aiInsights?.summary || "Start building projects to receive AI-powered business insights.")}
            </p>
            <Dialog>
              <DialogTrigger 
                render={
                  <Button 
                    className="mt-4 w-full bg-white text-black hover:bg-white/90" 
                    size="sm"
                    disabled={isInsightsLoading || !aiInsights}
                  >
                    View Strategy
                  </Button>
                }
              />
              <DialogContent className="border-white/10 bg-black text-white">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-400" />
                    AI Strategy Recommendation
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4 text-sm text-white/80">
                  <p>{aiInsights?.summary}</p>
                  <ul className="list-inside list-disc space-y-2 text-white/60">
                    {aiInsights?.details.map((detail, idx) => (
                      <li key={idx}>{detail}</li>
                    ))}
                  </ul>
                  <Button className="w-full mt-4" onClick={() => setActiveTab?.("create-manual")}>
                    Start New Project
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </PremiumCard>
        </div>
      </div>
    </div>
  );
}

