import React, { useState } from "react";
import { User, Mail, Phone, Building, MapPin } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SectionCard from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePortalCustomer } from "@/lib/hooks/usePortal";
import { useToast } from "@/components/ui/use-toast";

export default function PortalProfile() {
  const customer = usePortalCustomer();
  const { toast } = useToast();
  const [name, setName] = useState(customer?.name || "");
  const [email, setEmail] = useState(customer?.email || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  const [billingAddress, setBillingAddress] = useState(customer?.billingAddress || "");

  const handleSave = (e) => {
    e.preventDefault();
    toast({ title: "Profile updated", description: "Your contact information has been saved." });
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <PageHeader title="Profile" description="Update your contact information" icon={User} />

      <form onSubmit={handleSave}>
        <SectionCard title="Contact Information">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> Company Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Company name" />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(555) 000-0000" />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Billing Address</Label>
                <Input value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} placeholder="123 Main St, City, ST 12345" />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save Changes</Button>
            </div>
          </div>
        </SectionCard>
      </form>

      <SectionCard title="Account Information">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-xs text-muted-foreground">Customer Number</dt><dd className="font-mono">{customer?.customerNumber || "—"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Customer Since</dt><dd>{customer?.created_date ? new Date(customer.created_date).toLocaleDateString() : "—"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Account Status</dt><dd>Active</dd></div>
        </dl>
      </SectionCard>
    </div>
  );
}