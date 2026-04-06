"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus } from "lucide-react";

const categories = [
  { value: "SUBSCRIPTION", label: "Subscription" },
  { value: "BILL", label: "Bill" },
  { value: "RENT", label: "Rent" },
  { value: "INSURANCE", label: "Insurance" },
  { value: "OTHER", label: "Other" },
];

const frequencies = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "BIWEEKLY", label: "Bi-weekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "QUARTERLY", label: "Quarterly" },
  { value: "YEARLY", label: "Yearly" },
  { value: "CUSTOM", label: "Custom days" },
];

export default function NewObligationPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    frequency: "MONTHLY",
    customDays: "",
    nextDueDate: new Date().toISOString().split("T")[0],
    category: "SUBSCRIPTION",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast({
        variant: "destructive",
        title: "Name required",
        description: "Please enter a name for this obligation",
      });
      return;
    }

    const amountNum = Number(formData.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid amount",
        description: "Amount must be greater than 0",
      });
      return;
    }

    if (!formData.nextDueDate) {
      toast({
        variant: "destructive",
        title: "Date required",
        description: "Please select a due date",
      });
      return;
    }

    if (formData.frequency === "CUSTOM" && (!formData.customDays || Number(formData.customDays) <= 0)) {
      toast({
        variant: "destructive",
        title: "Custom days required",
        description: "Please enter the number of days",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/obligations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          amount: amountNum,
          frequency: formData.frequency,
          customDays: formData.frequency === "CUSTOM" ? Number(formData.customDays) : null,
          nextDueDate: formData.nextDueDate,
          category: formData.category,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to create obligation");
      }

      toast({
        title: "Obligation created",
        description: `${formData.name} has been added`,
      });
      router.push("/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-xl mx-auto">
      <div className="mb-8">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center text-sm text-slate-400 hover:text-white mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold">Add Obligation</h1>
        <p className="text-slate-400">Track a new recurring payment</p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-300">Name</Label>
            <Input
              id="name"
              placeholder="e.g. Netflix, Spotify, Rent"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="h-12 bg-white/5 border-white/10 focus:border-cyan-500 focus:ring-cyan-500"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="text-slate-300">Amount (ZAR)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => handleChange("amount", e.target.value)}
              className="h-12 bg-white/5 border-white/10 focus:border-cyan-500 focus:ring-cyan-500"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-slate-300">Category</Label>
            <Select 
              value={formData.category} 
              onValueChange={(value) => handleChange("category", value)}
            >
              <SelectTrigger className="h-12 bg-white/5 border-white/10">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="frequency" className="text-slate-300">Frequency</Label>
            <Select 
              value={formData.frequency} 
              onValueChange={(value) => handleChange("frequency", value)}
            >
              <SelectTrigger className="h-12 bg-white/5 border-white/10">
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent>
                {frequencies.map((freq) => (
                  <SelectItem key={freq.value} value={freq.value}>
                    {freq.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {formData.frequency === "CUSTOM" && (
            <div className="space-y-2">
              <Label htmlFor="customDays" className="text-slate-300">Custom Days</Label>
              <Input
                id="customDays"
                type="number"
                min="1"
                placeholder="e.g. 15"
                value={formData.customDays}
                onChange={(e) => handleChange("customDays", e.target.value)}
                className="h-12 bg-white/5 border-white/10 focus:border-cyan-500 focus:ring-cyan-500"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="nextDueDate" className="text-slate-300">Next Due Date</Label>
            <Input
              id="nextDueDate"
              type="date"
              value={formData.nextDueDate}
              onChange={(e) => handleChange("nextDueDate", e.target.value)}
              className="h-12 bg-white/5 border-white/10 focus:border-cyan-500 focus:ring-cyan-500"
              required
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 border-0 font-medium" 
            disabled={isLoading}
          >
            {isLoading ? "Creating..." : "Create Obligation"}
          </Button>
        </form>
      </div>
    </div>
  );
}