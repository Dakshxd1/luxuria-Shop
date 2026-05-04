import type { Order } from "@/types";
import { formatPrice } from "./utils";

export async function generateInvoicePDF(order: Order): Promise<Blob> {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc = new jsPDF();

  // Header
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 0, 210, 40, "F");

  doc.setTextColor(212, 175, 55); // gold
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("LUXURIA", 15, 20);

  doc.setTextColor(200, 200, 200);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Premium Commerce Platform", 15, 30);

  doc.setTextColor(212, 175, 55);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", 160, 20);

  doc.setTextColor(200, 200, 200);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`#${order.order_number}`, 160, 28);
  doc.text(new Date(order.created_at).toLocaleDateString("en-IN"), 160, 35);

  // Order info
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Bill To:", 15, 55);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  if (order.shipping_address) {
    const addr = order.shipping_address;
    doc.text(addr.name, 15, 63);
    doc.text(addr.phone, 15, 70);
    doc.text(addr.address, 15, 77);
    doc.text(`${addr.city}, ${addr.state} - ${addr.pincode}`, 15, 84);
  }

  // Order status badge
  doc.setFillColor(212, 175, 55);
  doc.roundedRect(140, 50, 55, 12, 2, 2, "F");
  doc.setTextColor(10, 10, 10);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`Status: ${order.status.toUpperCase()}`, 142, 58);

  // Items table
  const items = order.order_items?.map((item) => [
    item.product_name,
    item.custom_length && item.custom_width
      ? `${item.custom_length}" × ${item.custom_width}"`
      : "-",
    item.quantity.toString(),
    formatPrice(item.price),
    formatPrice(item.price * item.quantity),
  ]) || [];

  autoTable(doc, {
    startY: 95,
    head: [["Product", "Dimensions", "Qty", "Unit Price", "Total"]],
    body: items,
    theme: "striped",
    headStyles: {
      fillColor: [10, 10, 10],
      textColor: [212, 175, 55],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [248, 248, 248] },
    styles: { fontSize: 9 },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } })
    .lastAutoTable.finalY + 10;

  // Totals
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text("Subtotal:", 130, finalY);
  doc.text(formatPrice(order.subtotal), 175, finalY, { align: "right" });

  doc.text("Tax (0%):", 130, finalY + 8);
  doc.text(formatPrice(order.tax), 175, finalY + 8, { align: "right" });

  doc.setFillColor(10, 10, 10);
  doc.rect(125, finalY + 12, 75, 12, "F");
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Total:", 130, finalY + 20);
  doc.text(formatPrice(order.total), 175, finalY + 20, { align: "right" });

  // Payment method
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Payment: ${order.payment_method.toUpperCase()}`, 15, finalY + 20);

  // Footer
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 270, 210, 30, "F");
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(9);
  doc.text("Thank you for choosing LUXURIA", 105, 282, { align: "center" });
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(8);
  doc.text("For support: support@luxuria.com", 105, 290, { align: "center" });

  return doc.output("blob");
}
