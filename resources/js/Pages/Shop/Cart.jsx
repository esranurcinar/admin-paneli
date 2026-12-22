import OrderSummary from '@/Components/Shop/OrderSummary';
import ProductImage from '@/Components/Shop/ProductImage';
import QuantityStepper from '@/Components/Shop/QuantityStepper';
import ShopLayout from '@/Layouts/ShopLayout';
import { formatPrice } from '@/lib/format';
import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

function CartLine({ line }) {
    const [busy, setBusy] = useState(false);
    const { product } = line;

    const visit = (method, data = {}) => {
        setBusy(true);
        router[method](
            method === 'patch' ? route('shop.cart.update', product.id) : route('shop.cart.destroy', product.id),
            data,
            { preserveScroll: true, onFinish: () => setBusy(false) },
        );
    };

    return (
        <li className="grid grid-cols-[88px_1fr] gap-4 py-6 sm:grid-cols-[112px_1fr_auto]">
            <Link href={route('shop.product', product.slug)} className="aspect-square overflow-hidden rounded-md">
                <ProductImage src={product.image} name={product.name} categoryId={product.category_id} size="sm" />
            </Link>

            <div className="min-w-0">
                <Link href={route('shop.product', product.slug)} className="font-medium hover:underline hover:underline-offset-4">
                    {product.name}
                </Link>
                <p className="mt-1 text-sm text-ink/60">
                    {formatPrice(product.price)} / adet
                    {product.original_price && <s className="ml-2 text-ink/40">{formatPrice(product.original_price)}</s>}
                </p>
                {!line.in_stock && (
                    <p className="mt-2 text-sm text-red-700" role="alert">
                        Stokta {line.max_quantity} adet kaldı, adedi azalt.
                    </p>
                )}
                <div className="mt-4 flex items-center gap-4">
                    <QuantityStepper
                        value={line.quantity}
                        max={Math.max(line.max_quantity, line.quantity)}
                        disabled={busy}
                        label={`${product.name} adedi`}
                        onChange={(quantity) => visit('patch', { quantity })}
                    />
                    <button
                        type="button"
                        onClick={() => visit('delete')}
                        disabled={busy}
                        className="text-sm text-ink/60 underline underline-offset-4 hover:text-ink"
                    >
                        Kaldır
                    </button>
                </div>
            </div>

            <p className="col-start-2 font-display text-lg font-semibold sm:col-start-3 sm:text-right">
                {formatPrice(line.line_total)}
            </p>
        </li>
    );
}

export default function Cart({ lines, totals }) {
    const { errors } = usePage().props;
    const blocked = lines.some((line) => !line.in_stock);

    return (
        <ShopLayout title="Sepet">
            <h1 className="font-display text-4xl font-bold tracking-tight text-pine">Sepet</h1>

            {lines.length === 0 ? (
                <div className="py-16">
                    <p className="font-display text-2xl font-semibold">Sepetin boş.</p>
                    <p className="mt-2 text-ink/60">Beğendiğin ürünleri sepete ekleyerek başlayabilirsin.</p>
                    <Link
                        href={route('shop.catalog')}
                        className="mt-6 inline-block rounded-md bg-pine px-6 py-3 font-medium text-white hover:bg-pine-dark"
                    >
                        Alışverişe başla
                    </Link>
                </div>
            ) : (
                <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
                    <div>
                        {errors.quantity && (
                            <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                                {errors.quantity}
                            </p>
                        )}
                        <ul className="divide-y divide-line border-y border-line">
                            {lines.map((line) => (
                                <CartLine key={line.product.id} line={line} />
                            ))}
                        </ul>
                        <Link href={route('shop.catalog')} className="mt-6 inline-block text-pine underline underline-offset-4">
                            Alışverişe devam et
                        </Link>
                    </div>

                    <OrderSummary totals={totals} couponEditable>
                        {blocked ? (
                            <p className="mt-6 text-sm text-red-700">Devam etmek için stokta olmayan adetleri düzelt.</p>
                        ) : (
                            <Link
                                href={route('shop.checkout')}
                                className="mt-6 block rounded-md bg-pine px-6 py-3 text-center font-medium text-white transition-colors hover:bg-pine-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
                            >
                                Ödeme adımına geç
                            </Link>
                        )}
                    </OrderSummary>
                </div>
            )}
        </ShopLayout>
    );
}
