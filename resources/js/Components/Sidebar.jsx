import { Link, usePage } from '@inertiajs/react';

export default function Sidebar() {
    const { auth, shopName } = usePage().props;
    const isSuperAdmin = auth.isSuperAdmin;

    const menuItems = [
        {
            label: 'Dashboard',
            href: route('dashboard'),
            routeName: 'dashboard',
            show: true,
        },
        {
            label: 'Ürünler',
            href: route('products.index'),
            routeName: 'products',
            show: true,
        },
        {
            label: 'Kategoriler',
            href: route('categories.index'),
            routeName: 'categories',
            show: isSuperAdmin,
        },
        {
            label: 'Siparişler',
            href: route('orders.index'),
            routeName: 'orders',
            show: true,
        },
        {
            label: 'Kampanyalar',
            href: route('campaigns.index'),
            routeName: 'campaigns',
            show: isSuperAdmin,
        },
        {
            label: 'Kuponlar',
            href: route('coupons.index'),
            routeName: 'coupons',
            show: isSuperAdmin,
        },
        {
            label: 'Müşteriler',
            href: route('customers.index'),
            routeName: 'customers',
            show: isSuperAdmin,
        },
        {
            label: 'Kullanıcılar',
            href: route('users.index'),
            routeName: 'users',
            show: isSuperAdmin,
        },
    ];

    return (
        <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-gray-900 text-white">
            <div className="flex items-center gap-2 px-6 py-5 text-xl font-bold text-indigo-400">
                <span>
                    <span className="font-display text-2xl font-extrabold lowercase tracking-tight text-white">{shopName}</span>
                    <span className="ml-2 text-sm font-normal text-gray-400">panel</span>
                </span>
            </div>

            <nav className="flex-1 space-y-1 px-3">
                {menuItems
                    .filter((item) => item.show)
                    .map((item) => {
                        const isActive = route().current(`${item.routeName}.*`) || route().current(item.routeName);

                        return (
                            <Link
                                key={item.routeName}
                                href={item.href}
                                className={`block rounded-lg px-4 py-2 text-sm font-medium transition ${isActive
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                                    }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
            </nav>

            <div className="px-3 pb-3">
                <a
                    href={route('shop.home')}
                    target="_blank"
                    rel="noopener"
                    className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-800 hover:text-white"
                >
                    Mağazayı görüntüle ↗
                </a>
            </div>

            <div className="border-t border-gray-800 px-6 py-4 text-xs text-gray-500">
                © {new Date().getFullYear()} {shopName}
            </div>
        </aside>
    );
}