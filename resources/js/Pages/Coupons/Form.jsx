import AdminField, { adminInput } from '@/Components/AdminField';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Form({ coupon }) {
    const editing = Boolean(coupon);
    const { data, setData, post, put, processing, errors } = useForm({
        code: coupon?.code ?? '',
        type: coupon?.type ?? 'percent',
        value: coupon?.value ?? '',
        description: coupon?.description ?? '',
        is_active: coupon?.is_active ?? true,
    });

    const submit = (e) => {
        e.preventDefault();
        editing ? put(route('coupons.update', coupon.id)) : post(route('coupons.store'));
    };

    const title = editing ? 'Kuponu Düzenle' : 'Yeni Kupon';

    return (
        <AuthenticatedLayout header={title}>
            <Head title={title} />

            <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-lg bg-white p-6 shadow">
                <AdminField label="Kupon kodu" error={errors.code} hint="Büyük harfe çevrilir, boşluk içeremez. Örn. HOSGELDIN10">
                    <input
                        className={`${adminInput} font-mono uppercase`}
                        value={data.code}
                        onChange={(e) => setData('code', e.target.value)}
                    />
                </AdminField>

                <div className="grid gap-5 sm:grid-cols-2">
                    <AdminField label="İndirim türü" error={errors.type}>
                        <select className={adminInput} value={data.type} onChange={(e) => setData('type', e.target.value)}>
                            <option value="percent">Yüzde (%)</option>
                            <option value="fixed">Sabit tutar (₺)</option>
                        </select>
                    </AdminField>
                    <AdminField
                        label={data.type === 'percent' ? 'İndirim oranı (%)' : 'İndirim tutarı (₺)'}
                        error={errors.value}
                        hint={data.type === 'fixed' ? 'Sepet tutarından fazla indirim yapılmaz' : null}
                    >
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={data.type === 'percent' ? 100 : undefined}
                            className={adminInput}
                            value={data.value}
                            onChange={(e) => setData('value', e.target.value)}
                        />
                    </AdminField>
                </div>

                <AdminField label="Açıklama (isteğe bağlı)" error={errors.description} hint="Yalnızca panelde görünür">
                    <input className={adminInput} value={data.description} onChange={(e) => setData('description', e.target.value)} />
                </AdminField>

                <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Kupon aktif (pasif kupon sepette kabul edilmez, sepetlerden de düşer)
                </label>

                <div className="flex items-center gap-3 border-t pt-5">
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {editing ? 'Kuponu kaydet' : 'Kuponu oluştur'}
                    </button>
                    <Link href={route('coupons.index')} className="text-sm text-gray-600 hover:text-gray-900">
                        Vazgeç
                    </Link>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
