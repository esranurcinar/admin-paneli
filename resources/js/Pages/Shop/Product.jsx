import ProductCard from '@/Components/Shop/ProductCard';
import PriceTag from '@/Components/Shop/PriceTag';
import ProductImage from '@/Components/Shop/ProductImage';
import QuantityStepper from '@/Components/Shop/QuantityStepper';
import StockNote from '@/Components/Shop/StockNote';
import ShopLayout from '@/Layouts/ShopLayout';
import { formatPrice } from '@/lib/format';
import { Link, useForm, usePage } from '@inertiajs/react';
import DOMPurify from 'dompurify';
import { useMemo, useState } from 'react';

export default function Product({ product, inCart, related }) {
    const { shop } = usePage().props;
    const [activeImage, setActiveImage] = useState(0);
    const remainingAllowance = Math.max(0, product.max_quantity - inCart);
    const soldOut = product.stock.state === 'out';

    const form = useForm({ product_id: product.id, quantity: 1 });

    // Açıklama panelden zengin metin (HTML) olarak gelir; vitrinde göstermeden önce temizlenir
    const description = useMemo(
        () => (product.description ? DOMPurify.sanitize(product.description, { USE_PROFILES: { html: true } }) : ''),
        [product.description],
    );

    const addToCart = (e) => {
        e.preventDefault();
        form.post(route('shop.cart.store'), {
            preserveScroll: true,
            onSuccess: () => form.setData('quantity', 1),
        });
    };

    return (
        <ShopLayout title={product.name}>
            <nav aria-label="Sayfa yolu" className="text-sm text-ink/55">
                <Link href={route('shop.home')} className="hover:text-ink">
                    Ana sayfa
                </Link>
                {product.category && (
                    <>
                        <span className="mx-2">/</span>
                        <Link href={route('shop.category', product.category_slug)} className="hover:text-ink">
                            {product.category}
                        </Link>
                    </>
                )}
                <span className="mx-2">/</span>
                <span className="text-ink">{product.name}</span>
            </nav>

            <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
                <div>
                    <div className="aspect-square overflow-hidden rounded-md">
                        <ProductImage
                            src={product.images[activeImage]}
                            name={product.name}
                            categoryId={product.category_id}
                            size="lg"
                        />
                    </div>
                    {product.images.length > 1 && (
                        <div className="mt-3 grid grid-cols-5 gap-3">
                            {product.images.map((src, index) => (
                                <button
                                    key={src}
                                    type="button"
                                    onClick={() => setActiveImage(index)}
                                    aria-label={`Görsel ${index + 1}`}
                                    aria-pressed={index === activeImage}
                                    className={`aspect-square overflow-hidden rounded-md border-2 ${index === activeImage ? 'border-pine' : 'border-transparent'}`}
                                >
                                    <img src={src} alt="" className="h-full w-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="lg:pt-4">
                    {product.category && <p className="text-ink/60">{product.category}</p>}
                    <h1 className="mt-1 font-display text-4xl font-bold leading-tight tracking-tight text-ink">
                        {product.name}
                    </h1>
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                        <PriceTag product={product} size="lg" />
                        {product.discount_percent && (
                            <span className="rounded-sm bg-mustard px-2 py-1 font-display text-sm font-bold">
                                %{product.discount_percent} indirim
                            </span>
                        )}
                        <StockNote stock={product.stock} />
                    </div>
                    {product.campaign && (
                        <p className="mt-2 text-sm text-ink/65">{product.campaign} kampanyasında.</p>
                    )}

                    <form onSubmit={addToCart} className="mt-8 border-y border-line py-6">
                        {soldOut ? (
                            <p className="font-medium text-ink/70">Bu ürün şu an stokta yok.</p>
                        ) : remainingAllowance === 0 ? (
                            <p className="text-ink/70">
                                Bu üründen alabileceğin en fazla adet sepetinde.{' '}
                                <Link href={route('shop.cart')} className="text-pine underline underline-offset-4">
                                    Sepete git
                                </Link>
                            </p>
                        ) : (
                            <div className="flex flex-wrap items-center gap-3">
                                <QuantityStepper
                                    value={form.data.quantity}
                                    max={remainingAllowance}
                                    onChange={(quantity) => form.setData('quantity', quantity)}
                                />
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="flex-1 rounded-md bg-pine px-6 py-2.5 font-medium text-white transition-colors hover:bg-pine-dark disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine sm:flex-none"
                                >
                                    {form.processing ? 'Ekleniyor…' : 'Sepete ekle'}
                                </button>
                            </div>
                        )}
                        {(form.errors.quantity || form.errors.product_id) && (
                            <p className="mt-3 text-sm text-red-700" role="alert">
                                {form.errors.quantity || form.errors.product_id}
                            </p>
                        )}
                        {inCart > 0 && (
                            <p className="mt-3 text-sm text-ink/60">Sepetinde bu üründen {inCart} adet var.</p>
                        )}
                    </form>

                    <ul className="mt-6 space-y-2 text-sm text-ink/70">
                        <li>{formatPrice(shop.freeShippingThreshold)} ve üzeri siparişlerde kargo ücretsiz, 1-3 iş gününde teslim.</li>
                        <li>Kapıda ödeme veya havale ile ödeyebilirsin.</li>
                        <li>Ürün kodu: {product.sku}</li>
                    </ul>

                    {description && (
                        <section className="mt-10" aria-labelledby="aciklama">
                            <h2 id="aciklama" className="font-display text-xl font-semibold">
                                Ürün açıklaması
                            </h2>
                            <div className="shop-prose mt-3 max-w-prose text-ink/80" dangerouslySetInnerHTML={{ __html: description }} />
                        </section>
                    )}

                    {product.attributes.length > 0 && (
                        <section className="mt-10" aria-labelledby="ozellikler">
                            <h2 id="ozellikler" className="font-display text-xl font-semibold">
                                Özellikler
                            </h2>
                            <dl className="mt-3 divide-y divide-line border-y border-line">
                                {product.attributes.map((attribute) => (
                                    <div key={attribute.label} className="grid grid-cols-2 gap-4 py-2.5 text-sm">
                                        <dt className="text-ink/60">{attribute.label}</dt>
                                        <dd>{attribute.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    )}
                </div>
            </div>

            {related.length > 0 && (
                <section aria-labelledby="benzer" className="mt-20">
                    <h2 id="benzer" className="font-display text-2xl font-bold">
                        Aynı kategoriden
                    </h2>
                    <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
                        {related.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </section>
            )}
        </ShopLayout>
    );
}
