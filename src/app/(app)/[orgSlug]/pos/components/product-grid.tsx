import { SearchX } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductId } from "@/features/products/types";
import type { PosProduct } from "../hooks/use-pos-catalog";
import type { StockLinks } from "../stock-links";
import { ProductCard } from "./product-card";

export const PRODUCT_GRID_CLASS_NAME =
  "grid grid-cols-3 gap-3 md:grid-cols-[repeat(auto-fill,8.5rem)] md:gap-4 lg:grid-cols-[repeat(auto-fill,9.5rem)] xl:grid-cols-[repeat(auto-fill,11rem)] 2xl:grid-cols-[repeat(auto-fill,13rem)]";

const LOADING_CARD_COUNT = 10;

type ProductGridProps = {
  products: readonly PosProduct[];
  isLoading: boolean;
  onAdd: (productId: ProductId) => void;
  stockLinks?: StockLinks;
  onLongPress?: (productId: ProductId) => void;
  isOutOfStockBlocked?: boolean;
};

export function ProductGrid({
  products,
  isLoading,
  onAdd,
  stockLinks,
  onLongPress,
  isOutOfStockBlocked,
}: ProductGridProps) {
  if (isLoading) {
    return (
      <div className={PRODUCT_GRID_CLASS_NAME}>
        {Array.from({ length: LOADING_CARD_COUNT }, (_, index) => (
          <Skeleton
            key={`loading-${index.toString()}`}
            className="h-36 rounded-xl"
          />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <Empty className="flex-1">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchX aria-hidden />
          </EmptyMedia>
          <EmptyTitle>Nenhum produto encontrado</EmptyTitle>
          <EmptyDescription>
            Confira a busca e a categoria, ou cadastre produtos ativos no módulo
            Produtos.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className={PRODUCT_GRID_CLASS_NAME}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAdd={onAdd}
          stockLinks={stockLinks}
          onLongPress={onLongPress}
          isOutOfStockBlocked={isOutOfStockBlocked}
        />
      ))}
    </div>
  );
}
