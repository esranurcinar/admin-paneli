import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import { formatPrice } from '@/lib/format';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const statusStyles = {
    'Bekliyor': 'bg-yellow-100 text-yellow-800',
    'Onaylandı': 'bg-blue-100 text-blue-800',
    'Kargoya Verildi': 'bg-indigo-100 text-indigo-800',
    'Tamamlandı': 'bg-green-100 text-green-800',
    'İptal': 'bg-red-100 text-red-800',
};

export default function Index({ orders, filters }) {
    const { isSuperAdmin } = usePage().props.auth;
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const applyFilters = (overrides = {}) => {
        router.get(
            route('orders.index'),
            { search, status, ...overrides },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Siparişler
                    </h2>

                    {isSuperAdmin && (
                        <Link
                            href={route('orders.create')}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-indigo-700 active:bg-indigo-900 focus:outline-none"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Yeni Sipariş Oluştur
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Siparişler" />

            <div className="mb-4 flex flex-wrap items-center gap-3">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        applyFilters({ search: e.target.value });
                    }}
                    placeholder="Sipariş no veya müşteri ara..."
                    className="w-64 rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />

                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        applyFilters({ status: e.target.value });
                    }}
                    className="rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                >
                    <option value="">Tüm Durumlar</option>
                    <option value="Bekliyor">Bekliyor</option>
                    <option value="Onaylandı">Onaylandı</option>
                    <option value="Kargoya Verildi">Kargoya Verildi</option>
                    <option value="Tamamlandı">Tamamlandı</option>
                    <option value="İptal">İptal</option>
                </select>
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Sipariş No
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Müşteri
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Tutar
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Durum
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                Tarih
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">
                                İşlemler
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {orders.data.map((order) => (
                            <tr
                                key={order.id}
                                className={order.status === 'Bekliyor' ? 'bg-yellow-50' : ''}
                            >
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                    {order.order_number}
                                    {order.source === 'web' && (
                                        <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800">
                                            Web
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {order.customer ? order.customer.name : '—'}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {formatPrice(order.total_amount)}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <span
                                        className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[order.status] || 'bg-gray-100 text-gray-800'
                                            }`}
                                    >
                                        {order.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {new Date(order.created_at).toLocaleDateString('tr-TR')}
                                </td>
                                <td className="px-6 py-4 text-right text-sm">
                                    <Link
                                        href={route('orders.show', order.id)}
                                        className="text-indigo-600 hover:text-indigo-900"
                                    >
                                        Detay
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        {orders.data.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                                    Kayıt bulunamadı.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <Pagination links={orders.links} />
        </AuthenticatedLayout>
    );
}