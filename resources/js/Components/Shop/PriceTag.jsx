import { formatPrice } from '@/lib/format';

const SIZES = {
    md: { price: 'text-lg', original: 'text-sm' },
    lg: { price: 'text-3xl', original: 'text-lg' },
};

export default function PriceTag({ product, size = 'md', className = '' }) {
    const s = SIZES[size];
    const discounted = product.original_price !== null && product.original_price !== undefined;

    return (
        <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
            <span className={`font-display font-semibold ${s.price} ${discounted ? 'text-red-700' : size === 'lg' ? 'text-pine' : 'text-ink'}`}>
                {formatPrice(product.price)}
            </span>
            {discounted && (
                <>
                    <span className="sr-only">İndirimsiz fiyat:</span>
                    <s className={`text-ink/45 ${s.original}`}>{formatPrice(product.original_price)}</s>
                </>
            )}
        </p>
    );
}
