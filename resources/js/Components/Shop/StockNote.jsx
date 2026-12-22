export default function StockNote({ stock, className = '' }) {
    if (stock.state === 'out') {
        return <span className={`text-sm text-ink/55 ${className}`}>Tükendi</span>;
    }
    if (stock.state === 'low') {
        return (
            <span className={`rounded-sm bg-mustard-light px-1.5 py-0.5 text-sm text-ink ${className}`}>
                Son {stock.remaining} ürün
            </span>
        );
    }
    return null;
}
