import { formatPrice } from '@/lib/format';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

function SearchForm({ initial = '', className = '' }) {
    const [q, setQ] = useState(initial);

    const submit = (e) => {
        e.preventDefault();
        router.get(route('shop.catalog'), q.trim() ? { q: q.trim() } : {});
    };

    return (
        <form onSubmit={submit} role="search" className={className}>
            <label htmlFor="shop-search" className="sr-only">
                Ürün ara
            </label>
            <input
                id="shop-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ürün ara"
                className="w-full rounded-md border-line bg-mist px-4 py-2.5 text-ink placeholder:text-ink/45 focus:border-pine focus:bg-white focus:ring-pine"
            />
        </form>
    );
}

function Flash() {
    const { flash } = usePage().props;
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (!flash?.success) return;
        setMessage(flash.success);
        const timer = setTimeout(() => setMessage(null), 3500);
        return () => clearTimeout(timer);
    }, [flash?.success]);

    if (!message) return null;

    return (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4" role="status">
            <div className="pointer-events-auto flex items-center gap-4 rounded-md bg-ink px-4 py-3 text-sm text-white shadow-lg motion-safe:animate-[shop-toast_200ms_ease-out]">
                <span>{message}</span>
                {!route().current('shop.cart') && (
                    <Link href={route('shop.cart')} className="font-medium text-mustard underline underline-offset-4">
                        Sepete git
                    </Link>
                )}
            </div>
        </div>
    );
}

export default function ShopLayout({ title, children, searchQuery = '' }) {
    const { shop } = usePage().props;
    const current = typeof window !== 'undefined' ? window.location.pathname : '';

    return (
        <div className="min-h-screen bg-white font-body text-ink antialiased">
            <Head title={`${title} | ${shop.name}`} />
            <Flash />

            <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-2">
                İçeriğe geç
            </a>

            <div className="bg-pine px-4 py-2 text-center text-sm text-white">
                {formatPrice(shop.freeShippingThreshold)} ve üzeri siparişlerde kargo ücretsiz. Kapıda ödeme ve havale ile ödeyebilirsin.
            </div>

            <header className="border-b border-line">
                <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4 sm:px-6">
                    <Link href={route('shop.home')} className="font-display text-3xl font-extrabold lowercase tracking-tight text-pine">
                        {shop.name}
                    </Link>

                    <SearchForm initial={searchQuery} className="hidden flex-1 md:block md:max-w-md" />

                    <Link
                        href={route('shop.cart')}
                        className="ml-auto inline-flex items-center gap-2 rounded-md border border-ink px-4 py-2 font-medium text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
                    >
                        Sepet
                        <span
                            className={`min-w-6 rounded-sm px-1.5 text-center text-sm tabular-nums ${shop.cartCount ? 'bg-mustard text-ink' : 'bg-mist text-ink/60'}`}
                        >
                            {shop.cartCount}
                        </span>
                        <span className="sr-only">ürün</span>
                    </Link>
                </div>

                <nav aria-label="Kategoriler" className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6">
                    <ul className="flex gap-6 whitespace-nowrap pb-3 text-[15px]">
                        <li>
                            <Link
                                href={route('shop.catalog')}
                                className={`pb-3 hover:text-pine ${current === '/urunler' ? 'border-b-2 border-pine font-medium text-pine' : 'text-ink/70'}`}
                            >
                                Tüm ürünler
                            </Link>
                        </li>
                        {shop.categories.map((category) => {
                            const active = current === `/kategori/${category.slug}`;
                            return (
                                <li key={category.id}>
                                    <Link
                                        href={route('shop.category', category.slug)}
                                        className={`pb-3 hover:text-pine ${active ? 'border-b-2 border-pine font-medium text-pine' : 'text-ink/70'}`}
                                    >
                                        {category.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="px-4 pb-4 md:hidden">
                    <SearchForm initial={searchQuery} />
                </div>
            </header>

            <main id="icerik" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
                {children}
            </main>

            <footer className="mt-16 bg-pine-dark text-white/85">
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                    <div>
                        <p className="font-display text-3xl font-extrabold lowercase tracking-tight text-white">{shop.name}</p>
                        <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">
                            Bu mağaza bir portföy projesidir. Ürünler ve siparişler kurgusaldır, gerçek ödeme alınmaz.
                        </p>
                    </div>
                    <div>
                        <h2 className="font-medium text-white">Ödeme</h2>
                        <ul className="mt-3 space-y-2 text-sm text-white/70">
                            <li>Kapıda nakit veya kartla ödeme</li>
                            <li>Havale / EFT</li>
                        </ul>
                    </div>
                    <div>
                        <h2 className="font-medium text-white">Kargo</h2>
                        <ul className="mt-3 space-y-2 text-sm text-white/70">
                            <li>{formatPrice(shop.freeShippingThreshold)} üzeri ücretsiz</li>
                            <li>1-3 iş gününde teslim</li>
                        </ul>
                    </div>
                    <div>
                        <h2 className="font-medium text-white">Kategoriler</h2>
                        <ul className="mt-3 space-y-2 text-sm">
                            {shop.categories.map((category) => (
                                <li key={category.id}>
                                    <Link href={route('shop.category', category.slug)} className="text-white/70 hover:text-white">
                                        {category.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/10">
                    <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-4 text-sm text-white/50 sm:px-6">
                        <span>© {new Date().getFullYear()} {shop.name}</span>
                        <Link href={route('login')} className="hover:text-white">
                            Mağaza yönetimi
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
