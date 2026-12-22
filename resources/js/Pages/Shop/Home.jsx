import ProductCard from '@/Components/Shop/ProductCard';
import PriceTag from '@/Components/Shop/PriceTag';
import ProductImage from '@/Components/Shop/ProductImage';
import ShopLayout from '@/Layouts/ShopLayout';
import { formatPrice } from '@/lib/format';
import { Link, usePage } from '@inertiajs/react';

export default function Home({ products, categories, campaigns }) {
    const { shop } = usePage().props;
    const [featured, ...rest] = products;

    return (
        <ShopLayout title="Ana sayfa">
            <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
                <div>
                    <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight text-pine sm:text-6xl lg:text-7xl">
                        İyi yapılmış, her gün kullanılır.
                    </h1>
                    <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/75">
                        Elektronikten giyime, evden spora az sayıda ama özenle seçilmiş ürün.{' '}
                        {formatPrice(shop.freeShippingThreshold)} ve üzerinde kargo bizden.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href={route('shop.catalog')}
                            className="rounded-md bg-pine px-6 py-3 font-medium text-white transition-colors hover:bg-pine-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
                        >
                            Ürünleri incele
                        </Link>
                        <a
                            href="#kategoriler"
                            className="rounded-md border border-line px-6 py-3 font-medium text-ink transition-colors hover:border-ink"
                        >
                            Kategoriler
                        </a>
                    </div>
                </div>

                {featured && (
                    <Link href={route('shop.product', featured.slug)} className="group block">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                            <ProductImage src={featured.image} name={featured.name} categoryId={featured.category_id} size="lg" />
                            {featured.discount_percent && (
                                <span className="absolute left-4 top-4 rounded-sm bg-mustard px-2.5 py-1 font-display font-bold text-ink">
                                    %{featured.discount_percent} indirim
                                </span>
                            )}
                        </div>
                        <div className="mt-3 flex items-baseline justify-between gap-4">
                            <p className="font-medium group-hover:underline group-hover:underline-offset-4">{featured.name}</p>
                            <PriceTag product={featured} />
                        </div>
                    </Link>
                )}
            </section>

            {campaigns.length > 0 && (
                <section aria-label="Kampanyalar" className="mt-16 space-y-3">
                    {campaigns.map((campaign) => (
                        <Link
                            key={campaign.name}
                            href={route('shop.category', campaign.category.slug)}
                            className="group flex flex-wrap items-center justify-between gap-x-8 gap-y-3 rounded-md bg-mustard px-6 py-5 sm:px-8"
                        >
                            <div className="flex items-baseline gap-5">
                                <span className="font-display text-5xl font-extrabold leading-none tracking-tight text-ink sm:text-6xl">
                                    %{campaign.discount_percent}
                                </span>
                                <span>
                                    <span className="block font-display text-xl font-bold text-ink">{campaign.name}</span>
                                    <span className="block text-ink/75">
                                        {campaign.category.name} ürünlerinde, {campaign.ends_at} tarihine kadar.
                                    </span>
                                </span>
                            </div>
                            <span className="rounded-md bg-ink px-5 py-2.5 font-medium text-white group-hover:bg-pine-dark">
                                İndirimli ürünleri gör
                            </span>
                        </Link>
                    ))}
                </section>
            )}

            {categories.length > 0 && (
                <section id="kategoriler" aria-labelledby="kategoriler-baslik" className="mt-20">
                    <h2 id="kategoriler-baslik" className="font-display text-2xl font-bold">
                        Kategoriler
                    </h2>
                    <ul className="mt-6 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
                        {categories.map((category) => (
                            <li key={category.id} className="border-b border-line sm:odd:border-r lg:border-r lg:last:border-r-0">
                                <Link
                                    href={route('shop.category', category.slug)}
                                    className="flex h-full items-end justify-between gap-4 px-1 py-6 transition-colors hover:bg-mist sm:px-5"
                                >
                                    <span className="font-display text-2xl font-semibold leading-tight text-pine">
                                        {category.name}
                                    </span>
                                    <span className="shrink-0 text-sm text-ink/55">{category.products_count} ürün</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section aria-labelledby="yeni-baslik" className="mt-20">
                <div className="flex items-baseline justify-between gap-4">
                    <h2 id="yeni-baslik" className="font-display text-2xl font-bold">
                        Yeni gelenler
                    </h2>
                    <Link href={route('shop.catalog')} className="text-pine underline underline-offset-4">
                        Tümünü gör
                    </Link>
                </div>
                {rest.length > 0 ? (
                    <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
                        {rest.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <p className="mt-6 text-ink/60">Yakında yeni ürünler eklenecek.</p>
                )}
            </section>
        </ShopLayout>
    );
}
