import { motion } from "motion/react";
import { Download, Share2, Sparkles, Printer } from "lucide-react";
import PremiumCard from "@/components/ui/PremiumCard";
import { Button } from "@/components/ui/button";
import { useProject } from "@/context/ProjectContext";
import { format } from "date-fns";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useState } from "react";

export default function Invoice() {
  const { selection, totalPrice, formatPrice, currentProject } = useProject();
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = async () => {
    const element = document.getElementById("invoice-content");
    if (!element) return;
    
    setIsPrinting(true);
    toast.info("Generating PDF...");
    
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#0d0d0d",
        logging: false,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Fill the entire PDF page with the dark background color
      pdf.setFillColor(13, 13, 13); // #0d0d0d
      pdf.rect(0, 0, pdfWidth, pageHeight, "F");
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${currentProject?.clientCompany || "Client"}.pdf`);
      toast.success("PDF downloaded successfully");
    } catch (error) {
      toast.error("Failed to generate PDF");
      console.error(error);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black p-8 pt-28 print:bg-white print:p-0">
      <div className="mb-8 flex w-full max-w-4xl items-center justify-between print:hidden">
        <h2 className="text-3xl font-bold tracking-tight">Invoice Preview</h2>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handlePrint} disabled={isPrinting} className="gap-2 rounded-xl border-[#ffffff1a] bg-[#ffffff0d]">
            <Printer className="h-4 w-4" />
            {isPrinting ? "Generating..." : "Download PDF"}
          </Button>
          <Button className="gap-2 rounded-xl" onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            toast.success("Link copied to clipboard!");
          }}>
            <Share2 className="h-4 w-4" />
            Share Link
          </Button>
        </div>
      </div>

      <motion.div
        id="invoice-content"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[#ffffff1a] bg-[#0d0d0d] p-16 print:max-w-none print:rounded-none print:border-none print:bg-white print:text-black print:shadow-none"
      >
        {/* Header */}
        <div className="mb-20 flex items-start justify-between">
          <div>
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-[#ffffff0d] p-2">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold tracking-tighter">HYNEX LABS</h1>
            <p className="text-[#ffffff99] print:text-[#00000099]">Integrated Digital Experiences</p>
          </div>
          <div className="text-right">
            <p className="text-sm uppercase tracking-widest text-[#ffffff66] print:text-[#00000066]">Invoice No.</p>
            <p className="text-xl font-medium">INV-{new Date().getFullYear()}-{Math.floor(Math.random() * 1000).toString().padStart(3, '0')}</p>
            <p className="mt-4 text-sm uppercase tracking-widest text-[#ffffff66] print:text-[#00000066]">Date</p>
            <p className="text-xl font-medium">{format(new Date(), "MMMM dd, yyyy")}</p>
          </div>
        </div>

        {/* Client Info */}
        <div className="mb-20 grid grid-cols-2 gap-12">
          <div>
            <p className="mb-4 text-xs uppercase tracking-widest text-[#ffffff66] print:text-[#00000066]">Billed To</p>
            <p className="text-2xl font-semibold">{currentProject?.clientCompany || "Acme Corporation"}</p>
            <p className="text-[#ffffff99] print:text-[#00000099]">{currentProject?.clientName || "John Doe"}</p>
            <p className="text-[#ffffff99] print:text-[#00000099]">{currentProject?.clientEmail || "billing@example.com"}</p>
          </div>
          <div>
            <p className="mb-4 text-xs uppercase tracking-widest text-[#ffffff66] print:text-[#00000066]">Project</p>
            <p className="text-2xl font-semibold">{currentProject?.name || "Digital Transformation"}</p>
            <p className="text-[#ffffff99] print:text-[#00000099]">Full-stack ecosystem development</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-20">
          <div className="grid grid-cols-12 border-b border-[#ffffff1a] pb-4 text-xs uppercase tracking-widest text-[#ffffff66] print:border-[#0000001a] print:text-[#00000066]">
            <div className="col-span-8">Description</div>
            <div className="col-span-2 text-right">Qty</div>
            <div className="col-span-2 text-right">Amount</div>
          </div>
          <div className="divide-y divide-[#ffffff0d] print:divide-[#0000000d]">
            {selection.pages.map((item) => (
              <div key={item} className="grid grid-cols-12 py-6">
                <div className="col-span-8">
                  <p className="text-lg font-medium">{item}</p>
                  <p className="text-sm text-[#ffffff99] print:text-[#00000099]">Custom page design and development</p>
                </div>
                <div className="col-span-2 text-right font-mono">1</div>
                <div className="col-span-2 text-right font-mono">Included</div>
              </div>
            ))}
            {selection.features.map((item) => (
              <div key={item} className="grid grid-cols-12 py-6">
                <div className="col-span-8">
                  <p className="text-lg font-medium">{item}</p>
                  <p className="text-sm text-[#ffffff99] print:text-[#00000099]">Advanced functional module</p>
                </div>
                <div className="col-span-2 text-right font-mono">1</div>
                <div className="col-span-2 text-right font-mono">Included</div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#ffffff1a] pt-12 print:border-[#0000001a]">
          <div className="w-80 space-y-4">
            <div className="flex justify-between text-[#ffffff99] print:text-[#00000099]">
              <span>Subtotal</span>
              <span className="font-mono">{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-[#ffffff99] print:text-[#00000099]">
              <span>Tax (0%)</span>
              <span className="font-mono">{formatPrice(0)}</span>
            </div>
            <div className="flex justify-between border-t border-[#ffffff1a] pt-4 text-3xl font-bold tracking-tighter print:border-[#0000001a]">
              <span>Total</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
          </div>
        </div>

        <div className="mt-20 text-center text-xs text-[#ffffff66] print:text-[#00000066]">
          <p>Thank you for choosing Hynex Labs. We build the future together.</p>
          <p className="mt-2">hynexlabs.com | hello@hynexlabs.com</p>
        </div>
      </motion.div>
    </div>
  );
}
