import Pagination from '@/Components/Pagination';
import ProductCard from '@/Components/Shop/ProductCard';
import ShopLayout from '@/Layouts/ShopLayout';
import { Link, router } from '@inertiajs/react';

const SORT_OPTIONS = [
    { value: 'yeni', label: 'En yeni' },
    { value: 'fiyat-artan', label: 'Fiyat: düşükten yükseğe' },
    { value: 'fiyat-azalan', label: 'Fiyat: yüksekten düşüğe' },
];

export default function Catalog({ products, category, campaign, filters }) {
    const title = category ? category.name : filters.q ? `"${filters.q}" için sonuçlar` : 'Tüm ürünler';

    const changeSort = (e) => {
        router.get(window.location.pathname, { ...filters, sirala: e.target.value }, { preserveScroll: true, replace: true });
    };

    return (
        <ShopLayout title={title} searchQuery={filters.q}>
            <nav aria-label="Sayfa yolu" className="text-sm text-ink/55">
                <Link href={route('shop.home')} className="hover:text-ink">
                    Ana sayfa
                </Link>
                <span className="mx-2">/</span>
                <span className="text-ink">{title}</span>
            </nav>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
                <div>
                    <h1 className="font-display text-4xl font-bold tracking-tight text-pine">{title}</h1>
                    <p className="mt-2 text-ink/60">{products.total} ürün</p>
                </div>
                <label className="flex items-center gap-3 text-sm">
                    <span className="text-ink/60">Sırala</span>
                    <select
                        value={filters.sirala}
                        onChange={changeSort}
                        className="rounded-md border-line py-2 pr-9 text-sm focus:border-pine focus:ring-pine"
                    >
                        {SORT_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {campaign && (
                <p className="mt-6 rounded-md bg-mustard px-5 py-3 text-ink">
                    <strong className="font-display font-bold">{campaign.name}:</strong> bu kategoride %{campaign.discount_percent} indirim.
                    İndirimli fiyatlar aşağıda uygulanmış olarak görünür.
                </p>
            )}

            {products.data.length === 0 ? (
                <div className="py-20 text-center">
                    <p className="font-display text-2xl font-semibold">Eşleşen ürün yok.</p>
                    <p className="mt-2 text-ink/60">Farklı bir kelimeyle ara ya da tüm ürünlere göz at.</p>
                    <Link
                        href={route('shop.catalog')}
                        className="mt-6 inline-block rounded-md bg-pine px-6 py-3 font-medium text-white hover:bg-pine-dark"
                    >
                        Tüm ürünleri göster
                    </Link>
                </div>
            ) : (
                <>
                    <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                        {products.data.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                    <div className="mt-10">
                        <Pagination links={products.links} />
                    </div>
                </>
            )}
        </ShopLayout>
    );
}
