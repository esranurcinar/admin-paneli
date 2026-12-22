export default function AdminField({ label, error, hint, children }) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700">
                {label}
                <div className="mt-1">{children}</div>
            </label>
            {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}

export const adminInput =
    'w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500';
