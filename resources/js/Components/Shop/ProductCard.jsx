import { Link } from '@inertiajs/react';
import PriceTag from './PriceTag';
import ProductImage from './ProductImage';
import StockNote from './StockNote';

export default function ProductCard({ product }) {
    const soldOut = product.stock.state === 'out';

    return (
        <Link href={route('shop.product', product.slug)} className="group block focus:outline-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-md group-focus-visible:ring-2 group-focus-visible:ring-pine group-focus-visible:ring-offset-2">
                <ProductImage
                    src={product.image}
                    name={product.name}
                    categoryId={product.category_id}
                    className={soldOut ? 'opacity-50' : ''}
                />
                {product.discount_percent && !soldOut && (
                    <span className="absolute left-3 top-3 rounded-sm bg-mustard px-2 py-1 font-display text-sm font-bold text-ink">
                        %{product.discount_percent} indirim
                    </span>
                )}
            </div>
            <div className="mt-3 space-y-1">
                {product.category && <p className="text-sm text-ink/55">{product.category}</p>}
                <h3 className="font-medium leading-snug text-ink group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                    {product.name}
                </h3>
                <div className="flex items-baseline justify-between gap-2">
                    <PriceTag product={product} />
                    <StockNote stock={product.stock} />
                </div>
            </div>
        </Link>
    );
}
