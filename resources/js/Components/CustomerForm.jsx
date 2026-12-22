import { Link } from '@inertiajs/react';

const inputClass =
    'mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500';

export default function CustomerForm({ data, setData, errors, processing, onSubmit, submitLabel = 'Kaydet' }) {
    return (
        <form onSubmit={onSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">Ad Soyad / Firma</label>
                <input
                    type="text"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className={inputClass}
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">E-posta</label>
                <input
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    className={inputClass}
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Telefon</label>
                <input
                    type="text"
                    value={data.phone}
                    onChange={(e) => setData('phone', e.target.value)}
                    className={inputClass}
                />
                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Adres (not)</label>
                <textarea
                    rows={3}
                    value={data.address}
                    onChange={(e) => setData('address', e.target.value)}
                    className={inputClass}
                />
                {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Durum</label>
                <select
                    value={data.status}
                    onChange={(e) => setData('status', e.target.value)}
                    className={inputClass}
                >
                    <option value="active">Aktif</option>
                    <option value="passive">Pasif</option>
                </select>
                {errors.status && <p className="mt-1 text-sm text-red-600">{errors.status}</p>}
            </div>

            <div className="flex items-center gap-3 pt-2">
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    {submitLabel}
                </button>
                <Link href={route('customers.index')} className="text-sm text-gray-600 hover:text-gray-900">
                    İptal
                </Link>
            </div>
        </form>
    );
}
