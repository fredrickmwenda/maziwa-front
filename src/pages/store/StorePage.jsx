import { useState } from "react";
import { Tabs } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import CashSalePanel from "./CashSalePanel";
import MovementsPanel from "./MovementsPanel";
import ProductsPanel from "./ProductsPanel";
import PurchaseOrdersPanel from "./PurchaseOrdersPanel";
import StockTakePanel from "./StockTakePanel";

/** Feed store: products and credit, plus (for staff) purchasing, stock-take, cash sales and the stock ledger. */
export default function StorePage() {
  const { can } = useAuth();
  const tabs = [["products", "Products and credit"],
    ...(can("store.manage") ? [["orders", "Purchase orders"], ["stocktake", "Stock take"], ["history", "Stock history"]] : []),
    ...(can("pos.sell") ? [["pos", "Cash sales"]] : [])];
  const [tab, setTab] = useState("products");
  return (<>
    {tabs.length > 1 && <Tabs tabs={tabs} active={tab} onChange={setTab} />}
    {tab === "products" && <ProductsPanel />}
    {tab === "orders" && <PurchaseOrdersPanel />}
    {tab === "stocktake" && <StockTakePanel />}
    {tab === "history" && <MovementsPanel />}
    {tab === "pos" && <CashSalePanel />}
  </>);
}
