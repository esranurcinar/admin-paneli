import AdminField, { adminInput } from '@/Components/AdminField';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

const toLocalInput = (date) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function Form({ campaign, categories }) {
    const editing = Boolean(campaign);
    const now = new Date();
    const inAMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const { data, setData, post, put, processing, errors } = useForm({
        name: campaign?.name ?? '',
        category_id: campaign?.category_id ?? categories[0]?.id ?? '',
        discount_percent: campaign?.discount_percent ?? 10,
        starts_at: campaign?.starts_at ?? toLocalInput(now),
        ends_at: campaign?.ends_at ?? toLocalInput(inAMonth),
        is_active: campaign?.is_active ?? true,
    });

    const submit = (e) => {
        e.preventDefault();
        editing ? put(route('campaigns.update', campaign.id)) : post(route('campaigns.store'));
    };

    const title = editing ? 'Kampanyayı Düzenle' : 'Yeni Kampanya';

    return (
        <AuthenticatedLayout header={title}>
            <Head title={title} />

            <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-lg bg-white p-6 shadow">
                <AdminField label="Kampanya adı" error={errors.name} hint="Vitrinde duyuru olarak görünür, örn. “Kış sporları haftası”">
                    <input className={adminInput} value={data.name} onChange={(e) => setData('name', e.target.value)} />
                </AdminField>

                <div className="grid gap-5 sm:grid-cols-2">
                    <AdminField label="Kategori" error={errors.category_id} hint="Alt kategoriler de kampanyaya dahil olur">
                        <select className={adminInput} value={data.category_id} onChange={(e) => setData('category_id', e.target.value)}>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </AdminField>
                    <AdminField label="İndirim oranı (%)" error={errors.discount_percent}>
                        <input
                            type="number"
                            min="1"
                            max="90"
                            className={adminInput}
                            value={data.discount_percent}
                            onChange={(e) => setData('discount_percent', e.target.value)}
                        />
                    </AdminField>
                    <AdminField label="Başlangıç" error={errors.starts_at}>
                        <input type="datetime-local" className={adminInput} value={data.starts_at} onChange={(e) => setData('starts_at', e.target.value)} />
                    </AdminField>
                    <AdminField label="Bitiş" error={errors.ends_at}>
                        <input type="datetime-local" className={adminInput} value={data.ends_at} onChange={(e) => setData('ends_at', e.target.value)} />
                    </AdminField>
                </div>

                <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Kampanya açık (kapalıyken tarihler gelse de uygulanmaz)
                </label>

                <div className="flex items-center gap-3 border-t pt-5">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {editing ? 'Kampanyayı kaydet' : 'Kampanyayı oluştur'}
                    </button>
                    <Link href={route('campaigns.index')} className="text-sm text-gray-600 hover:text-gray-900">
                        Vazgeç
                    </Link>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
