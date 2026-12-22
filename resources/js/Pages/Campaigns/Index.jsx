import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

const stateStyles = {
    Yayında: 'bg-green-100 text-green-800',
    Planlandı: 'bg-blue-100 text-blue-800',
    'Sona erdi': 'bg-gray-100 text-gray-600',
    Kapalı: 'bg-gray-100 text-gray-600',
};

const formatDate = (value) =>
    new Date(value).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function Index({ campaigns }) {
    const destroy = (campaign) => {
        if (confirm(`"${campaign.name}" kampanyası silinsin mi?`)) {
            router.delete(route('campaigns.destroy', campaign.id));
        }
    };

    return (
        <AuthenticatedLayout header="Kampanyalar">
            <Head title="Kampanyalar" />

            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                    Kategori kampanyaları belirtilen tarihler arasında vitrinde otomatik uygulanır. Ürünün indirimli fiyatı
                    kampanyadan daha düşükse o fiyat geçerli olur.
                </p>
                <Link
                    href={route('campaigns.create')}
                    className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    + Yeni Kampanya
                </Link>
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Kampanya', 'Kategori', 'İndirim', 'Tarihler', 'Durum', ''].map((h) => (
                                <th key={h} className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {campaigns.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                                    Henüz kampanya yok.
                                </td>
                            </tr>
                        )}
                        {campaigns.map((campaign) => (
                            <tr key={campaign.id}>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900">{campaign.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{campaign.category?.name}</td>
                                <td className="px-6 py-4 text-sm font-semibold text-gray-900">%{campaign.discount_percent}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {formatDate(campaign.starts_at)}
                                    <br />
                                    {formatDate(campaign.ends_at)}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${stateStyles[campaign.state]}`}>
                                        {campaign.state}
                                    </span>
                                </td>
                                <td className="space-x-3 px-6 py-4 text-right text-sm">
                                    <Link href={route('campaigns.edit', campaign.id)} className="text-indigo-600 hover:text-indigo-900">
                                        Düzenle
                                    </Link>
                                    <button onClick={() => destroy(campaign)} className="text-red-600 hover:text-red-900">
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
