import * as React from "react";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { User, Shield, Bell, Globe, CreditCard, LogOut, ChevronRight, Moon, Sun, Sparkles, DollarSign, Camera } from "lucide-react";
import PremiumCard from "@/components/ui/PremiumCard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { auth } from "@/lib/firebase";
import { updateProfile } from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { useProject, CurrencyCode } from "@/context/ProjectContext";
import { toast } from "sonner";

export default function Settings() {
  const [user] = useAuthState(auth);
  const { currency, setCurrency } = useProject();
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("hynex_notifications");
    return saved !== null ? JSON.parse(saved) : true;
  });

  const handleNotificationsChange = (val: boolean) => {
    setNotifications(val);
    localStorage.setItem("hynex_notifications", JSON.stringify(val));
    toast.success(`Notifications ${val ? 'enabled' : 'disabled'}`);
  };
  const [isUpdating, setIsUpdating] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [photoURL, setPhotoURL] = useState(user?.photoURL || "");

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setPhotoURL(user.photoURL || "");
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsUpdating(true);
    try {
      await updateProfile(user, { displayName, photoURL });
      toast.success("Profile updated successfully");
      setIsProfileModalOpen(false);
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSecurityUpdate = () => {
    window.open("https://myaccount.google.com/security", "_blank");
  };

  const sections = [
    {
      title: "Account",
      items: [
        { icon: User, label: "Profile Information", description: "Update your personal details and avatar", onClick: () => setIsProfileModalOpen(true) },
        { icon: Shield, label: "Security", description: "Manage your password and 2FA settings", onClick: handleSecurityUpdate },
        { icon: CreditCard, label: "Billing", description: "Manage your subscription and invoices", onClick: () => setIsBillingModalOpen(true) },
      ]
    },
    {
      title: "Preferences",
      items: [
        { icon: Bell, label: "Notifications", description: "Configure how you receive alerts", toggle: true, value: notifications, setter: handleNotificationsChange },
      ]
    }
  ];

  const currencies: { code: CurrencyCode; label: string }[] = [
    { code: "INR", label: "Indian Rupee (₹)" },
    { code: "USD", label: "US Dollar ($)" },
    { code: "EUR", label: "Euro (€)" },
  ];

  return (
    <div className="min-h-screen p-8 pt-28 lg:p-12 lg:pt-28">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
        <p className="text-white/60">Manage your Hynex OS experience and account preferences.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Profile Summary */}
        <div className="space-y-6">
          <PremiumCard className="text-center">
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-white/5 p-1 ring-2 ring-white/10">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ""} className="h-full w-full rounded-full object-cover" />
              ) : (
                <User className="h-12 w-12 text-white/20" />
              )}
            </div>
            <h3 className="text-xl font-bold">{user?.displayName || "User"}</h3>
            <p className="text-sm text-white/60">{user?.email}</p>
            <Badge className="mt-4 bg-blue-500/10 text-blue-400">Administrator</Badge>
          </PremiumCard>

          <PremiumCard className="bg-white/5 border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign className="h-5 w-5 text-blue-400" />
              <h4 className="font-semibold">System Currency</h4>
            </div>
            <div className="space-y-2">
              {currencies.map((curr) => (
                <button
                  key={curr.code}
                  onClick={() => {
                    setCurrency(curr.code);
                    toast.success(`Currency changed to ${curr.code}`);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm transition-all ${
                    currency === curr.code 
                      ? "bg-white text-black font-bold" 
                      : "bg-white/5 text-white/60 hover:bg-white/10"
                  }`}
                >
                  {curr.label}
                  {currency === curr.code && <Sparkles className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </PremiumCard>

          <PremiumCard className="bg-red-500/5 border-red-500/10">
            <h4 className="mb-2 font-semibold text-red-400">Danger Zone</h4>
            <p className="mb-4 text-xs text-white/60">Once you delete your account, there is no going back. Please be certain.</p>
            <Button 
              variant="destructive" 
              className="w-full rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-red-500/20"
              onClick={() => {
                if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
                  toast.error("Account deletion is disabled for demo purposes");
                }
              }}
            >
              Delete Account
            </Button>
          </PremiumCard>
        </div>

        {/* Settings Options */}
        <div className="lg:col-span-2 space-y-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-white/20">{section.title}</h3>
              <div className="space-y-3">
                {section.items.map((item) => (
                  <PremiumCard 
                    key={item.label} 
                    className="group cursor-pointer hover:border-white/20"
                    onClick={item.onClick}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-white/60 group-hover:bg-white group-hover:text-black transition-colors">
                          <item.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">{item.label}</p>
                          <p className="text-xs text-white/60">{item.description}</p>
                        </div>
                      </div>
                      {item.toggle ? (
                        <Switch 
                          checked={item.value} 
                          onCheckedChange={(val) => {
                            if (item.setter) item.setter(val);
                          }}
                          className="data-[state=checked]:bg-blue-500"
                        />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-white transition-colors" />
                      )}
                    </div>
                  </PremiumCard>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-4">
            <Button 
              onClick={() => auth.signOut()}
              variant="outline" 
              className="w-full gap-2 rounded-xl border-white/10 bg-white/5 py-6 text-red-400 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20"
            >
              <LogOut className="h-4 w-4" />
              Sign Out of Hynex OS
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
        <DialogContent className="border-white/10 bg-black text-white">
          <DialogHeader>
            <DialogTitle>Edit Profile Information</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateProfile} className="space-y-4 pt-4">
            <div className="flex justify-center mb-6">
              <div className="relative h-24 w-24 rounded-full bg-white/5 ring-2 ring-white/10">
                {photoURL ? (
                  <img src={photoURL} alt="Profile" className="h-full w-full rounded-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-full">
                    <User className="h-10 w-10 text-white/20" />
                  </div>
                )}
                <div className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg">
                  <Camera className="h-4 w-4" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Display Name</Label>
              <Input 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="border-white/10 bg-white/5"
                placeholder="Your Name"
              />
            </div>
            <div className="space-y-2">
              <Label>Profile Photo URL</Label>
              <Input 
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                className="border-white/10 bg-white/5"
                placeholder="https://example.com/photo.jpg"
              />
            </div>
            <Button type="submit" disabled={isUpdating} className="w-full rounded-xl mt-4">
              {isUpdating ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isBillingModalOpen} onOpenChange={setIsBillingModalOpen}>
        <DialogContent className="border-white/10 bg-black text-white">
          <DialogHeader>
            <DialogTitle>Billing & Subscription</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Current Plan</span>
                <Badge className="bg-blue-500/10 text-blue-400">Pro</Badge>
              </div>
              <p className="text-3xl font-bold tracking-tighter mb-1">$49<span className="text-sm font-normal text-white/60">/mo</span></p>
              <p className="text-xs text-white/60">Next billing date: Nov 1, 2026</p>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold mb-3">Payment Method</h4>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-12 items-center justify-center rounded bg-white/10">
                    <span className="text-xs font-bold">VISA</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">•••• •••• •••• 4242</p>
                    <p className="text-xs text-white/60">Expires 12/28</p>
                  </div>
                </div>
              </div>
            </div>

            <Button className="w-full rounded-xl" onClick={() => window.open("https://stripe.com", "_blank")}>
              Manage in Stripe
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}
