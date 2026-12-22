import {
    StatusDistributionChart,
    TopProductsChart,
    WeeklyOrdersChart,
} from '@/Components/DashboardCharts';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ stats, criticalStockProducts, isSuperAdmin, charts }) {
    return (
        <AuthenticatedLayout header="Dashboard">
            <Head title="Dashboard" />

            <div className={`mb-6 grid gap-6 ${isSuperAdmin ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-2'}`}>
                <Link
                    href={route('orders.index')}
                    className="block rounded-lg bg-white p-6 shadow transition hover:shadow-md"
                >
                    <p className="text-sm font-medium text-gray-500">Yeni Düşen Siparişler</p>
                    <p className="mt-2 text-3xl font-bold text-blue-600">{stats.newOrdersToday}</p>
                    <p className="mt-1 text-xs text-gray-400">Bugün</p>
                </Link>

                <Link
                    href={route('orders.index', { status: 'Bekliyor' })}
                    className="block rounded-lg bg-white p-6 shadow transition hover:shadow-md"
                >
                    <p className="text-sm font-medium text-gray-500">Bekleyen Sipariş Sayısı</p>
                    <p className="mt-2 text-3xl font-bold text-yellow-600">{stats.pendingOrders}</p>
                </Link>

                {isSuperAdmin && (
                    <>
                        <div className="rounded-lg bg-white p-6 shadow">
                            <p className="text-sm font-medium text-gray-500">Aylık Toplam Satış Hacmi</p>
                            <p className="mt-2 text-3xl font-bold text-green-600">
                                {new Intl.NumberFormat('tr-TR', {
                                    style: 'currency',
                                    currency: 'TRY',
                                }).format(parseFloat(stats.monthlySales) || 0)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-white p-6 shadow">
                            <p className="text-sm font-medium text-gray-500">Toplam Müşteri Sayısı</p>
                            <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalCustomers}</p>
                        </div>
                    </>
                )}
            </div>

            {charts && (
                <div className="mb-6 grid gap-6 lg:grid-cols-2">
                    <WeeklyOrdersChart data={charts.weeklyOrders} />
                    <StatusDistributionChart data={charts.statusDistribution} />
                    <TopProductsChart data={charts.topProducts} />
                </div>
            )}

            <div className="rounded-lg bg-white p-6 shadow">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    ⚠️ Kritik Stok Uyarıları
                </h3>
                <p className="-mt-3 mb-4 text-sm text-gray-500">
                    Stoğu, kategorisinin kritik eşiğinin altına düşen ürünler (kategorisiz ürünlerde eşik 10).
                </p>

                {criticalStockProducts.length === 0 ? (
                    <p className="text-sm text-gray-500">Kritik stok seviyesinde ürün bulunmuyor.</p>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                    Ürün
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                    SKU
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                                    Kalan Stok
                                </th>
                                <th className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-500">
                                    İşlem
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {criticalStockProducts.map((product) => (
                                <tr key={product.id}>
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                        {product.name}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-500">{product.sku}</td>
                                    <td className="px-4 py-3 text-sm font-semibold text-red-600">
                                        {product.stock_quantity}
                                    </td>
                                    <td className="px-4 py-3 text-right text-sm">
                                        {isSuperAdmin ? (
                                            <Link
                                                href={route('products.edit', product.id)}
                                                className="text-indigo-600 hover:text-indigo-900"
                                            >
                                                Stok Ekle
                                            </Link>
                                        ) : (
                                            <span className="text-gray-400">Yöneticiye bildirin</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </AuthenticatedLayout>
    );
}