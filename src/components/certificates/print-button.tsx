"use client";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton({ label }: { label: string }) {
  return <Button variant="primary" onClick={() => window.print()}><Download />{label}</Button>;
}
