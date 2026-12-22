import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';

export default function Index({ coupons }) {
    const { flash } = usePage().props;

    const destroy = (coupon) => {
        if (confirm(`${coupon.code} kuponu silinsin mi?`)) {
            router.delete(route('coupons.destroy', coupon.id), { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout header="Kuponlar">
            <Head title="Kuponlar" />

            <div className="mb-4 flex items-center justify-between gap-4">
                <p className="text-sm text-gray-500">
                    Müşteriler kupon kodunu sepette girer. İndirim, kampanyalı fiyatlar üzerinden sepet ara toplamına uygulanır.
                </p>
                <Link
                    href={route('coupons.create')}
                    className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    + Yeni Kupon
                </Link>
            </div>

            {flash?.error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{flash.error}</div>}

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Kod', 'İndirim', 'Açıklama', 'Kullanım', 'Durum', ''].map((h) => (
                                <th key={h} className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {coupons.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                                    Henüz kupon yok.
                                </td>
                            </tr>
                        )}
                        {coupons.map((coupon) => (
                            <tr key={coupon.id}>
                                <td className="px-6 py-4 font-mono text-sm font-semibold text-gray-900">{coupon.code}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">{coupon.label}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{coupon.description || '—'}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{coupon.orders_count} sipariş</td>
                                <td className="px-6 py-4 text-sm">
                                    <span
                                        className={`rounded-full px-2 py-1 text-xs font-medium ${coupon.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}
                                    >
                                        {coupon.is_active ? 'Aktif' : 'Pasif'}
                                    </span>
                                </td>
                                <td className="space-x-3 px-6 py-4 text-right text-sm">
                                    <Link href={route('coupons.edit', coupon.id)} className="text-indigo-600 hover:text-indigo-900">
                                        Düzenle
                                    </Link>
                                    <button onClick={() => destroy(coupon)} className="text-red-600 hover:text-red-900">
                                        Sil
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AuthenticatedLayout>
    );
}
