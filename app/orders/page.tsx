import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import MainLayout from "@/app/layout-main";
import OrdersContent from "./OrdersContent";

export default function OrdersPage() {
  return (
    <MainLayout>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin text-gold-400" size={32} />
        </div>
      }>
        <OrdersContent />
      </Suspense>
    </MainLayout>
  );
}
